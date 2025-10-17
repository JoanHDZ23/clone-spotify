// src/hooks/useHomeData.js
import { useEffect, useState } from "react";
import {
  parseMaybeArray,
  fetchUserProfile,
  fetchArtistsData,
  fetchTracksByArtists,
  fetchGlobalSearch,
} from "../services/homeService";

export function useHomeData() {
  const [results, setResults] = useState({
    bestMatch: null,
    tracks: [],
    artists: [],
    albums: [],
    playlists: [],
  });
  const [favoriteArtistTracks, setFavoriteArtistTracks] = useState({});
  const [favoritePlaylists, setFavoritePlaylists] = useState([]);
  const [userData, setUserData] = useState(null);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);

  // 🔹 Cargar perfil y datos iniciales
  useEffect(() => {
    const loadUserData = async () => {
      try {
        const profile = await fetchUserProfile();
        if (!profile) return setLoading(false);

        setUserData(profile);

        const favoriteGenres = parseMaybeArray(profile.favorite_genres);
        const favoriteArtists = parseMaybeArray(profile.favorite_artists);

        // Agrupar artistas por grupos de 3
        const grouped = [];
        for (let i = 0; i < favoriteArtists.length; i += 3) {
          grouped.push(favoriteArtists.slice(i, i + 3));
        }

        const artistData = await fetchArtistsData(favoriteArtists);
        const playlistsWithData = grouped.map((group) =>
          group.map((name) => artistData[name]).filter(Boolean)
        );
        setFavoritePlaylists(playlistsWithData);

        const q = [...favoriteGenres, ...favoriteArtists].join(" ");
        setQuery(q);

        if (favoriteArtists.length > 0) {
          const tracksByArtist = await fetchTracksByArtists(favoriteArtists);
          setFavoriteArtistTracks(tracksByArtist);
        }
      } catch (error) {
        console.error("❌ Error cargando datos del usuario:", error);
      } finally {
        setLoading(false);
      }
    };

    loadUserData();
  }, []);

  // 🔹 Buscar resultados globales en Spotify
  useEffect(() => {
    const searchData = async () => {
      if (!query) return;
      setLoading(true);
      try {
        const data = await fetchGlobalSearch(query);
        setResults(data);
      } catch (error) {
        console.error("❌ Error buscando en Spotify:", error);
      } finally {
        setLoading(false);
      }
    };

    searchData();
  }, [query]);

  return {
    results,
    favoriteArtistTracks,
    favoritePlaylists,
    userData,
    loading,
  };
}
