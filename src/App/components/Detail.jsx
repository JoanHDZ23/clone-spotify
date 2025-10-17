// src/components/Detail.jsx
import { Heart } from "lucide-react";
import { useDetailData } from "../hooks/useDetailData";

export default function Detail({
  artistName,
  onClose,
  setCurrentTrack,
  setPlaylist,
  onFavoritesUpdate,
}) {
  const {
    loading,
    artist,
    songs,
    isFavorite,
    isUserPlaylist,
    handleToggleFavorite,
  } = useDetailData(artistName, onFavoritesUpdate);

  if (!artistName) return null;

  const buildPlaylist = () => {
    if (isUserPlaylist) {
      return songs.map((s) => ({
        artista: s.artista,
        cancion: s.name,
        album: s.album,
        cover: s.cover_url,
      }));
    } else {
      return songs.map((track) => ({
        artista: artist?.name,
        cancion: track.name,
        album: track.album?.name,
        cover: track.album?.images?.[0]?.url,
      }));
    }
  };

  return (
    <div className="w-[320px] h-[100%] bg-gradient-to-b from-[#1e002e] via-[#45008a] to-[#b400ff] rounded-lg overflow-hidden flex flex-col relative shadow-lg border border-[#b400ff]/30">
      <button
        onClick={onClose}
        className="absolute z-10 top-2 right-2 text-gray-300 hover:text-white text-lg font-bold"
      >
        ✕
      </button>

      {loading ? (
        <p className="text-gray-300 p-4">Cargando {artistName}...</p>
      ) : (
        <>
          <div className="relative">
            {artist?.images?.[0]?.url && (
              <img
                src={artist.images[0].url}
                alt={artist.name}
                className="w-full h-40 object-cover"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#120018]/90 via-black/40 to-transparent"></div>

            <div className="absolute top-2 left-2 flex items-center gap-2 text-white font-semibold drop-shadow-lg">
              {artist?.name}
              {!isUserPlaylist && (
                <button
                  onClick={handleToggleFavorite}
                  className={`p-1 rounded-full transition ${
                    isFavorite
                      ? "text-[#b400ff] scale-110"
                      : "text-white hover:text-[#e100ff]"
                  }`}
                >
                  <Heart fill={isFavorite ? "#b400ff" : "none"} />
                </button>
              )}
            </div>
          </div>

          {songs.length > 0 && (
            <div className="p-4 flex flex-col">
              <h2 className="text-lg font-bold text-white">
                {isUserPlaylist ? "Playlist Songs" : songs[0].name}
              </h2>
              <p className="text-sm text-gray-300">
                {isUserPlaylist ? artistName : artist?.name}
              </p>
              <button
                onClick={() => {
                  const playlist = buildPlaylist();
                  setPlaylist(playlist);
                  setCurrentTrack(playlist[0]);
                }}
                className="mt-2 px-4 py-2 bg-gradient-to-r from-[#7f00ff] to-[#e100ff] text-white rounded-full hover:opacity-90 transition"
              >
                ▶ Reproducir todo
              </button>
            </div>
          )}

          <div className="h-[78%] px-4 pb-4 overflow-y-auto flex flex-col gap-3">
            {songs.map((song, i) => (
              <div
                key={song.id || i}
                className="flex items-center gap-3 hover:bg-[#2b0058]/70 p-2 rounded-md transition"
              >
                <img
                  src={
                    isUserPlaylist
                      ? song.cover_url || "./img/icon-musica.png"
                      : song.album?.images?.[0]?.url || "./img/icon-musica.png"
                  }
                  alt={song.name}
                  className="w-14 h-14 object-cover rounded"
                />
                <div className="flex-1">
                  <p className="text-sm text-white">{song.name}</p>
                  <p className="text-xs text-gray-300">{song.artista}</p>
                </div>
                <button
                  onClick={() => {
                    const playlist = buildPlaylist();
                    setPlaylist(playlist);
                    setCurrentTrack(playlist[i]);
                  }}
                  className="w-10 h-10 flex items-center justify-center text-white text-sm rounded-full bg-gradient-to-r from-[#7f00ff] to-[#e100ff] hover:opacity-90 transition"
                >
                  ▶
                </button>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
