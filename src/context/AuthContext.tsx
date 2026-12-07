import { createContext, useContext, useState } from "react";
import { apiFetch } from "../services/api";

export interface Usuario {
  id?: number;
  nombre: string;
  correo: string;
  rol?: string;
  token?: string;
}

interface ResultadoAuth {
  ok: boolean;
  error?: string;
}

interface AuthContextValor {
  usuario: Usuario | null;
  esAdmin: boolean;
  esVendedor: boolean;
  registrar: (
    nombre: string,
    correo: string,
    clave: string,
  ) => Promise<ResultadoAuth>;
  iniciarSesion: (correo: string, clave: string) => Promise<ResultadoAuth>;
  cerrarSesion: () => void;
}

interface RespuestaAuthBackend {
  token: string;
  email: string;
  nombre: string;
  rol: string;
}

const CLAVE_SESION = "urbanstyle_sesion";
const CLAVE_TOKEN = "token";
const CLAVE_ROL = "rol";

export function esRolAdmin(rol?: string | null): boolean {
  if (!rol) return false;
  const normalizado = rol.trim().toUpperCase();
  return normalizado === "ADMIN" || normalizado === "ROLE_ADMIN";
}

export function esRolVendedor(rol?: string | null): boolean {
  if (!rol) return false;
  const normalizado = rol.trim().toUpperCase();
  return normalizado === "VENDEDOR" || normalizado === "ROLE_VENDEDOR";
}

const AuthContext = createContext<AuthContextValor | null>(null);

function leerSesion(): Usuario | null {
  try {
    const raw = localStorage.getItem(CLAVE_SESION);
    if (raw) {
      return JSON.parse(raw) as Usuario;
    }
    const token = localStorage.getItem(CLAVE_TOKEN);
    const rol = localStorage.getItem(CLAVE_ROL);
    if (token && rol) {
      return {
        nombre: localStorage.getItem("sesionActiva") || "Usuario",
        correo: "",
        rol,
        token,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(() => leerSesion());

  const guardarSesion = (datos: Usuario | null) => {
    setUsuario(datos);
    try {
      if (datos) {
        localStorage.setItem(CLAVE_SESION, JSON.stringify(datos));
        if (datos.token) {
          localStorage.setItem(CLAVE_TOKEN, datos.token);
        } else {
          localStorage.removeItem(CLAVE_TOKEN);
        }
        if (datos.rol) {
          localStorage.setItem(CLAVE_ROL, datos.rol);
        } else {
          localStorage.removeItem(CLAVE_ROL);
        }
      } else {
        localStorage.removeItem(CLAVE_SESION);
        localStorage.removeItem(CLAVE_TOKEN);
        localStorage.removeItem(CLAVE_ROL);
        localStorage.removeItem("sesionActiva");
      }
    } catch {
      // Ignorar errores de almacenamiento restringido
    }
  };

  const esAdmin = Boolean(usuario?.token && esRolAdmin(usuario?.rol));
  const esVendedor = Boolean(usuario?.token && esRolVendedor(usuario?.rol));

  const registrar = async (
    nombre: string,
    correo: string,
    clave: string,
  ): Promise<ResultadoAuth> => {
    try {
      const data = await apiFetch<RespuestaAuthBackend>("/auth/registro", {
        method: "POST",
        body: JSON.stringify({
          nombre: nombre.trim(),
          email: correo.trim().toLowerCase(),
          password: clave,
        }),
      });

      guardarSesion({
        nombre: data.nombre,
        correo: data.email,
        rol: data.rol,
        token: data.token,
      });

      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        error:
          err instanceof Error
            ? err.message
            : "No se pudo completar el registro.",
      };
    }
  };

  const iniciarSesion = async (
    correo: string,
    clave: string,
  ): Promise<ResultadoAuth> => {
    try {
      const data = await apiFetch<RespuestaAuthBackend>("/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email: correo.trim().toLowerCase(),
          password: clave,
        }),
      });

      guardarSesion({
        nombre: data.nombre,
        correo: data.email,
        rol: data.rol,
        token: data.token,
      });

      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        error:
          err instanceof Error
            ? err.message
            : "Correo o contraseña incorrectos.",
      };
    }
  };

  const cerrarSesion = () => {
    guardarSesion(null);
  };

  return (
    <AuthContext.Provider
      value={{
        usuario,
        esAdmin,
        esVendedor,
        registrar,
        iniciarSesion,
        cerrarSesion,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValor {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth debe usarse dentro de <AuthProvider>");
  }
  return ctx;
}
