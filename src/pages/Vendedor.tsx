import { useCallback, useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  listarProductosApi,
  obtenerProductoDetalleApi,
  type Producto,
} from "../data/Producto";
import {
  listarBoletasApi,
  obtenerBoletaPorIdApi,
  type Boleta,
} from "../services/boletas";
import { formatearPrecio } from "../utils/formato";

type PestanaVendedor = "productos" | "boletas";

function formatearFecha(valor?: string): string {
  if (!valor) return "-";
  const fecha = new Date(valor);
  if (Number.isNaN(fecha.getTime())) return valor;
  return new Intl.DateTimeFormat("es-CL", {
    dateStyle: "medium",
    timeStyle: valor.includes("T") ? "short" : undefined,
  }).format(fecha);
}

function Vendedor() {
  const { usuario, esVendedor } = useAuth();
  const [pestana, setPestana] = useState<PestanaVendedor>("productos");

  const [productos, setProductos] = useState<Producto[]>([]);
  const [cargandoProductos, setCargandoProductos] = useState(true);
  const [errorProductos, setErrorProductos] = useState<string | null>(null);
  const [productoDetalle, setProductoDetalle] = useState<Producto | null>(null);
  const [cargandoProductoDetalle, setCargandoProductoDetalle] = useState(false);

  const [boletas, setBoletas] = useState<Boleta[]>([]);
  const [cargandoBoletas, setCargandoBoletas] = useState(true);
  const [errorBoletas, setErrorBoletas] = useState<string | null>(null);
  const [boletaDetalle, setBoletaDetalle] = useState<Boleta | null>(null);
  const [cargandoBoletaDetalle, setCargandoBoletaDetalle] = useState(false);

  const cargarProductos = useCallback(async () => {
    setCargandoProductos(true);
    setErrorProductos(null);
    try {
      const lista = await listarProductosApi();
      setProductos(lista);
    } catch (err) {
      setErrorProductos(
        err instanceof Error
          ? err.message
          : "No se pudieron cargar los productos desde el servidor.",
      );
    } finally {
      setCargandoProductos(false);
    }
  }, []);

  const cargarBoletas = useCallback(async () => {
    setCargandoBoletas(true);
    setErrorBoletas(null);
    try {
      const lista = await listarBoletasApi();
      setBoletas(lista);
    } catch (err) {
      setErrorBoletas(
        err instanceof Error
          ? err.message
          : "No se pudieron cargar las boletas desde el servidor.",
      );
    } finally {
      setCargandoBoletas(false);
    }
  }, []);

  useEffect(() => {
    if (!esVendedor) return;
    let activo = true;

    listarProductosApi()
      .then((lista) => {
        if (activo) {
          setErrorProductos(null);
          setProductos(lista);
        }
      })
      .catch((err) => {
        if (activo) {
          setErrorProductos(
            err instanceof Error
              ? err.message
              : "No se pudieron cargar los productos desde el servidor.",
          );
        }
      })
      .finally(() => {
        if (activo) setCargandoProductos(false);
      });

    listarBoletasApi()
      .then((lista) => {
        if (activo) {
          setErrorBoletas(null);
          setBoletas(lista);
        }
      })
      .catch((err) => {
        if (activo) {
          setErrorBoletas(
            err instanceof Error
              ? err.message
              : "No se pudieron cargar las boletas desde el servidor.",
          );
        }
      })
      .finally(() => {
        if (activo) setCargandoBoletas(false);
      });

    return () => {
      activo = false;
    };
  }, [esVendedor]);

  if (!esVendedor) {
    return <Navigate to="/" replace />;
  }

  const verDetalleProducto = async (id: string) => {
    setErrorProductos(null);
    setCargandoProductoDetalle(true);
    try {
      const detalle = await obtenerProductoDetalleApi(id);
      setProductoDetalle(detalle);
    } catch (err) {
      setErrorProductos(
        err instanceof Error
          ? err.message
          : "No se pudo cargar el detalle del producto.",
      );
    } finally {
      setCargandoProductoDetalle(false);
    }
  };

  const verDetalleBoleta = async (id: number) => {
    setErrorBoletas(null);
    setCargandoBoletaDetalle(true);
    try {
      const detalle = await obtenerBoletaPorIdApi(id);
      setBoletaDetalle(detalle);
    } catch (err) {
      setErrorBoletas(
        err instanceof Error
          ? err.message
          : "No se pudo cargar el detalle de la boleta.",
      );
    } finally {
      setCargandoBoletaDetalle(false);
    }
  };

  const refrescarPestanaActual = () => {
    if (pestana === "productos") {
      cargarProductos();
    } else {
      cargarBoletas();
    }
  };

  const estaCargando =
    pestana === "productos" ? cargandoProductos : cargandoBoletas;

  return (
    <div className="container py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h1 className="h2 fw-bold mb-1">Panel de Vendedor</h1>
          <p className="text-muted small mb-0">
            Consulta de solo lectura · Sesión:{" "}
            <strong>{usuario?.nombre || usuario?.correo}</strong> ({usuario?.rol})
          </p>
        </div>
        <button
          type="button"
          className="btn btn-outline-dark btn-sm"
          onClick={refrescarPestanaActual}
          disabled={estaCargando}
        >
          {estaCargando ? "Actualizando..." : "Refrescar"}
        </button>
      </div>

      <ul className="nav nav-tabs mb-4" role="tablist">
        <li className="nav-item" role="presentation">
          <button
            type="button"
            role="tab"
            aria-selected={pestana === "productos"}
            className={`nav-link${pestana === "productos" ? " active fw-semibold" : ""}`}
            onClick={() => setPestana("productos")}
          >
            Productos ({productos.length})
          </button>
        </li>
        <li className="nav-item" role="presentation">
          <button
            type="button"
            role="tab"
            aria-selected={pestana === "boletas"}
            className={`nav-link${pestana === "boletas" ? " active fw-semibold" : ""}`}
            onClick={() => setPestana("boletas")}
          >
            Órdenes / Boletas ({boletas.length})
          </button>
        </li>
      </ul>

      {pestana === "productos" && (
        <section aria-label="Listado de productos">
          {errorProductos && (
            <div className="alert alert-danger" role="alert">
              {errorProductos}
            </div>
          )}

          <div className="row g-4 align-items-start">
            <div className={productoDetalle ? "col-12 col-lg-7" : "col-12"}>
              <div className="card p-4 shadow-sm border-0">
                <div className="d-flex justify-content-between align-items-center border-bottom pb-2 mb-3">
                  <h2 className="h5 fw-bold mb-0">Catálogo de productos</h2>
                  <span className="badge bg-dark">
                    {productos.length} producto(s)
                  </span>
                </div>

                {cargandoProductos ? (
                  <p className="text-muted mb-0">Cargando productos...</p>
                ) : productos.length === 0 ? (
                  <div className="alert alert-light border mb-0">
                    No hay productos disponibles en el backend.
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
                          <th className="text-end">Detalle</th>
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
                                  <div
                                    className="text-muted small text-truncate"
                                    style={{ maxWidth: 240 }}
                                  >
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
                              <button
                                type="button"
                                className="btn btn-outline-dark btn-sm"
                                disabled={cargandoProductoDetalle}
                                onClick={() => verDetalleProducto(prod.id)}
                              >
                                Ver detalle
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>

            {productoDetalle && (
              <div className="col-12 col-lg-5">
                <div className="card p-4 shadow-sm border-0">
                  <div className="d-flex justify-content-between align-items-center border-bottom pb-2 mb-3">
                    <h3 className="h5 fw-bold mb-0">
                      Detalle producto #{productoDetalle.id}
                    </h3>
                    <button
                      type="button"
                      className="btn btn-outline-secondary btn-sm"
                      onClick={() => setProductoDetalle(null)}
                    >
                      Cerrar
                    </button>
                  </div>

                  <div className="text-center mb-3">
                    <img
                      src={productoDetalle.urlImagen}
                      alt={productoDetalle.altImagen}
                      className="img-fluid rounded"
                      style={{ maxHeight: 220, objectFit: "cover" }}
                    />
                  </div>

                  <h4 className="h6 fw-bold mb-1">{productoDetalle.nombre}</h4>
                  <p className="text-muted small mb-3">
                    {productoDetalle.descripcion || "Sin descripción"}
                  </p>

                  <dl className="row small mb-0">
                    <dt className="col-5 text-muted">Categoría</dt>
                    <dd className="col-7">{productoDetalle.categoria}</dd>
                    <dt className="col-5 text-muted">Precio</dt>
                    <dd className="col-7 fw-semibold">
                      {formatearPrecio(productoDetalle.precio)}
                    </dd>
                    <dt className="col-5 text-muted">Stock disponible</dt>
                    <dd className="col-7">{productoDetalle.stock ?? "-"}</dd>
                  </dl>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {pestana === "boletas" && (
        <section aria-label="Listado de órdenes y boletas">
          {errorBoletas && (
            <div className="alert alert-danger" role="alert">
              {errorBoletas}
            </div>
          )}

          <div className="row g-4 align-items-start">
            <div className={boletaDetalle ? "col-12 col-lg-6" : "col-12"}>
              <div className="card p-4 shadow-sm border-0">
                <div className="d-flex justify-content-between align-items-center border-bottom pb-2 mb-3">
                  <h2 className="h5 fw-bold mb-0">Órdenes / Boletas</h2>
                  <span className="badge bg-dark">
                    {boletas.length} boleta(s)
                  </span>
                </div>

                {cargandoBoletas ? (
                  <p className="text-muted mb-0">Cargando boletas...</p>
                ) : boletas.length === 0 ? (
                  <div className="alert alert-light border mb-0">
                    No hay órdenes ni boletas registradas en el backend.
                  </div>
                ) : (
                  <div className="table-responsive">
                    <table className="table align-middle mb-0">
                      <thead>
                        <tr>
                          <th>Boleta</th>
                          <th>Cliente</th>
                          <th>Fecha</th>
                          <th>Total</th>
                          <th className="text-end">Detalle</th>
                        </tr>
                      </thead>
                      <tbody>
                        {boletas.map((boleta) => (
                          <tr key={boleta.id}>
                            <td className="fw-semibold">#{boleta.id}</td>
                            <td>
                              <div>{boleta.clienteNombre}</div>
                              {boleta.clienteCorreo && (
                                <div className="text-muted small">
                                  {boleta.clienteCorreo}
                                </div>
                              )}
                            </td>
                            <td className="small text-muted">
                              {formatearFecha(boleta.fecha)}
                            </td>
                            <td className="fw-semibold">
                              {formatearPrecio(boleta.total)}
                            </td>
                            <td className="text-end">
                              <button
                                type="button"
                                className="btn btn-outline-dark btn-sm"
                                disabled={cargandoBoletaDetalle}
                                onClick={() => verDetalleBoleta(boleta.id)}
                              >
                                Ver detalle
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>

            {boletaDetalle && (
              <div className="col-12 col-lg-6">
                <div className="card p-4 shadow-sm border-0">
                  <div className="d-flex justify-content-between align-items-center border-bottom pb-2 mb-3">
                    <h3 className="h5 fw-bold mb-0">
                      Boleta #{boletaDetalle.id}
                    </h3>
                    <button
                      type="button"
                      className="btn btn-outline-secondary btn-sm"
                      onClick={() => setBoletaDetalle(null)}
                    >
                      Cerrar
                    </button>
                  </div>

                  <dl className="row small mb-3">
                    <dt className="col-4 text-muted">Cliente</dt>
                    <dd className="col-8 fw-semibold">
                      {boletaDetalle.clienteNombre}
                    </dd>
                    {boletaDetalle.clienteCorreo && (
                      <>
                        <dt className="col-4 text-muted">Correo</dt>
                        <dd className="col-8">{boletaDetalle.clienteCorreo}</dd>
                      </>
                    )}
                    <dt className="col-4 text-muted">Fecha</dt>
                    <dd className="col-8">
                      {formatearFecha(boletaDetalle.fecha)}
                    </dd>
                    {boletaDetalle.direccionEnvio && (
                      <>
                        <dt className="col-4 text-muted">Dirección</dt>
                        <dd className="col-8">{boletaDetalle.direccionEnvio}</dd>
                      </>
                    )}
                    {boletaDetalle.estado && (
                      <>
                        <dt className="col-4 text-muted">Estado</dt>
                        <dd className="col-8">
                          <span className="badge bg-secondary">
                            {boletaDetalle.estado}
                          </span>
                        </dd>
                      </>
                    )}
                    <dt className="col-4 text-muted">Total</dt>
                    <dd className="col-8 fw-bold text-danger">
                      {formatearPrecio(boletaDetalle.total)}
                    </dd>
                  </dl>

                  <h4 className="h6 fw-bold border-top pt-3 mb-2">
                    Productos comprados
                  </h4>
                  {boletaDetalle.detalles.length === 0 ? (
                    <p className="text-muted small mb-0">
                      Esta boleta no incluye ítems de detalle.
                    </p>
                  ) : (
                    <div className="table-responsive">
                      <table className="table table-sm align-middle mb-0">
                        <thead>
                          <tr>
                            <th>Producto</th>
                            <th className="text-center">Cant.</th>
                            <th className="text-end">Precio</th>
                            <th className="text-end">Subtotal</th>
                          </tr>
                        </thead>
                        <tbody>
                          {boletaDetalle.detalles.map((item, idx) => (
                            <tr key={item.id ?? `${item.productoId}-${idx}`}>
                              <td>{item.nombreProducto}</td>
                              <td className="text-center">{item.cantidad}</td>
                              <td className="text-end">
                                {formatearPrecio(item.precioUnitario)}
                              </td>
                              <td className="text-end fw-semibold">
                                {formatearPrecio(item.subtotal)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}

export default Vendedor;
