// src/App/hooks/AuthProvider.jsx
import { createContext, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../../lib/supabaseClient";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const getUser = async () => {
      try {
        const { data } = await supabase.auth.getUser();
        const u = data.user;

        if (u) {
          setUser(u);

          // 🔹 Verificar si el usuario existe en la tabla "users"
          const { data: existingUser, error: fetchError } = await supabase
            .from("users")
            .select("*")
            .eq("email", u.email)
            .maybeSingle();

          if (fetchError)
            console.error("❌ Error buscando usuario:", fetchError);

          // 🔹 Si no existe, redirigir a completar perfil
          if (!existingUser) {
            console.warn(
              "⚠️ Usuario no registrado, redirigiendo a /complete-profile"
            );
            navigate("/complete-profile", { replace: true });
          } else {
            // ✅ Si existe, redirigir a /home si está en login o raíz
            if (
              window.location.pathname === "/" ||
              window.location.pathname === "/login" ||
              window.location.pathname === "/complete-profile"
            ) {
              navigate("/home", { replace: true });
            }
          }
        } else {
          setUser(null);
          navigate("/login", { replace: true });
        }
      } catch (err) {
        console.error("⚠️ Error obteniendo usuario:", err);
        await supabase.auth.signOut();
        navigate("/login", { replace: true });
      } finally {
        setLoading(false);
      }
    };

    getUser();

    // 🔄 Listener de sesión
    const { data: listener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === "TOKEN_REFRESHED") {
          console.log("🔄 Token actualizado");
        } else if (event === "SIGNED_OUT" || !session) {
          console.warn("⚠️ Sesión expirada o cerrada");
          setUser(null);
          navigate("/login", { replace: true });
        } else if (session?.user) {
          setUser(session.user);
        }
      }
    );

    return () => listener.subscription.unsubscribe();
  }, [navigate]);

  const signInWithProvider = async (provider) => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: window.location.origin },
    });
    if (error) console.error("Error al iniciar sesión:", error.message);
  };

  const signOut = async () => {
    try {
      await supabase.auth.signOut();
      setUser(null);
      navigate("/login", { replace: true });
    } catch (err) {
      console.error("❌ Error al cerrar sesión:", err);
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, signInWithProvider, signOut }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
