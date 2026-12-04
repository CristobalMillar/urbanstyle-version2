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

const AuthContext = createContext<AuthContextValor | null>(null);

function leerSesion(): Usuario | null {
  try {
    const raw = localStorage.getItem(CLAVE_SESION);
    return raw ? (JSON.parse(raw) as Usuario) : null;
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
      } else {
        localStorage.removeItem(CLAVE_SESION);
      }
    } catch {
      // Ignorar errores de almacenamiento restringido
    }
  };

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
      value={{ usuario, registrar, iniciarSesion, cerrarSesion }}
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
