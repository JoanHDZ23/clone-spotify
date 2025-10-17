import { supabase } from "../../lib/supabaseClient";
import { getAccessToken } from "../../spotify";

/** 🔹 Obtener playlists del usuario desde la DB */
export const fetchPlaylistsFromDB = async (userEmail) => {
  try {
    const { data, error } = await supabase
      .from("playlists")
      .select("*")
      .eq("user_email", userEmail)
      .order("id", { ascending: false });

    if (error) throw error;
    return data || [];
  } catch (err) {
    console.error("❌ Error al obtener playlists:", err);
    return [];
  }
};

/** 🔹 Crear nueva playlist */
export const createPlaylist = async (userEmail, name) => {
  try {
    const { error } = await supabase
      .from("playlists")
      .insert([{ name, user_email: userEmail }]);

    if (error) throw error;
    return true;
  } catch (err) {
    console.error("❌ Error al crear playlist:", err);
    return false;
  }
};

/** 🔹 Obtener artistas favoritos del usuario */
export const getFavoriteArtists = async (email) => {
  try {
    const { data, error } = await supabase
      .from("users")
      .select("favorite_artists")
      .eq("email", email)
      .single();

    if (error) throw error;
    return data?.favorite_artists || [];
  } catch (err) {
    console.error("❌ Error al obtener artistas favoritos:", err);
    return [];
  }
};

/** 🔹 Buscar datos de artistas, álbumes y playlists en Spotify */
export const fetchArtistData = async (artists) => {
  try {
    if (!artists?.length)
      return { artistResults: [], albumsResults: [], playlistResults: [] };

    const token = await getAccessToken();

    const artistResults = [];
    const albumsResults = [];
    const playlistResults = [];

    for (const name of artists) {
      try {
        // 🎤 1️⃣ Buscar artista por nombre
        const res = await fetch(
          `https://api.spotify.com/v1/search?q=${encodeURIComponent(
            name
          )}&type=artist&limit=1`,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        const data = await res.json();
        const artist = data.artists?.items?.[0];

        if (!artist) {
          console.warn(`⚠️ No se encontró artista para: ${name}`);
          continue;
        }

        artistResults.push({
          id: artist.id,
          name: artist.name,
          image: artist.images?.[0]?.url || null,
          genres: artist.genres,
        });

        // 💿 2️⃣ Buscar álbumes del artista (solo si existe ID válido)
        if (artist.id) {
          const albumRes = await fetch(
            `https://api.spotify.com/v1/artists/${artist.id}/albums?include_groups=album,single&limit=5`,
            { headers: { Authorization: `Bearer ${token}` } }
          );

          const albumData = await albumRes.json();

          if (albumData.items?.length) {
            albumsResults.push(
              ...albumData.items
                .filter((album) => album && album.id) // ✅ Evita nulls
                .map((album) => ({
                  id: album.id,
                  name: album.name,
                  image: album.images?.[0]?.url || null,
                  artistName: artist.name,
                }))
            );
          }
        }

        // 🎧 3️⃣ Buscar playlists relacionadas con el artista
        const playlistRes = await fetch(
          `https://api.spotify.com/v1/search?q=${encodeURIComponent(
            artist.name
          )}&type=playlist&limit=5`,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        const playlistData = await playlistRes.json();

        if (playlistData.playlists?.items?.length) {
          playlistResults.push(
            ...playlistData.playlists.items
              .filter((pl) => pl && pl.id) // ✅ Evita nulls
              .map((pl) => ({
                id: pl.id,
                name: pl.name,
                image: pl.images?.[0]?.url || null,
                owner: pl.owner?.display_name,
                artistRelatedTo: artist.name,
              }))
          );
        }
      } catch (err) {
        console.warn(`⚠️ Error procesando artista ${name}:`, err);
      }
    }

    console.log("🎨 Artistas Spotify:", artistResults);
    console.log("💿 Álbumes Spotify:", albumsResults);
    console.log("🎧 Playlists Spotify:", playlistResults);

    return { artistResults, albumsResults, playlistResults };
  } catch (err) {
    console.error("❌ Error al buscar datos de artistas:", err);
    return { artistResults: [], albumsResults: [], playlistResults: [] };
  }
};
