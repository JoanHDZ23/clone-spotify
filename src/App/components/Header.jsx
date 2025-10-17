// src/components/Header.jsx
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Home, Search, Bell, Users, Download, X } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { supabase } from "../../lib/supabaseClient";
import Icons from "./Icons";
import MyButton from "./MyButton";

const Header = ({ user, onSignOut }) => {
  const [query, setQuery] = useState("");
  const [userMeta, setUserMeta] = useState(null);
  const [openMenu, setOpenMenu] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  // 🔹 Refs separados para evitar conflictos entre desktop y móvil
  const avatarRefDesktop = useRef();
  const avatarRefMobile = useRef();
  const dropdownRef = useRef();

  const navigate = useNavigate();
  const location = useLocation();

  // 🔹 Obtener datos del usuario actual desde Supabase
  useEffect(() => {
    const fetchUserMeta = async () => {
      if (!user) return;
      const { data } = await supabase.auth.getUser();
      if (data?.user) setUserMeta(data.user.user_metadata);
    };
    fetchUserMeta();
  }, [user]);

  // 🔹 Sincronizar query con la URL actual
  useEffect(() => {
    if (location.pathname.startsWith("/search")) {
      const params = new URLSearchParams(location.search);
      const currentQuery = params.get("q") || "";
      setQuery(currentQuery);
    } else {
      setQuery("");
    }
  }, [location]);

  // ✅ Manejo del click fuera para cerrar el menú
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target) &&
        !avatarRefDesktop.current?.contains(e.target) &&
        !avatarRefMobile.current?.contains(e.target)
      ) {
        setOpenMenu(false);
      }
    };

    // Usamos 'click' en lugar de 'mousedown' para evitar cierre instantáneo
    document.addEventListener("click", handleClickOutside);
    return () => {
      document.removeEventListener("click", handleClickOutside);
    };
  }, []);

  // 🔍 Búsqueda
  const handleSearch = (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    navigate(`/search?q=${encodeURIComponent(query.trim())}`);
    setShowSearch(false);
  };

  // 🔒 Cerrar sesión
  const handleLogout = async () => {
    try {
      setLoggingOut(true);
      await onSignOut();
      setOpenMenu(false);
    } catch (error) {
      console.error("❌ Error al cerrar sesión:", error);
    } finally {
      setLoggingOut(false);
    }
  };

  const handleNavigate = (path) => {
    navigate(path);
    setOpenMenu(false);
  };

  return (
    <header className="flex items-center h-[10vh] justify-between px-4 py-2 bg-black text-white relative">
      {/* === IZQUIERDA === */}
      <div className="flex items-center gap-3">
        <Link to="/home" className="flex items-center">
          <img src="./img/logo.png" width={'50px'}/>
        </Link>

        <Link
          to="/home"
          className="bg-gray-800 p-3 rounded-full hover:bg-gray-700 transition hidden md:flex"
        >
          <Home size={20} />
        </Link>

        {/* 🔎 Búsqueda escritorio */}
        <form
          onSubmit={handleSearch}
          className="hidden md:flex gap-2.5 items-center bg-gray-800 rounded-full px-4 py-2 w-[300px]"
        >
          <Search size={18} />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="¿Qué quieres reproducir?"
            className="bg-transparent outline-none text-sm w-full placeholder-gray-400"
          />
        </form>
      </div>

      {/* === DERECHA === */}
      <div className="flex items-center gap-3">
        {/* 💻 Desktop */}
        <div className="hidden lg:flex items-center gap-3 relative">
          <MyButton isActive={true}>Explorar Premium</MyButton>
          <MyButton isActive={false}>
            <Download size={16} /> Instalar aplicación
          </MyButton>

          <Bell className="text-gray-300 hover:text-white cursor-pointer" />
          <Users className="text-gray-300 hover:text-white cursor-pointer" />

          {/* Avatar + Dropdown */}
          <div className="relative">
            <div
              ref={avatarRefDesktop}
              className="w-9 h-9 rounded-full overflow-hidden cursor-pointer border border-gray-700"
              onClick={() => setOpenMenu((prev) => !prev)}
            >
              <img
                src={userMeta?.picture || "https://i.pravatar.cc/100"}
                alt={userMeta?.full_name || "Usuario"}
                className="w-full h-full object-cover"
              />
            </div>

            {openMenu && (
              <div
                ref={dropdownRef}
                className="absolute top-[8vh] right-0 w-44 bg-gray-800 text-white rounded-lg shadow-lg z-[9999] overflow-hidden"
              >
                <div className="px-4 py-2 border-b border-gray-700 font-medium text-sm truncate">
                  {userMeta?.full_name || "Usuario"}
                </div>
                <ul className="flex flex-col">
                  <li
                    onClick={() => handleNavigate("/profile")}
                    className="px-4 py-2 hover:bg-gray-700 cursor-pointer text-sm"
                  >
                    Perfil
                  </li>
                  <li
                    onClick={() => handleNavigate("/settings")}
                    className="px-4 py-2 hover:bg-gray-700 cursor-pointer text-sm"
                  >
                    Configuración
                  </li>
                  <li
                    onClick={handleLogout}
                    className={`px-4 py-2 hover:bg-red-600 cursor-pointer text-sm ${
                      loggingOut ? "opacity-50 pointer-events-none" : ""
                    }`}
                  >
                    {loggingOut ? "Cerrando..." : "Cerrar sesión"}
                  </li>
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* 📱 Móvil */}
        <div className="flex lg:hidden gap-4 items-center">
          <Search
            size={22}
            className="cursor-pointer"
            onClick={() => setShowSearch(true)}
          />
          <div
            ref={avatarRefMobile}
            className="w-9 h-9 rounded-full overflow-hidden cursor-pointer border border-gray-700"
            onClick={() => setOpenMenu((prev) => !prev)}
          >
            <img
              src={userMeta?.picture || "https://i.pravatar.cc/100"}
              alt={userMeta?.full_name || "Usuario"}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Menú móvil */}
          {openMenu && (
            <div
              ref={dropdownRef}
              className="absolute top-[10vh] right-2 w-44 bg-gray-800 text-white rounded-lg shadow-lg z-[9999]"
            >
              <div className="px-4 py-2 border-b border-gray-700 font-medium text-sm truncate">
                {userMeta?.full_name || "Usuario"}
              </div>
              <ul className="flex flex-col">
                <li
                  onClick={() => handleNavigate("/profile")}
                  className="px-4 py-2 hover:bg-gray-700 cursor-pointer text-sm"
                >
                  Perfil
                </li>
                <li
                  onClick={() => handleNavigate("/settings")}
                  className="px-4 py-2 hover:bg-gray-700 cursor-pointer text-sm"
                >
                  Configuración
                </li>
                <li
                  onClick={handleLogout}
                  className={`px-4 py-2 hover:bg-red-600 cursor-pointer text-sm ${
                    loggingOut ? "opacity-50 pointer-events-none" : ""
                  }`}
                >
                  {loggingOut ? "Cerrando..." : "Cerrar sesión"}
                </li>
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* 🔎 Overlay búsqueda móvil */}
      {showSearch && (
        <form
          onSubmit={handleSearch}
          className="absolute inset-0 bg-black bg-opacity-95 flex items-center px-4 z-[999] lg:hidden"
        >
          <Search size={18} />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
            placeholder="Busca canciones, artistas..."
            className="ml-2 bg-transparent outline-none text-base flex-1 placeholder-gray-400"
          />
          <X
            size={22}
            className="cursor-pointer ml-2"
            onClick={() => setShowSearch(false)}
          />
        </form>
      )}
    </header>
  );
};

export default Header;
