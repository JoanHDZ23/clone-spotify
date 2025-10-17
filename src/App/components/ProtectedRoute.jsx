
// src/App/components/ProtectedRoute.jsx
import { Navigate } from "react-router-dom";
import { useAuth } from "../hooks/AuthProvider";

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <p className="text-white text-center mt-10">Cargando...</p>;
  }

  if (!user) {
    // 🚫 Si no hay usuario autenticado, redirige a login
    return <Navigate to="/login" replace />;
  }

  // ✅ Si hay sesión activa, muestra el contenido
  return children;
};
