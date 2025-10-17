import axios from "axios";

const clientId = import.meta.env.VITE_SPOTIFY_CLIENT_ID;
const clientSecret = import.meta.env.VITE_SPOTIFY_CLIENT_SECRET;

let token = null;
let tokenExpiration = null; // tiempo en milisegundos cuando expira

// 🔑 Obtener token de acceso
async function fetchAccessToken() {
  const response = await axios.post(
    "https://accounts.spotify.com/api/token",
    "grant_type=client_credentials",
    {
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Authorization: "Basic " + btoa(clientId + ":" + clientSecret),
      },
    }
  );

  token = response.data.access_token;
  tokenExpiration = Date.now() + response.data.expires_in * 1000;
  return token;
}

export async function getAccessToken() {
  if (!token || Date.now() >= tokenExpiration) {
    return await fetchAccessToken();
  }
  return token;
}

// 🎵 Buscar canciones por texto
export async function searchTracks(query) {
  const token = await getAccessToken();
  const response = await axios.get(
    `https://api.spotify.com/v1/search?q=${query}&type=track&limit=10`,
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  return response.data.tracks.items;
}

// 🔍 Buscar artistas por nombre
export async function searchArtists(query, limit = 15) {
  if (!query || query.trim() === "") return [];

  const token = await getAccessToken();
  const response = await axios.get(
    `https://api.spotify.com/v1/search?q=${encodeURIComponent(
      query
    )}&type=artist&limit=${limit}`,
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );

  return response.data.artists.items;
}

// 🎤 Obtener artistas por género
export async function getArtistsByGenre(genre, limit = 10) {
  const token = await getAccessToken();
  const response = await axios.get(
    `https://api.spotify.com/v1/search?q=genre:"${genre}"&type=artist&limit=${limit}`,
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  return response.data.artists.items; // devuelve artistas
}

// ⭐ Obtener top tracks de un artista
export async function getArtistTopTracks(artistId, country = "US") {
  const token = await getAccessToken();
  const response = await axios.get(
    `https://api.spotify.com/v1/artists/${artistId}/top-tracks?market=${country}`,
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  return response.data.tracks; // canciones populares del artista
}

// 🎨 Obtener un artista representativo de un género (para mostrar imagen en géneros)
export async function getGenreRepresentativeArtist(genre) {
  const token = await getAccessToken();
  const response = await axios.get(
    `https://api.spotify.com/v1/search?q=genre:"${genre}"&type=artist&limit=1`,
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );

  const artist = response.data.artists.items?.[0];
  return artist
    ? artist.images?.[0]?.url || "/img/icon-musica.png"
    : "/img/icon-musica.png";
}
