import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import TarjetaProducto from "../components/TarjetaProducto";
import { useAuth } from "../context/AuthContext";
import {
  listarProductosApi,
  type Categoria,
  type Producto,
} from "../data/Producto";

function Productos() {
  const { esAdmin } = useAuth();
  const [productos, setProductos] = useState<Producto[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busqueda, setBusqueda] = useState("");
  const [categoria, setCategoria] = useState<Categoria | "Todas">("Todas");

  useEffect(() => {
    let activo = true;

    listarProductosApi()
      .then((lista) => {
        if (activo) {
          const ordenados = [...lista].reverse().sort((a, b) => {
            const idA = Number(a.id);
            const idB = Number(b.id);
            return Number.isFinite(idA) && Number.isFinite(idB)
              ? idB - idA
              : 0;
          });
          setProductos(ordenados);
          setError(null);
        }
      })
      .catch((err) => {
        if (activo) {
          setError(
            err instanceof Error
              ? err.message
              : "No se pudo cargar el catálogo desde el servidor.",
          );
          setProductos([]);
        }
      })
      .finally(() => {
        if (activo) {
          setCargando(false);
        }
      });

    return () => {
      activo = false;
    };
  }, []);

  const visibles = productos.filter((p) => {
    const coincideCat = categoria === "Todas" || p.categoria === categoria;
    const texto = busqueda.trim().toLowerCase();
    const coincideTexto =
      !texto ||
      p.nombre.toLowerCase().includes(texto) ||
      p.descripcion.toLowerCase().includes(texto);
    return coincideCat && coincideTexto;
  });

  const categoriasDisponibles = Array.from(
    new Set(productos.map((p) => p.categoria).filter(Boolean)),
  );

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 my-4">
        <h1 className="h2 mb-0">Catálogo</h1>
        {esAdmin && (
          <Link to="/admin" className="btn btn-dark btn-sm fw-semibold">
            Gestionar productos
          </Link>
        )}
      </div>
      <div className="row g-2 mb-4">
        <div className="col-12 col-md-8">
          <label htmlFor="busqueda" className="visually-hidden">
            Buscar producto
          </label>
          <input
            id="busqueda"
            type="search"
            className="form-control"
            placeholder="Buscar producto…"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>
        <div className="col-12 col-md-4">
          <label htmlFor="categoria" className="visually-hidden">
            Categoría
          </label>
          <select
            id="categoria"
            className="form-select"
            value={categoria}
            onChange={(e) =>
              setCategoria(e.target.value as Categoria | "Todas")
            }
          >
            <option value="Todas">Todas las categorías</option>
            {categoriasDisponibles.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      <p
        className="text-body-secondary"
        aria-live="polite"
        data-testid="resultados"
      >
        {cargando
          ? "Cargando catálogo..."
          : error
            ? "No se pudo cargar el catálogo."
            : `${visibles.length} producto(s) encontrado(s)`}
      </p>

      {error ? (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      ) : !cargando && visibles.length === 0 ? (
        <div className="alert alert-warning">
          No encontramos productos con esos filtros.
        </div>
      ) : (
        <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-4 g-4">
          {visibles.map((p) => (
            <div className="col" key={p.id}>
              <TarjetaProducto producto={p} />
            </div>
          ))}
        </div>
      )}
    </>
  );
}

export default Productos;
