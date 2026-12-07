import { apiFetch } from "../services/api";

export type Categoria = "Polerones" | "Poleras" | "Gorras" | "Shorts" | string;

export interface Producto {
  id: string;
  nombre: string;
  descripcion: string;
  precio: number;
  categoria: Categoria;
  urlImagen: string;
  altImagen: string;
  stock?: number;
}

export const CATEGORIAS: Categoria[] = [
  "Polerones",
  "Poleras",
  "Gorras",
  "Shorts",
];

export const PRODUCTOS: Producto[] = [
  {
    id: "A1",
    nombre: "Polerón Emotion",
    descripcion:
      "Polerón de algodón full brillo, disponible en todas sus tallas con estilo oversize.",
    precio: 29990,
    categoria: "Polerones",
    urlImagen: "/imagen/images.pgn.jpg",
    altImagen: "Polerón Emotion oversize",
  },
  {
    id: "B2",
    nombre: "Polerón Valley United",
    descripcion: "Polerón de alta calidad 100% algodón.",
    precio: 32990,
    categoria: "Polerones",
    urlImagen: "/imagen/imagen3.pgn.jpg",
    altImagen: "Polerón Valley United",
  },
  {
    id: "C3",
    nombre: "Polerón Valley Dream Edición Especial",
    descripcion:
      "Edición especial en color único con acabados de primera calidad.",
    precio: 34990,
    categoria: "Polerones",
    urlImagen: "/imagen/imagenes2.pgn.jpg",
    altImagen: "Polerón Valley Dream edición especial",
  },
  {
    id: "D4",
    nombre: "Polerón Valley Dream",
    descripcion:
      "Polerón de algodón full brillo, disponible en todas sus tallas con estilo oversize.",
    precio: 29990,
    categoria: "Polerones",
    urlImagen: "/imagen/imagen4.pgn.webp",
    altImagen: "Polerón Valley Dream",
  },
  {
    id: "E5",
    nombre: "Gorra Supreme",
    descripcion:
      "Gorra marca Supreme de alta calidad, disponible en todas sus tallas.",
    precio: 19990,
    categoria: "Gorras",
    urlImagen: "/imagen/imagengorra5.pgn.jpg",
    altImagen: "Gorra Supreme",
  },
  {
    id: "F6",
    nombre: "Short Valley Dream",
    descripcion:
      "Short de algodón full brillo, disponible en todas sus tallas con estilo oversize.",
    precio: 29990,
    categoria: "Shorts",
    urlImagen: "/imagen/pantalon-brillo.avif",
    altImagen: "Short Valley Dream",
  },
  {
    id: "G7",
    nombre: "Polera Valley Dream",
    descripcion:
      "Polera de algodón full brillo, disponible en todas sus tallas con estilo oversize.",
    precio: 24990,
    categoria: "Poleras",
    urlImagen: "/imagen/polera-valley-dreams.avif",
    altImagen: "Polera Valley Dream",
  },
  {
    id: "H8",
    nombre: "Gorra Corteiz",
    descripcion:
      "Gorra marca Corteiz de alta calidad, disponible en todas sus tallas.",
    precio: 19990,
    categoria: "Gorras",
    urlImagen: "/imagen/gorra-corteiz.avif",
    altImagen: "Gorra Corteiz",
  },
];

export interface CategoriaBackend {
  id: number;
  nombre: string;
}

interface ProductoBackend {
  id: number;
  nombre: string;
  descripcion: string;
  precio: number;
  stock: number;
  imagenUrl?: string;
  urlImagen?: string;
  imagen?: string;
  categoria?: CategoriaBackend;
}

export interface NuevoProductoPayload {
  nombre: string;
  descripcion: string;
  precio: number;
  stock: number;
  imagenUrl?: string;
  categoria?: { id: number };
}

const IMAGENES_POR_INDICE = [
  "/imagen/images.pgn.jpg", // 1. Hoodie Oversize Shadow
  "/imagen/imagen3.pgn.jpg", // 2. Polerón Crewneck Urban
  "/imagen/polera-valley-dreams.avif", // 3. Polera Boxy Graffiti
  "/imagen/imagen4.pgn.webp", // 4. Polera Heavyweight Básica
  "/imagen/imagengorra5.pgn.jpg", // 5. Gorra Snapback Street
  "/imagen/gorra-corteiz.avif", // 6. Dad Hat Vintage Wash
  "/imagen/pantalon-brillo.avif", // Extra
  "/imagen/imagenes2.pgn.jpg", // Extra
];

function mapearProductoBackend(p: ProductoBackend, index = 0): Producto {
  const imagenRecibida = (p.imagenUrl ?? p.urlImagen ?? p.imagen ?? "").trim();
  const tieneRutaValida =
    Boolean(imagenRecibida) &&
    (imagenRecibida.startsWith("/imagen/") ||
      /^https?:\/\//i.test(imagenRecibida) ||
      imagenRecibida.startsWith("data:image/") ||
      imagenRecibida.startsWith("blob:"));

  return {
    id: String(p.id),
    nombre: p.nombre,
    descripcion: p.descripcion ?? "",
    precio: p.precio,
    categoria: p.categoria?.nombre ?? "Sin categoría",
    urlImagen: tieneRutaValida
      ? imagenRecibida
      : IMAGENES_POR_INDICE[index % IMAGENES_POR_INDICE.length],
    altImagen: p.nombre,
    stock: p.stock,
  };
}

export async function obtenerProductosApi(): Promise<Producto[]> {
  try {
    const lista = await apiFetch<ProductoBackend[]>("/productos");
    if (!Array.isArray(lista) || lista.length === 0) return PRODUCTOS;

    return lista.map((p, index) => mapearProductoBackend(p, index));
  } catch {
    return PRODUCTOS;
  }
}

export async function listarProductosApi(): Promise<Producto[]> {
  const lista = await apiFetch<ProductoBackend[]>("/productos");
  if (!Array.isArray(lista)) return [];
  return lista.map((p, index) => mapearProductoBackend(p, index));
}

export async function listarProductosAdminApi(): Promise<Producto[]> {
  return listarProductosApi();
}

export async function obtenerProductoDetalleApi(
  id: string | number,
): Promise<Producto> {
  const producto = await apiFetch<ProductoBackend>(`/productos/${id}`);
  return mapearProductoBackend(producto, 0);
}

export async function crearProductoApi(
  payload: NuevoProductoPayload,
): Promise<Producto> {
  const creado = await apiFetch<ProductoBackend>("/productos", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return mapearProductoBackend(creado, 0);
}

export async function eliminarProductoApi(id: string | number): Promise<void> {
  await apiFetch<void>(`/productos/${id}`, {
    method: "DELETE",
  });
}

export async function listarCategoriasApi(): Promise<CategoriaBackend[]> {
  try {
    const lista = await apiFetch<CategoriaBackend[]>("/categorias");
    return Array.isArray(lista) ? lista : [];
  } catch {
    return [];
  }
}
