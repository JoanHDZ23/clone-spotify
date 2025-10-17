// src/pages/Search.jsx
import { useSearchParams } from "react-router-dom";
import Carrousel from "../components/Carrousel";
import { useSearchData } from "../hooks/useSearchData";

const Search = ({ setPlaylist, setCurrentTrack, setCurrentDetail }) => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get("q")?.trim() || ""; // Evita null o espacios
  const { results, loading } = useSearchData(query);

  const makeId = (artist, name) =>
    `${artist || "unknown"}-${name || "unknown"}`.replace(/\s+/g, "-");

  if (!query) {
    return (
      <div className="flex-3 max-w-[100%] text-white p-4 w-full text-center">
        <h2 className="text-2xl font-bold mb-2 text-gray-300">
          Busca tus canciones, artistas o álbumes favoritos 🎵
        </h2>
        <p className="text-gray-500 text-sm">
          Usa la barra superior para comenzar a buscar.
        </p>
      </div>
    );
  }

  return (
    <div className="flex-3 max-w-[100%] text-white p-4 w-full">
      <h2 className="text-2xl font-bold mb-6">
        Resultados para:{" "}
        <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-fuchsia-500 to-pink-500">
          {query}
        </span>
      </h2>

      {loading && <p className="text-gray-400">Cargando resultados...</p>}

      {!loading && results && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* 🔹 Mejor coincidencia */}
            {results.bestMatch && (
              <div
                id={makeId(
                  results.bestMatch.type === "artist"
                    ? results.bestMatch.item.name
                    : results.bestMatch.item.artists?.[0]?.name,
                  results.bestMatch.item.name
                )}
                key={results.bestMatch.item.id}
                onClick={() =>
                  setCurrentDetail(
                    results.bestMatch.type === "artist"
                      ? results.bestMatch.item.name
                      : results.bestMatch.item.artists?.[0]?.name
                  )
                }
                className="group relative bg-gray-800 h-[90%] p-6 rounded-lg flex flex-col justify-center gap-6 hover:bg-gray-900 transition cursor-pointer"
              >
                {results.bestMatch.type === "artist" ? (
                  <>
                    <img
                      src={
                        results.bestMatch.item.images?.[0]?.url ||
                        "https://via.placeholder.com/150"
                      }
                      alt={results.bestMatch.item.name}
                      className="w-32 h-32 object-cover rounded-full"
                    />
                    <p className="text-2xl font-bold">
                      {results.bestMatch.item.name}
                    </p>
                    <p className="text-gray-400">Artista</p>
                  </>
                ) : (
                  <>
                    <img
                      src={results.bestMatch.item.album.images?.[0]?.url}
                      alt={results.bestMatch.item.name}
                      className="w-32 h-32 object-cover rounded"
                    />
                    <p className="text-2xl font-bold">
                      {results.bestMatch.item.name}
                    </p>
                    <p className="text-gray-400">
                      {results.bestMatch.item.artists
                        .map((a) => a.name)
                        .join(", ")}
                    </p>
                  </>
                )}

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    const playlist = results.tracks.map((t) => ({
                      artista: t.artists[0]?.name,
                      cancion: t.name,
                      image: t.album.images?.[0]?.url,
                    }));
                    setPlaylist(playlist);
                    setCurrentTrack(playlist[0]);
                  }}
                  className="absolute bottom-3 right-3 w-20 h-20 flex items-center justify-center 
                  bg-gradient-to-r from-purple-500 via-fuchsia-500 to-pink-500 
                  text-white text-xl rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition"
                >
                  ▶
                </button>
              </div>
            )}

            {/* 🔹 Canciones */}
            {results.tracks.length > 0 && (
              <div className="flex-2 flex-col sm:flex-1">
                <h3 className="text-xl font-semibold mb-4">Canciones</h3>
                <div className="flex flex-col gap-2">
                  {results.tracks.slice(0, 4).map((track, i) => (
                    <div
                      id={makeId(track.artists[0]?.name, track.name)}
                      key={track.id}
                      onClick={() => setCurrentDetail(track.artists[0]?.name)}
                      className="group flex flex-row items-center gap-4 bg-gray-800 p-3 rounded-lg hover:bg-gray-900 transition cursor-pointer"
                    >
                      <div className="relative">
                        <img
                          src={track.album.images?.[0]?.url}
                          alt={track.name}
                          className="w-14 h-14 rounded"
                        />
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            const playlist = results.tracks.map((t) => ({
                              artista: t.artists[0]?.name,
                              cancion: t.name,
                              image: t.album.images?.[0]?.url,
                            }));
                            setPlaylist(playlist);
                            setCurrentTrack(playlist[i]);
                          }}
                          className="absolute bottom-1 right-1 w-12 h-12 flex items-center justify-center 
                          bg-gradient-to-r from-purple-500 via-fuchsia-500 to-pink-500 
                          text-white text-xl rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition"
                        >
                          ▶
                        </button>
                      </div>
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
          </div>

          {/* 🔹 Artistas */}
          {results.artists.length > 0 && (
            <div className="mb-10">
              <h3 className="text-xl font-semibold mb-4">Artistas</h3>
              <Carrousel>
                <div className="flex flex-row gap-6">
                  {results.artists.slice(1).map((artist, i) => (
                    <div
                      key={artist.id}
                      onClick={() => setCurrentDetail(artist.name)}
                      className="group w-[250px] p-4 rounded-lg hover:text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-fuchsia-500 to-pink-500 transition cursor-pointer text-center"
                    >
                      <div className="relative">
                        <img
                          src={
                            artist.images?.[0]?.url || "./img/icon-musica.png"
                          }
                          alt={artist.name}
                          className="w-50 h-50 object-cover rounded-full mx-auto mb-3"
                        />
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            const playlist = results.tracks.map((t) => ({
                              artista: t.artists[0]?.name,
                              cancion: t.name,
                              image: t.album.images?.[0]?.url,
                            }));
                            setPlaylist(playlist);
                            setCurrentTrack(playlist[i] || playlist[0]);
                          }}
                          className="absolute bottom-[-12px] right-[-12px] w-18 h-18 flex items-center justify-center 
                          bg-gradient-to-r from-purple-500 via-fuchsia-500 to-pink-500 
                          text-white text-xl rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition"
                        >
                          ▶
                        </button>
                      </div>
                      <p className="font-semibold">{artist.name}</p>
                      <p className="text-gray-400">Artista</p>
                    </div>
                  ))}
                </div>
              </Carrousel>
            </div>
          )}

          {/* 🔹 Álbumes */}
          {results.albums.length > 0 && (
            <div className="mb-10">
              <h3 className="text-xl font-semibold mb-4">Álbumes</h3>
              <Carrousel>
                <div className="flex flex-row py-3 gap-6">
                  {results.albums.slice(0, 6).map((album, i) => (
                    <div
                      key={album.id}
                      onClick={() => setCurrentDetail(album.artists[0]?.name)}
                      className="group min-w-[200px] max-w-[200px] flex flex-col items-center justify-center bg-gray-800 p-4 rounded-lg hover:bg-gray-700 transition cursor-pointer"
                    >
                      <div className="relative">
                        <img
                          src={
                            album.images?.[0]?.url || "./img/icon-musica.png"
                          }
                          alt={album.name}
                          className="w-50 h-50 object-cover rounded-2xl mx-auto mb-3"
                        />
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            const playlist = results.tracks.map((t) => ({
                              artista: t.artists[0]?.name,
                              cancion: t.name,
                              image: t.album.images?.[0]?.url,
                            }));
                            setPlaylist(playlist);
                            setCurrentTrack(playlist[i] || playlist[0]);
                          }}
                          className="absolute bottom-[-15px] right-[-15px] w-16 h-16 flex items-center justify-center 
                          bg-gradient-to-r from-purple-500 via-fuchsia-500 to-pink-500 
                          text-white text-xl rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition"
                        >
                          ▶
                        </button>
                      </div>
                      <p className="font-semibold">{album.name}</p>
                      <p className="text-sm text-gray-400">
                        {album.artists?.[0]?.name}
                      </p>
                    </div>
                  ))}
                </div>
              </Carrousel>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Search;
