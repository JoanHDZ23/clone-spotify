import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabaseClient";
import {
  fetchPlaylistsFromDB,
  fetchArtistData,
  getFavoriteArtists,
  createPlaylist,
} from "../services/menuService";

export function useMenuData(userEmail) {
  const [favoriteArtists, setFavoriteArtists] = useState([]);
  const [favoriteAlbums, setFavoriteAlbums] = useState([]);
  const [favoritePlaylists, setFavoritePlaylists] = useState([]);
  const [userPlaylists, setUserPlaylists] = useState([]);
  const [loading, setLoading] = useState(true);

  /** 🔹 Cargar datos iniciales */
  useEffect(() => {
    const fetchData = async () => {
      try {
        if (!userEmail) {
          setLoading(false);
          return;
        }

        // 🎧 Artistas favoritos guardados en Supabase
        const artists = await getFavoriteArtists(userEmail);
        console.log("🎤 Artistas favoritos del usuario:", artists);

        // 🎵 Datos desde la API de Spotify
        const { artistResults, albumsResults, playlistResults } =
          await fetchArtistData(artists);

        // 📀 Playlists del usuario desde DB
        const playlists = await fetchPlaylistsFromDB(userEmail);

        setFavoriteArtists(artistResults || []);
        setFavoriteAlbums(albumsResults || []);
        setFavoritePlaylists(playlistResults || []);
        setUserPlaylists(playlists || []);
      } catch (err) {
        console.error("❌ Error cargando menú:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [userEmail]);

  /** 🔹 Realtime (opcional) */
  useEffect(() => {
    if (!userEmail) return;

    const playlistChannel = supabase
      .channel("realtime_playlists")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "playlists" },
        async (payload) => {
          if (payload.new?.user_email === userEmail) {
            const playlists = await fetchPlaylistsFromDB(userEmail);
            setUserPlaylists(playlists);
          }
        }
      )
      .subscribe();

    const favoritesChannel = supabase
      .channel("realtime_users")
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "users" },
        async (payload) => {
          if (payload.new?.email === userEmail) {
            const artists = await getFavoriteArtists(userEmail);
            const { artistResults, albumsResults, playlistResults } =
              await fetchArtistData(artists);
            setFavoriteArtists(artistResults);
            setFavoriteAlbums(albumsResults);
            setFavoritePlaylists(playlistResults);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(playlistChannel);
      supabase.removeChannel(favoritesChannel);
    };
  }, [userEmail]);

  /** 🎶 Crear playlist */
  const handleCreatePlaylist = async () => {
    if (!userEmail)
      return alert("Debes iniciar sesión para crear una playlist");

    const name = prompt("🎵 Ingresa el nombre de la nueva playlist:");
    if (!name?.trim()) return alert("El nombre no puede estar vacío");

    const success = await createPlaylist(userEmail, name);
    if (success) {
      alert(`✅ Playlist "${name}" creada con éxito`);
      const playlists = await fetchPlaylistsFromDB(userEmail);
      setUserPlaylists(playlists);
    } else {
      alert("❌ No se pudo crear la playlist");
    }
  };

  return {
    favoriteArtists,
    favoriteAlbums,
    favoritePlaylists,
    userPlaylists,
    loading,
    handleCreatePlaylist,
  };
}
