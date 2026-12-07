import { useCallback, useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  crearProductoApi,
  eliminarProductoApi,
  listarCategoriasApi,
  listarProductosAdminApi,
  type CategoriaBackend,
  type NuevoProductoPayload,
  type Producto,
} from "../data/Producto";
import { formatearPrecio } from "../utils/formato";

const FORMULARIO_INICIAL = {
  nombre: "",
  descripcion: "",
  precio: "",
  stock: "",
  imagenUrl: "",
  categoriaId: "",
};

function Admin() {
  const { usuario, esAdmin } = useAuth();
  const [productos, setProductos] = useState<Producto[]>([]);
  const [categorias, setCategorias] = useState<CategoriaBackend[]>([]);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [eliminandoId, setEliminandoId] = useState<string | null>(null);
  const [confirmandoId, setConfirmandoId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [mensajeExito, setMensajeExito] = useState<string | null>(null);
  const [form, setForm] = useState(FORMULARIO_INICIAL);

  const cargarProductos = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      const lista = await listarProductosAdminApi();
      setProductos(lista);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudieron cargar los productos desde el servidor.",
      );
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    if (!esAdmin) return;
    cargarProductos();
    listarCategoriasApi().then(setCategorias);
  }, [esAdmin, cargarProductos]);

  if (!esAdmin) {
    return <Navigate to="/" replace />;
  }

  const manejarCambio = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const manejarAgregar = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMensajeExito(null);

    const nombre = form.nombre.trim();
    const descripcion = form.descripcion.trim();
    const precio = Number(form.precio);
    const stock = Number(form.stock);

    if (!nombre) {
      setError("El nombre del producto es obligatorio.");
      return;
    }
    if (!descripcion) {
      setError("La descripción del producto es obligatoria.");
      return;
    }
    if (!Number.isFinite(precio) || precio <= 0) {
      setError("El precio debe ser un número mayor a 0.");
      return;
    }
    if (!Number.isInteger(stock) || stock < 0) {
      setError("El stock debe ser un número entero mayor o igual a 0.");
      return;
    }

    const payload: NuevoProductoPayload = {
      nombre,
      descripcion,
      precio,
      stock,
      ...(form.imagenUrl.trim() ? { imagenUrl: form.imagenUrl.trim() } : {}),
      ...(form.categoriaId
        ? { categoria: { id: Number(form.categoriaId) } }
        : {}),
    };

    setGuardando(true);
    try {
      await crearProductoApi(payload);
      setForm(FORMULARIO_INICIAL);
      setMensajeExito(`Producto "${nombre}" agregado correctamente.`);
      await cargarProductos();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo agregar el producto.",
      );
    } finally {
      setGuardando(false);
    }
  };

  const manejarEliminar = async (producto: Producto) => {
    setError(null);
    setMensajeExito(null);
    setEliminandoId(producto.id);
    try {
      await eliminarProductoApi(producto.id);
      setConfirmandoId(null);
      setMensajeExito(`Producto "${producto.nombre}" eliminado correctamente.`);
      await cargarProductos();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo eliminar el producto.",
      );
    } finally {
      setEliminandoId(null);
    }
  };

  return (
    <div className="container py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h1 className="h2 fw-bold mb-1">Panel de Administrador</h1>
          <p className="text-muted small mb-0">
            Gestión de inventario UrbanStyle · Sesión:{" "}
            <strong>{usuario?.nombre || usuario?.correo}</strong> ({usuario?.rol})
          </p>
        </div>
        <button
          type="button"
          className="btn btn-outline-dark btn-sm"
          onClick={cargarProductos}
          disabled={cargando}
        >
          {cargando ? "Actualizando..." : "Refrescar lista"}
        </button>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {mensajeExito && (
        <div className="alert alert-success" role="status">
          {mensajeExito}
        </div>
      )}

      <div className="row g-4 align-items-start">
        <div className="col-12 col-lg-4">
          <div className="card p-4 shadow-sm border-0">
            <h2 className="h5 fw-bold mb-3 border-bottom pb-2">
              Agregar producto
            </h2>

            <form
              onSubmit={manejarAgregar}
              noValidate
              aria-label="Formulario para agregar producto"
            >
              <div className="mb-3">
                <label htmlFor="admin-nombre" className="form-label small fw-semibold">
                  Nombre
                </label>
                <input
                  id="admin-nombre"
                  name="nombre"
                  type="text"
                  className="form-control"
                  placeholder="Ej: Polerón Oversize Negro"
                  value={form.nombre}
                  onChange={manejarCambio}
                  required
                />
              </div>

              <div className="mb-3">
                <label
                  htmlFor="admin-descripcion"
                  className="form-label small fw-semibold"
                >
                  Descripción
                </label>
                <textarea
                  id="admin-descripcion"
                  name="descripcion"
                  className="form-control"
                  rows={3}
                  placeholder="Detalle de materiales y calce"
                  value={form.descripcion}
                  onChange={manejarCambio}
                  required
                />
              </div>

              <div className="row g-2 mb-3">
                <div className="col-6">
                  <label
                    htmlFor="admin-precio"
                    className="form-label small fw-semibold"
                  >
                    Precio (CLP)
                  </label>
                  <input
                    id="admin-precio"
                    name="precio"
                    type="number"
                    min="1"
                    className="form-control"
                    placeholder="29990"
                    value={form.precio}
                    onChange={manejarCambio}
                    required
                  />
                </div>
                <div className="col-6">
                  <label
                    htmlFor="admin-stock"
                    className="form-label small fw-semibold"
                  >
                    Stock
                  </label>
                  <input
                    id="admin-stock"
                    name="stock"
                    type="number"
                    min="0"
                    className="form-control"
                    placeholder="15"
                    value={form.stock}
                    onChange={manejarCambio}
                    required
                  />
                </div>
              </div>

              <div className="mb-3">
                <label
                  htmlFor="admin-categoria"
                  className="form-label small fw-semibold"
                >
                  Categoría {categorias.length === 0 && "(ID opcional)"}
                </label>
                {categorias.length > 0 ? (
                  <select
                    id="admin-categoria"
                    name="categoriaId"
                    className="form-select"
                    value={form.categoriaId}
                    onChange={manejarCambio}
                  >
                    <option value="">Selecciona una categoría</option>
                    {categorias.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.nombre}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    id="admin-categoria"
                    name="categoriaId"
                    type="number"
                    min="1"
                    className="form-control"
                    placeholder="Ej: 1"
                    value={form.categoriaId}
                    onChange={manejarCambio}
                  />
                )}
              </div>

              <div className="mb-3">
                <label
                  htmlFor="admin-imagen"
                  className="form-label small fw-semibold"
                >
                  URL de imagen (opcional)
                </label>
                <input
                  id="admin-imagen"
                  name="imagenUrl"
                  type="text"
                  className="form-control"
                  placeholder="/imagen/images.pgn.jpg"
                  value={form.imagenUrl}
                  onChange={manejarCambio}
                />
              </div>

              <button
                type="submit"
                disabled={guardando}
                className="btn btn-primary w-100 py-2 text-uppercase fw-bold"
              >
                {guardando ? "Guardando..." : "Agregar producto"}
              </button>
            </form>
          </div>
        </div>

        <div className="col-12 col-lg-8">
          <div className="card p-4 shadow-sm border-0">
            <div className="d-flex justify-content-between align-items-center border-bottom pb-2 mb-3">
              <h2 className="h5 fw-bold mb-0">Productos registrados</h2>
              <span className="badge bg-dark">
                {productos.length} producto(s)
              </span>
            </div>

            {cargando ? (
              <p className="text-muted mb-0">Cargando productos...</p>
            ) : productos.length === 0 ? (
              <div className="alert alert-light border mb-0">
                No hay productos registrados en el backend.
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table align-middle mb-0">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Producto</th>
                      <th>Categoría</th>
                      <th>Precio</th>
                      <th>Stock</th>
                      <th className="text-end">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {productos.map((prod) => (
                      <tr key={prod.id}>
                        <td className="text-muted small">#{prod.id}</td>
                        <td>
                          <div className="d-flex align-items-center gap-2">
                            <img
                              src={prod.urlImagen}
                              alt={prod.altImagen}
                              className="carrito-miniatura"
                            />
                            <div>
                              <div className="fw-semibold">{prod.nombre}</div>
                              <div className="text-muted small text-truncate" style={{ maxWidth: 220 }}>
                                {prod.descripcion}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className="badge bg-light text-dark border">
                            {prod.categoria}
                          </span>
                        </td>
                        <td className="fw-semibold">
                          {formatearPrecio(prod.precio)}
                        </td>
                        <td>{prod.stock ?? "-"}</td>
                        <td className="text-end">
                          {confirmandoId === prod.id ? (
                            <div className="d-inline-flex gap-1">
                              <button
                                type="button"
                                className="btn btn-danger btn-sm"
                                disabled={eliminandoId === prod.id}
                                onClick={() => manejarEliminar(prod)}
                              >
                                {eliminandoId === prod.id
                                  ? "Eliminando..."
                                  : "Confirmar"}
                              </button>
                              <button
                                type="button"
                                className="btn btn-outline-secondary btn-sm"
                                disabled={eliminandoId === prod.id}
                                onClick={() => setConfirmandoId(null)}
                              >
                                Cancelar
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              className="btn btn-outline-danger btn-sm"
                              aria-label={`Eliminar ${prod.nombre}`}
                              onClick={() => setConfirmandoId(prod.id)}
                            >
                              Eliminar
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Admin;
