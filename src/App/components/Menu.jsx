import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { useMenuData } from "../hooks/useMenuData";

export default function Menu({ setCurrentDetail, userEmail }) {
  const {
    favoriteArtists,
    favoriteAlbums,
    favoritePlaylists,
    userPlaylists,
    loading,
    handleCreatePlaylist,
  } = useMenuData(userEmail); // ✅ ahora recibe el email del usuario como prop

  const [filter, setFilter] = useState("artists");
  const [collapsed, setCollapsed] = useState(false);

  // 📱 Detectar vista móvil
  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 768px)");
    setCollapsed(mediaQuery.matches);

    const handler = (e) => setCollapsed(e.matches);
    mediaQuery.addEventListener("change", handler);
    return () => mediaQuery.removeEventListener("change", handler);
  }, []);

  if (loading) return <p className="text-white p-4">Cargando menú...</p>;

  return (
    <aside
      className={`${
        collapsed ? "w-24" : "w-72"
      } bg-black text-white h-full p-4 flex flex-col gap-6 transition-all duration-300 overflow-y-auto border-r border-gray-800`}
    >
      {/* 🔹 Encabezado */}
      <div
        className={`${
          collapsed
            ? "flex flex-col gap-4 items-center"
            : "flex items-center justify-between"
        } mb-2`}
      >
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="flex items-center justify-center w-10 h-10 rounded-full bg-gradient-to-b 
          from-gray-900/80 to-gray-800/60 hover:from-gray-700/80 hover:to-gray-600/70 
          shadow-md hover:shadow-[0_0_12px_rgba(255,255,255,0.15)] transition-all"
        >
          {collapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
        </button>

        <button
          onClick={handleCreatePlaylist}
          className={`flex items-center justify-center gap-2 px-3 py-2 rounded-full 
          bg-gradient-to-r from-[#7e22ce] to-[#a855f7] text-white font-semibold shadow-md 
          hover:from-[#9333ea] hover:to-[#c084fc] transition-all duration-300 transform hover:scale-105 
          ${collapsed ? "w-10 h-10 p-0" : "px-4 py-2"}`}
        >
          <Plus size={18} />
          {!collapsed && <span>Crear</span>}
        </button>
      </div>

      {/* 🔹 Filtros */}
      {!collapsed && (
        <div className="flex gap-2 mb-4 flex-wrap">
          {["artists", "albums", "playlists"].map((type) => (
            <button
              key={type}
              onClick={() => setFilter(type)}
              className={`px-3 py-1 rounded-full text-sm transition-all duration-300 ${
                filter === type
                  ? "bg-white text-black shadow-md"
                  : "bg-gray-800 text-gray-300 hover:bg-gray-700"
              }`}
            >
              {type.charAt(0).toUpperCase() + type.slice(1)}
            </button>
          ))}
        </div>
      )}

      {/* 🔹 Contenido dinámico */}
      <div className="space-y-4 overflow-y-auto pb-10 scrollbar-thin scrollbar-thumb-gray-600 scrollbar-track-transparent">
        {filter === "artists" &&
          favoriteArtists.map((artist, index) => (
            <Item
              key={`artist-${artist.id || index}`}
              name={artist.name}
              image={artist.image}
              collapsed={collapsed}
              onClick={() => setCurrentDetail(artist.name)}
            />
          ))}

        {filter === "albums" &&
          favoriteAlbums.map((album, index) => (
            <Item
              key={`album-${album.id || index}`}
              name={album.name}
              image={album.image}
              collapsed={collapsed}
              onClick={() => setCurrentDetail(album.name)}
            />
          ))}

        {filter === "playlists" &&
          userPlaylists.concat(favoritePlaylists).map((pl, index) => (
            <Item
              key={`playlist-${pl.id || index}`} // ✅ ahora es único
              name={pl.name}
              image={pl.image || pl.cover_url}
              collapsed={collapsed}
              onClick={() => setCurrentDetail(pl.name)}
            />
          ))}
      </div>
    </aside>
  );
}

function Item({ name, image, collapsed, onClick }) {
  return (
    <li
      onClick={onClick}
      className="flex items-center gap-3 hover:bg-gray-800 p-2 rounded cursor-pointer"
    >
      <img
        src={image || "./img/icon-musica.png"}
        alt={name}
        className="w-10 h-10 rounded object-cover"
      />
      {!collapsed && <span className="truncate text-sm">{name}</span>}
    </li>
  );
}
