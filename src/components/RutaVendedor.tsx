import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { esRolVendedor, useAuth } from "../context/AuthContext";
import { obtenerToken } from "../services/api";

/** Protege rutas exclusivas de vendedor verificando sesión, token y rol VENDEDOR. */
function RutaVendedor({ children }: { children: ReactNode }) {
  const { usuario, esVendedor } = useAuth();
  const token = usuario?.token ?? obtenerToken();
  const rol = usuario?.rol ?? localStorage.getItem("rol");

  if (!esVendedor && !(token && esRolVendedor(rol))) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}

export default RutaVendedor;
