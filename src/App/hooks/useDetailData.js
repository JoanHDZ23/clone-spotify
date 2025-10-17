// src/hooks/useDetailData.js
import { useEffect, useState } from "react";
import {
  getCurrentUser,
  checkIfFavorite,
  toggleFavoriteArtist,
  checkIfUserPlaylist,
  fetchPlaylistSongs,
  fetchArtistAndTopTracks,
} from "../services/detailService";

export function useDetailData(artistName, onFavoritesUpdate) {
  const [loading, setLoading] = useState(false);
  const [artist, setArtist] = useState(null);
  const [songs, setSongs] = useState([]);
  const [isFavorite, setIsFavorite] = useState(false);
  const [userEmail, setUserEmail] = useState(null);
  const [isUserPlaylist, setIsUserPlaylist] = useState(false);

  // 🔹 Obtener usuario y favoritos
  useEffect(() => {
    const init = async () => {
      const user = await getCurrentUser();
      if (!user) return;

      setUserEmail(user.email);
      const fav = await checkIfFavorite(user.email, artistName);
      setIsFavorite(fav);
    };
    init();
  }, [artistName]);

  // 🔹 Cargar datos del artista o playlist
  useEffect(() => {
    if (!artistName) return;
    const loadData = async () => {
      try {
        setLoading(true);
        setSongs([]);
        setArtist(null);

        const user = await getCurrentUser();
        const email = user?.email;
        if (!email) return;

        const isPlaylist = await checkIfUserPlaylist(email, artistName);
        setIsUserPlaylist(isPlaylist);

        if (isPlaylist) {
          const playlistSongs = await fetchPlaylistSongs(email, artistName);
          setSongs(playlistSongs);
          setArtist({
            name: artistName,
            images: [{ url: "./img/icon-musica.png" }],
          });
        } else {
          const { artist, songs } = await fetchArtistAndTopTracks(artistName);
          setArtist(artist);
          setSongs(songs);
        }
      } catch (err) {
        console.error("❌ Error cargando detalle:", err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [artistName]);

  // 🔹 Manejar favoritos
  const handleToggleFavorite = async () => {
    if (!userEmail || !artistName) return;
    const updatedFavorites = await toggleFavoriteArtist(
      userEmail,
      artistName,
      isFavorite
    );
    setIsFavorite(!isFavorite);
    if (onFavoritesUpdate) onFavoritesUpdate(updatedFavorites);
  };

  return {
    loading,
    artist,
    songs,
    isFavorite,
    isUserPlaylist,
    handleToggleFavorite,
  };
}
