export const API_BASE_URL = "http://localhost:4040/api/v1";

export function obtenerToken(): string | null {
  try {
    const raw = localStorage.getItem("urbanstyle_sesion");
    if (raw) {
      const sesion = JSON.parse(raw);
      if (sesion?.token) return sesion.token;
    }
    return localStorage.getItem("token");
  } catch {
    return null;
  }
}

export async function apiFetch<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const token = obtenerToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const respuesta = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!respuesta.ok) {
    let mensajeError = `Error ${respuesta.status}`;
    try {
      const dataError = await respuesta.json();
      mensajeError = dataError.error || dataError.message || mensajeError;
    } catch {
      // Si el backend no devuelve JSON, mantener mensaje por estado HTTP
    }
    throw new Error(mensajeError);
  }

  if (respuesta.status === 204) {
    return undefined as T;
  }

  const texto = await respuesta.text();
  if (!texto) {
    return undefined as T;
  }

  return JSON.parse(texto) as T;
}
