import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { esRolAdmin, useAuth } from "../context/AuthContext";
import { obtenerToken } from "../services/api";

/** Protege rutas exclusivas de administrador verificando sesión, token y rol ADMIN. */
function RutaAdmin({ children }: { children: ReactNode }) {
  const { usuario, esAdmin } = useAuth();
  const token = usuario?.token ?? obtenerToken();
  const rol = usuario?.rol ?? localStorage.getItem("rol");

  if (!esAdmin && !(token && esRolAdmin(rol))) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}

export default RutaAdmin;
