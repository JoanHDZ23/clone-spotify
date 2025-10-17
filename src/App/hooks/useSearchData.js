// src/hooks/useSearchData.js
import { useEffect, useRef, useState } from "react";
import { fetchSearchResults } from "../services/searchService";

// 🧠 Caché en memoria para resultados previos
const cache = new Map();

export function useSearchData(query) {
  const [results, setResults] = useState({
    bestMatch: null,
    tracks: [],
    artists: [],
    albums: [],
    playlists: [],
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const controllerRef = useRef(null);
  const debounceRef = useRef(null);

  useEffect(() => {
    // 🧹 Cancelar búsqueda previa si cambia el query
    if (controllerRef.current) controllerRef.current.abort();
    if (debounceRef.current) clearTimeout(debounceRef.current);

    // ⚙️ Limpiar si el query está vacío
    if (!query || query.trim() === "") {
      setResults({
        bestMatch: null,
        tracks: [],
        artists: [],
        albums: [],
        playlists: [],
      });
      setError(null);
      setLoading(false);
      return;
    }

    // 🕒 Debounce de 800 ms (ajustable)
    debounceRef.current = setTimeout(async () => {
      const normalizedQuery = query.toLowerCase().trim();

      // ⚡ Usa caché si ya está guardado
      if (cache.has(normalizedQuery)) {
        setResults(cache.get(normalizedQuery));
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);
      controllerRef.current = new AbortController();

      try {
        const data = await fetchSearchResults(normalizedQuery);

        // Evita guardar resultados vacíos en caché
        const hasResults =
          (data.tracks?.length ||
            data.artists?.length ||
            data.albums?.length ||
            data.playlists?.length) > 0;

        if (hasResults) {
          cache.set(normalizedQuery, data);
        }

        setResults(data);
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("❌ Error buscando en Spotify:", err);
          setError("Ocurrió un error al buscar resultados. Intenta de nuevo.");
        }
      } finally {
        setLoading(false);
      }
    }, 800);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      if (controllerRef.current) controllerRef.current.abort();
    };
  }, [query]);

  return { results, loading, error };
}
