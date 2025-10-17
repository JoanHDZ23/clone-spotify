// src/pages/Home.jsx
import Carrousel from "../components/Carrousel";
import { useHomeData } from "../hooks/useHomeData";
import { getAccessToken } from "../../spotify";

const makeId = (artist, track) => `${artist}-${track}`.replace(/\s+/g, "-");

export default function Home({
  setPlaylist,
  setCurrentTrack,
  setCurrentDetail,
}) {
  const { results, favoriteArtistTracks, favoritePlaylists, loading } =
    useHomeData();

  return (
    <div className="flex-3 max-w-[100%] text-white p-2 w-full h-full">
      {loading && <p>Cargando resultados...</p>}

      {/* 🔥 Tus artistas favoritos */}
      {results.artists.length > 0 && (
        <div className="mb-10">
          <h3 className="text-xl font-semibold mb-4">Tus artistas favoritos</h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {results.artists.slice(0, 8).map((artist) => (
              <div
                key={artist.id}
                className="group relative flex items-center gap-3 bg-gray-800 hover:bg-gray-700 transition p-3 rounded-lg cursor-pointer"
                onClick={() => setCurrentDetail(artist.name)}
              >
                <img
                  src={artist.images?.[0]?.url || "./img/icon-musica.png"}
                  alt={artist.name}
                  className="w-14 h-14 object-cover rounded"
                />
                <p className="font-semibold text-white truncate transition-all duration-300 hover:text-[#a855f7] hover:scale-105">
                  {artist.name}
                </p>

                {/* ▶ Play */}
                <button
                  onClick={async (e) => {
                    e.stopPropagation();
                    const token = await getAccessToken();
                    const res = await fetch(
                      `https://api.spotify.com/v1/artists/${artist.id}/top-tracks?market=US`,
                      { headers: { Authorization: `Bearer ${token}` } }
                    );
                    const data = await res.json();
                    const tracks = data.tracks || [];
                    if (tracks.length > 0) {
                      const playlist = tracks.map((t) => ({
                        artista: artist.name,
                        cancion: t.name,
                      }));
                      setPlaylist(playlist);
                      setCurrentTrack(playlist[0]);
                    }
                  }}
                  className="absolute right-3 w-10 h-10 flex items-center justify-center bg-gradient-to-r from-[#7e22ce] to-[#a855f7] text-white text-lg rounded-full shadow-lg 
            opacity-0 group-hover:opacity-100 transition"
                >
                  ▶
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 🔥 Sección "Para fans de {artist}" */}
      {Object.keys(favoriteArtistTracks).map((artist) => (
        <div key={artist} className="mb-10">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-semibold">Para fans de {artist}</h3>
            <button className="text-sm text-[#a855f7] hover:underline">
              Mostrar todo
            </button>
          </div>

          <div className="flex overflow-x-auto gap-4 scrollbar-hide">
            {favoriteArtistTracks[artist].map((track, i, arr) => (
              <div
                key={track.id}
                onClick={() => setCurrentDetail(artist)}
                className="group relative min-w-[180px] max-w-[180px] bg-gray-800 rounded-lg p-3 flex-shrink-0 hover:bg-gray-700 transition cursor-pointer"
              >
                <img
                  src={track.album.images?.[0]?.url}
                  alt={track.name}
                  className="w-full h-[180px] object-cover rounded-md"
                />
                {/* ▶ Play */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    const playlist = arr.map((t) => ({
                      artista: artist,
                      cancion: t.name,
                    }));
                    setPlaylist(playlist);
                    setCurrentTrack(playlist[i]);
                  }}
                  className="absolute right-1 bottom-15 w-12 h-12 flex items-center justify-center bg-gradient-to-r from-[#7e22ce] to-[#a855f7] text-white text-lg rounded-full shadow-lg 
            opacity-0 group-hover:opacity-100 transition"
                >
                  ▶
                </button>

                <div className="mt-2">
                  <p className="font-semibold text-white truncate">
                    {track.name}
                  </p>
                  <p className="text-sm text-gray-400 truncate">
                    {track.artists.map((a) => a.name).join(", ")}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}

      {/* Canciones */}
      {results.tracks.length > 0 && (
        <div className="flex-2 flex-col sm:flex-1">
          <h3 className="text-xl font-semibold mb-4">Canciones</h3>
          <div className="flex flex-col gap-2">
            {results.tracks.slice(0, 4).map((track, i, arr) => (
              <div
                id={makeId(track.artists[0]?.name, track.name)}
                key={track.id}
                onClick={() => setCurrentDetail(track.artists[0]?.name)}
                className="group relative flex-1 flex flex-row items-center gap-4 bg-gray-800 p-3 rounded-lg hover:bg-gray-900 transition"
              >
                <img
                  src={track.album.images?.[0]?.url}
                  alt={track.name}
                  className="w-14 h-14 rounded"
                />
                {/* ▶ Play */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    const playlist = arr.map((t) => ({
                      artista: t.artists[0]?.name,
                      cancion: t.name,
                    }));
                    setPlaylist(playlist);
                    setCurrentTrack(playlist[i]);
                  }}
                  className="absolute left-4 w-12 h-12 flex items-center justify-center text-white text-xl rounded-full shadow-lg 
                  opacity-0 group-hover:opacity-100 transition bg-gradient-to-r from-[#7e22ce] to-[#a855f7]"
                >
                  ▶
                </button>
                <div className="truncate">
                  <p className="font-semibold truncate">{track.name}</p>
                  <p className="text-sm text-gray-400 truncate">
                    {track.artists.map((a) => a.name).join(", ")}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Artistas (Carrousel) */}
      {results.artists.length > 0 && (
        <div className="mb-10">
          <h3 className="text-xl font-semibold mb-4">Artistas</h3>
          <Carrousel>
            <div className="flex flex-row gap-6">
              {results.artists.map((artist) => (
                <div
                  key={artist.id}
                  onClick={() => setCurrentDetail(artist.name)}
                  className="group relative w-[250px] p-4 rounded-lg hover:text-[#a855f7] transition cursor-pointer text-center"
                >
                  <img
                    src={artist.images?.[0]?.url || "./img/icon-musica.png"}
                    alt={artist.name}
                    className="w-50 h-50 object-cover rounded-full mx-auto mb-3"
                  />
                  <p className="font-semibold hover:underline cursor-pointer">
                    {artist.name}
                  </p>
                  <p className="text-gray-400">Artista</p>
                  {/* ▶ Play */}
                  <button
                    onClick={async (e) => {
                      e.stopPropagation();
                      const token = await getAccessToken();
                      const res = await fetch(
                        `https://api.spotify.com/v1/artists/${artist.id}/top-tracks?market=US`,
                        { headers: { Authorization: `Bearer ${token}` } }
                      );
                      const data = await res.json();
                      const tracks = data.tracks || [];
                      if (tracks.length > 0) {
                        const playlist = tracks.map((t) => ({
                          artista: artist.name,
                          cancion: t.name,
                        }));
                        setPlaylist(playlist);
                        setCurrentTrack(playlist[0]);
                      }
                    }}
                    className="absolute bottom-20 right-5 w-18 h-18 flex items-center justify-center bg-gradient-to-r from-[#7e22ce] to-[#a855f7] text-white text-lg rounded-full shadow-lg 
                    opacity-0 group-hover:opacity-100 transition"
                  >
                    ▶
                  </button>
                </div>
              ))}
            </div>
          </Carrousel>
        </div>
      )}

      {/* Álbumes */}
      {results.albums.length > 0 && (
        <div className="mb-10">
          <h3 className="text-xl font-semibold mb-4">Álbumes</h3>
          <Carrousel>
            <div className="flex flex-row py-3 gap-6">
              {results.albums.slice(0, 6).map((album) => (
                <div
                  key={album.id}
                  onClick={() => setCurrentDetail(album.artists[0]?.name)}
                  className="group relative min-w-[200px] max-w-[200px] flex flex-col items-center justify-center bg-gray-800 p-4 rounded-lg hover:bg-gray-700 transition cursor-pointer"
                >
                  <img
                    src={album.images?.[0]?.url || "./img/icon-musica.png"}
                    alt={album.name}
                    className="w-50 h-50 object-cover rounded-2xl mx-auto mb-3"
                  />
                  {/* ▶ Play */}
                  <button
                    onClick={async (e) => {
                      e.stopPropagation();
                      const token = await getAccessToken();
                      const res = await fetch(
                        `https://api.spotify.com/v1/albums/${album.id}/tracks`,
                        { headers: { Authorization: `Bearer ${token}` } }
                      );
                      const data = await res.json();
                      const tracks = data.items || [];
                      if (tracks.length > 0) {
                        const playlist = tracks.map((t) => ({
                          artista: album.artists[0]?.name,
                          cancion: t.name,
                        }));
                        setPlaylist(playlist);
                        setCurrentTrack(playlist[0]);
                      }
                    }}
                    className="absolute bottom-15 right-0 w-16 h-16 flex items-center justify-center bg-gradient-to-r from-[#7e22ce] to-[#a855f7] text-white text-xl rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition"
                  >
                    ▶
                  </button>
                  <p className="max-w-[96%] font-semibold truncate transition-all duration-300 hover:text-[#a855f7] hover:scale-105">
                    {album.name}
                  </p>
                  <p className="text-sm text-gray-400">
                    {album.artists?.[0]?.name}
                  </p>
                </div>
              ))}
            </div>
          </Carrousel>
        </div>
      )}

      {/* 🔥 Playlists de tus artistas favoritos */}
      {favoritePlaylists.length > 0 && (
        <div className="mb-10">
          <h3 className="text-xl font-semibold mb-4">
            Playlists de tus artistas favoritos
          </h3>

          <Carrousel>
            <div className="flex flex-row gap-6">
              {favoritePlaylists.map((group, i) => {
                const firstArtist = group[0];
                return (
                  <div
                    key={i}
                    onClick={() => {
                      if (firstArtist?.name) setCurrentDetail(firstArtist.name);
                    }}
                    className="group relative min-w-[220px] max-w-[220px] bg-gray-800 p-4 rounded-xl flex flex-col items-center hover:bg-gray-700 transition cursor-pointer"
                  >
                    <div className="relative">
                      <img
                        src={
                          firstArtist?.images?.[0]?.url ||
                          "./img/icon-musica.png"
                        }
                        alt={firstArtist?.name || "Artista"}
                        className="w-48 h-48 object-cover rounded-xl"
                      />
                      <button
                        onClick={async (e) => {
                          e.stopPropagation();
                          try {
                            const token = await getAccessToken();
                            const tracks = [];

                            for (const artist of group) {
                              const res = await fetch(
                                `https://api.spotify.com/v1/artists/${artist.id}/top-tracks?market=US`,
                                {
                                  headers: { Authorization: `Bearer ${token}` },
                                }
                              );
                              const data = await res.json();
                              if (data.tracks?.length) {
                                tracks.push(
                                  ...data.tracks.map((t) => ({
                                    artista: artist.name,
                                    cancion: t.name,
                                  }))
                                );
                              }
                            }

                            if (tracks.length > 0) {
                              setPlaylist(tracks);
                              setCurrentTrack(tracks[0]);
                            }
                          } catch (err) {
                            console.error("❌ Error cargando playlist:", err);
                          }
                        }}
                        className="absolute bottom-0 right-0 w-14 h-14 flex items-center justify-center bg-gradient-to-r from-[#7e22ce] to-[#a855f7] text-white text-lg rounded-full shadow-lg 
                  opacity-0 group-hover:opacity-100 transition"
                      >
                        ▶
                      </button>
                    </div>

                    <div className="mt-3 text-center w-full">
                      <p className="font-semibold text-white mb-1 text-sm truncate">
                        Playlist {i + 1}
                      </p>
                      <p
                        className="text-xs text-gray-400 leading-tight overflow-hidden text-ellipsis line-clamp-2 h-8 px-1"
                        style={{
                          display: "-webkit-box",
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: "vertical",
                          overflow: "hidden",
                        }}
                      >
                        {group.map((a) => a?.name).join(", ")}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </Carrousel>
        </div>
      )}
    </div>
  );
}
