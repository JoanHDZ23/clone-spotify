// src/services/detailService.js
import { getAccessToken } from "../../spotify";
import { supabase } from "../../lib/supabaseClient";

// 🔹 Obtener usuario actual
export async function getCurrentUser() {
  const { data } = await supabase.auth.getUser();
  return data?.user || null;
}

// 🔹 Verificar si un artista es favorito
export async function checkIfFavorite(email, artistName) {
  if (!email || !artistName) return false;
  const { data, error } = await supabase
    .from("users")
    .select("favorite_artists")
    .eq("email", email)
    .single();

  if (error) {
    console.error("❌ Error buscando favoritos:", error);
    return false;
  }

  const favorites = data?.favorite_artists || [];
  return favorites.includes(artistName);
}

// 🔹 Actualizar lista de favoritos
export async function toggleFavoriteArtist(
  email,
  artistName,
  isCurrentlyFavorite
) {
  const { data, error } = await supabase
    .from("users")
    .select("favorite_artists")
    .eq("email", email)
    .single();

  if (error) {
    console.error("❌ Error obteniendo favoritos:", error);
    return [];
  }

  let updatedFavorites = data?.favorite_artists || [];

  if (isCurrentlyFavorite) {
    updatedFavorites = updatedFavorites.filter((a) => a !== artistName);
  } else {
    if (!updatedFavorites.includes(artistName)) {
      updatedFavorites.push(artistName);
    }
  }

  const { error: updateError } = await supabase
    .from("users")
    .update({ favorite_artists: updatedFavorites })
    .eq("email", email);

  if (updateError) {
    console.error("❌ Error actualizando favoritos:", updateError);
    return [];
  }

  return updatedFavorites;
}

// 🔹 Verificar si es una playlist del usuario
export async function checkIfUserPlaylist(email, artistName) {
  const { data, error } = await supabase
    .from("playlists")
    .select("*")
    .eq("user_email", email)
    .eq("name", artistName)
    .single();

  if (error && error.code !== "PGRST116") {
    console.error("❌ Error verificando playlist:", error);
  }

  return !!data;
}

// 🔹 Cargar canciones de una playlist desde Supabase + Spotify
export async function fetchPlaylistSongs(email, playlistName) {
  const { data: playlistSongs, error } = await supabase
    .from("songs")
    .select("song, artist")
    .eq("playlist_name", playlistName)
    .eq("user_email", email);

  if (error) throw error;

  const token = await getAccessToken();
  const spotifyTracks = [];

  for (const s of playlistSongs) {
    try {
      const query = encodeURIComponent(`${s.song} ${s.artist}`);
      const res = await fetch(
        `https://api.spotify.com/v1/search?q=${query}&type=track&limit=1`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const data = await res.json();
      const track = data.tracks?.items?.[0];
      if (track) {
        spotifyTracks.push({
          id: track.id,
          name: track.name,
          artista: track.artists?.[0]?.name,
          album: track.album?.name,
          cover_url: track.album?.images?.[0]?.url,
          preview_url: track.preview_url,
        });
      }
    } catch (e) {
      console.error(`❌ Error buscando ${s.song} - ${s.artist}:`, e);
    }
  }

  return spotifyTracks;
}

// 🔹 Cargar información de artista desde Spotify
export async function fetchArtistAndTopTracks(artistName) {
  const token = await getAccessToken();

  const resArtist = await fetch(
    `https://api.spotify.com/v1/search?q=${encodeURIComponent(
      artistName
    )}&type=artist&limit=1`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  const dataArtist = await resArtist.json();
  const foundArtist = dataArtist.artists?.items?.[0];
  if (!foundArtist) return { artist: null, songs: [] };

  const resTracks = await fetch(
    `https://api.spotify.com/v1/artists/${foundArtist.id}/top-tracks?market=US`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  const dataTracks = await resTracks.json();

  return {
    artist: foundArtist,
    songs: dataTracks.tracks?.slice(0, 10) || [],
  };
}
