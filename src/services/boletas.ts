import { apiFetch } from "./api";

export interface DetalleBoleta {
  id?: number;
  productoId?: number;
  nombreProducto: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
}

export interface Boleta {
  id: number;
  clienteNombre: string;
  clienteCorreo?: string;
  direccionEnvio?: string;
  fecha: string;
  total: number;
  estado?: string;
  detalles: DetalleBoleta[];
}

interface UsuarioBoletaBackend {
  id?: number;
  nombre?: string;
  email?: string;
  correo?: string;
}

interface ProductoBoletaBackend {
  id?: number;
  nombre?: string;
  precio?: number;
}

interface DetalleBoletaBackend {
  id?: number;
  cantidad?: number;
  precioUnitario?: number;
  precio?: number;
  valorUnitario?: number;
  subtotal?: number;
  productoId?: number;
  nombreProducto?: string;
  productoNombre?: string;
  nombre?: string;
  producto?: ProductoBoletaBackend;
}

interface BoletaBackend {
  id: number;
  fecha?: string;
  fechaEmision?: string;
  fechaCreacion?: string;
  createdAt?: string;
  total?: number;
  montoTotal?: number;
  estado?: string;
  direccionEnvio?: string;
  usuario?: UsuarioBoletaBackend;
  cliente?: UsuarioBoletaBackend | string;
  nombreCliente?: string;
  clienteNombre?: string;
  usuarioNombre?: string;
  emailCliente?: string;
  clienteEmail?: string;
  usuarioEmail?: string;
  detalles?: DetalleBoletaBackend[];
  detalle?: DetalleBoletaBackend[];
  items?: DetalleBoletaBackend[];
  productos?: DetalleBoletaBackend[];
}

function mapearDetalle(d: DetalleBoletaBackend): DetalleBoleta {
  const cantidad = Number(d.cantidad ?? 0);
  const precioUnitario = Number(
    d.precioUnitario ?? d.precio ?? d.valorUnitario ?? d.producto?.precio ?? 0,
  );
  const subtotal =
    d.subtotal !== undefined ? Number(d.subtotal) : precioUnitario * cantidad;

  return {
    id: d.id,
    productoId: d.producto?.id ?? d.productoId,
    nombreProducto:
      d.producto?.nombre ??
      d.nombreProducto ??
      d.productoNombre ??
      d.nombre ??
      (d.productoId ? `Producto #${d.productoId}` : "Producto"),
    cantidad,
    precioUnitario,
    subtotal,
  };
}

function mapearBoleta(b: BoletaBackend): Boleta {
  const clienteObj =
    typeof b.cliente === "object" && b.cliente !== null ? b.cliente : undefined;
  const clienteTexto = typeof b.cliente === "string" ? b.cliente : undefined;

  const clienteNombre =
    b.usuario?.nombre ??
    clienteObj?.nombre ??
    b.nombreCliente ??
    b.clienteNombre ??
    b.usuarioNombre ??
    clienteTexto ??
    b.usuario?.email ??
    b.usuario?.correo ??
    clienteObj?.email ??
    clienteObj?.correo ??
    b.emailCliente ??
    b.clienteEmail ??
    b.usuarioEmail ??
    "Cliente";

  const clienteCorreo =
    b.usuario?.email ??
    b.usuario?.correo ??
    clienteObj?.email ??
    clienteObj?.correo ??
    b.emailCliente ??
    b.clienteEmail ??
    b.usuarioEmail;

  const listaDetalles = b.detalles ?? b.detalle ?? b.items ?? b.productos ?? [];

  return {
    id: b.id,
    clienteNombre,
    clienteCorreo,
    direccionEnvio: b.direccionEnvio,
    fecha: b.fecha ?? b.fechaEmision ?? b.fechaCreacion ?? b.createdAt ?? "",
    total: Number(b.total ?? b.montoTotal ?? 0),
    estado: b.estado,
    detalles: Array.isArray(listaDetalles)
      ? listaDetalles.map(mapearDetalle)
      : [],
  };
}

/** Obtiene el listado completo de boletas desde GET /api/v1/boletas. */
export async function listarBoletasApi(): Promise<Boleta[]> {
  const lista = await apiFetch<BoletaBackend[]>("/boletas");
  if (!Array.isArray(lista)) return [];
  return lista.map(mapearBoleta);
}

/** Obtiene el detalle de una boleta por ID desde GET /api/v1/boletas/{id}. */
export async function obtenerBoletaPorIdApi(
  id: number | string,
): Promise<Boleta> {
  const boleta = await apiFetch<BoletaBackend>(`/boletas/${id}`);
  return mapearBoleta(boleta);
}
