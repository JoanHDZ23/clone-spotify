// src/services/homeService.js
import { supabase } from "../../lib/supabaseClient";
import { getAccessToken } from "../../spotify";

// 🔹 Utilidad para convertir string o array en array válido
export function parseMaybeArray(value) {
  if (!value) return [];
  if (Array.isArray(value)) return value;
  if (typeof value === "string") {
    return value
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
}

// 🔹 Obtener usuario desde Supabase y su perfil
export async function fetchUserProfile() {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile, error } = await supabase
    .from("users")
    .select("*")
    .eq("email", user.email)
    .single();

  if (error) throw error;
  return profile;
}

// 🔹 Buscar artistas en Spotify
export async function fetchArtistsData(artists) {
  const token = await getAccessToken();
  const artistData = {};

  for (const name of artists) {
    const res = await fetch(
      `https://api.spotify.com/v1/search?q=${encodeURIComponent(
        name
      )}&type=artist&limit=1`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    const data = await res.json();
    if (data.artists?.items?.[0]) artistData[name] = data.artists.items[0];
  }
  return artistData;
}

// 🔹 Buscar canciones para artistas favoritos
export async function fetchTracksByArtists(artists, limit = 3) {
  const token = await getAccessToken();
  const tracksByArtist = {};

  for (const artist of artists.slice(0, limit)) {
    const res = await fetch(
      `https://api.spotify.com/v1/search?q=${encodeURIComponent(
        artist
      )}&type=track&limit=6`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    const data = await res.json();
    tracksByArtist[artist] = data.tracks?.items || [];
  }
  return tracksByArtist;
}

// 🔹 Buscar resultados generales (tracks, artistas, álbumes, playlists)
export async function fetchGlobalSearch(query) {
  const token = await getAccessToken();
  const res = await fetch(
    `https://api.spotify.com/v1/search?q=${encodeURIComponent(
      query
    )}&type=track,artist,album,playlist&limit=8`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  const data = await res.json();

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
