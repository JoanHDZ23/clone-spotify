// src/services/searchService.js
import { getAccessToken } from "../../spotify";

/**
 * Llama a la API de Spotify para buscar resultados según el query.
 * Usa el proxy en desarrollo, y la URL real en producción.
 */
export async function fetchSearchResults(query, limit = 8, retryCount = 0) {
  const token = await getAccessToken();

  // 🌍 Detecta si estamos en producción o local
  const isLocal = import.meta.env.DEV;

  // 🧩 En local usa el proxy, en producción usa la URL directa de Spotify
  const baseUrl = isLocal ? "/spotify-api/v1" : "https://api.spotify.com/v1";

  const url = `${baseUrl}/search?q=${encodeURIComponent(
    query
  )}&type=track,artist,album,playlist&limit=${limit}`;

  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  // 🟠 Manejo del límite de peticiones (HTTP 429)
  if (res.status === 429) {
    const retryAfter = parseInt(res.headers.get("retry-after")) || 2;
    console.warn(
      `⚠️ Límite de peticiones alcanzado. Reintentando en ${retryAfter}s...`
    );

    await new Promise((resolve) => setTimeout(resolve, retryAfter * 1000));

    if (retryCount < 3) {
      return fetchSearchResults(query, limit, retryCount + 1);
    } else {
      throw new Error("Demasiadas solicitudes consecutivas a Spotify (429).");
    }
  }

  // ❌ Si la respuesta no es correcta
  if (!res.ok) {
    const errorText = await res.text();
    console.error("❌ Error en búsqueda Spotify:", res.status, errorText);
    throw new Error("Error al obtener resultados de Spotify");
  }

  // ✅ Si la respuesta es válida
  const data = await res.json();

  // 🧩 Evita cachear o retornar resultados vacíos
  const hasResults =
    (data.tracks?.items?.length ||
      data.artists?.items?.length ||
      data.albums?.items?.length ||
      data.playlists?.items?.length) > 0;

  if (!hasResults) {
    console.warn("⚠️ Sin resultados para:", query);
  }

  let bestMatch = null;
  if (data.artists?.items?.[0])
    bestMatch = { type: "artist", item: data.artists.items[0] };
  else if (data.tracks?.items?.[0])
    bestMatch = { type: "track", item: data.tracks.items[0] };
  else if (data.albums?.items?.[0])
    bestMatch = { type: "album", item: data.albums.items[0] };
  else if (data.playlists?.items?.[0])
    bestMatch = { type: "playlist", item: data.playlists.items[0] };

  return {
    bestMatch,
    tracks: data.tracks?.items || [],
    artists: data.artists?.items || [],
    albums: data.albums?.items || [],
    playlists: data.playlists?.items || [],
  };
}
