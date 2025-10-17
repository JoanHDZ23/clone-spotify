// src/components/Reproductor.jsx
import { useState, useEffect, useRef } from "react";
import {
  Play,
  Pause,
  Volume2,
  SkipBack,
  SkipForward,
  Repeat,
  PlusCircle,
} from "lucide-react";
import { supabase } from "../../lib/supabaseClient";

const Reproductor = ({ playlist, currentTrack }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [audioUrl, setAudioUrl] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolume] = useState(1);
  const [repeat, setRepeat] = useState(false);
  const [userPlaylists, setUserPlaylists] = useState([]);
  const [showPlaylistModal, setShowPlaylistModal] = useState(false);
  const [noAudioMessage, setNoAudioMessage] = useState("");
  const [songsInPlaylists, setSongsInPlaylists] = useState([]);

  const audioRef = useRef(null);
  const currentSong = playlist?.[currentIndex];

  const fetchPlaylistsFromDB = async (email) => {
    const { data, error } = await supabase
      .from("playlists")
      .select("*")
      .eq("user_email", email)
      .order("created_at", { ascending: false });
    if (!error) setUserPlaylists(data || []);
  };

  const fetchSongsFromDB = async (email) => {
    const { data, error } = await supabase
      .from("songs")
      .select("*")
      .eq("user_email", email);
    if (!error) setSongsInPlaylists(data || []);
  };

  useEffect(() => {
    const loadUserPlaylists = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user?.email) {
        await fetchPlaylistsFromDB(user.email);
        await fetchSongsFromDB(user.email);
      }
    };
    loadUserPlaylists();
  }, []);

  useEffect(() => {
    if (currentTrack && playlist?.length > 0) {
      const index = playlist.findIndex(
        (t) =>
          (t.artista || t.artist) ===
            (currentTrack.artista || currentTrack.artist) &&
          (t.cancion || t.song) === (currentTrack.cancion || currentTrack.song)
      );
      if (index !== -1) setCurrentIndex(index);
    }
  }, [currentTrack, playlist]);

  const fetchAudioUrl = async (query) => {
    try {
      const res = await fetch(
        `https://discoveryprovider.audius.co/v1/tracks/search?query=${encodeURIComponent(
          query
        )}&app_name=my_app&limit=1`
      );
      const data = await res.json();

      if (data?.data?.length > 0 && data.data[0].stream?.url) {
        setAudioUrl(data.data[0].stream.url);
        setNoAudioMessage("");
      } else {
        setAudioUrl(null);
        setIsPlaying(false);
        if (audioRef.current) audioRef.current.pause();
        setNoAudioMessage(`No se encontró audio para: ${query}`);
      }
    } catch (err) {
      console.error("❌ Error buscando audio en Audius:", err);
      setAudioUrl(null);
      setIsPlaying(false);
      if (audioRef.current) audioRef.current.pause();
      setNoAudioMessage(`Error buscando audio para: ${query}`);
    }
  };

  useEffect(() => {
    if (currentSong)
      fetchAudioUrl(
        `${currentSong.artista || currentSong.artist} ${
          currentSong.cancion || currentSong.song
        }`
      );
    else setAudioUrl(null);
  }, [currentSong]);

  useEffect(() => {
    if (noAudioMessage) {
      const timer = setTimeout(() => setNoAudioMessage(""), 3000);
      return () => clearTimeout(timer);
    }
  }, [noAudioMessage]);

  useEffect(() => {
    if (!audioRef.current) return;
    const audio = audioRef.current;
    const updateProgress = () => {
      setCurrentTime(audio.currentTime);
      setDuration(audio.duration || 0);
      setProgress((audio.currentTime / audio.duration) * 100 || 0);
    };
    audio.addEventListener("timeupdate", updateProgress);
    return () => audio.removeEventListener("timeupdate", updateProgress);
  }, [audioUrl]);

  const togglePlay = () => {
    if (!audioRef.current || !audioUrl) {
      setIsPlaying(false);
      if (audioRef.current) audioRef.current.pause();
      setNoAudioMessage("No hay audio disponible para esta canción.");
      return;
    }
    isPlaying ? audioRef.current.pause() : audioRef.current.play();
  };

  const handleSeek = (e) => {
    if (!audioRef.current || !audioUrl) return;
    const newTime = (e.target.value / 100) * duration;
    audioRef.current.currentTime = newTime;
    setProgress(e.target.value);
  };

  const handleVolume = (e) => {
    const vol = parseFloat(e.target.value);
    setVolume(vol);
    if (audioRef.current) audioRef.current.volume = vol;
  };

  const handleNext = () => {
    if (!playlist || playlist.length === 0) return;
    setCurrentIndex((prev) => (prev < playlist.length - 1 ? prev + 1 : 0));
  };

  const handlePrevious = () => {
    if (!playlist || playlist.length === 0) return;
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : playlist.length - 1));
  };

  const toggleRepeat = () => setRepeat(!repeat);

  const handleEnded = () => {
    if (repeat && audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play();
    } else {
      handleNext();
    }
  };

  const formatTime = (secs) => {
    if (isNaN(secs)) return "0:00";
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60)
      .toString()
      .padStart(2, "0");
    return `${m}:${s}`;
  };

  const addToPlaylist = async (playlistName) => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      alert("Debes iniciar sesión para gestionar canciones.");
      return;
    }

    const songName = currentSong.song || currentSong.cancion;
    const artistName = currentSong.artist || currentSong.artista;

    const { data: existing } = await supabase
      .from("songs")
      .select("*")
      .eq("playlist_name", playlistName)
      .eq("song", songName)
      .eq("artist", artistName)
      .eq("user_email", user.email);

    if (existing && existing.length > 0) {
      await supabase
        .from("songs")
        .delete()
        .eq("playlist_name", playlistName)
        .eq("song", songName)
        .eq("artist", artistName)
        .eq("user_email", user.email);
      alert(`❎ Canción eliminada de "${playlistName}".`);
    } else {
      await supabase.from("songs").insert({
        song: songName,
        artist: artistName,
        playlist_name: playlistName,
        user_email: user.email,
      });
      alert(`✅ Canción agregada a "${playlistName}".`);
    }

    await fetchSongsFromDB(user.email);
  };

  const createPlaylist = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const name = prompt("🎵 Ingresa el nombre de la nueva playlist:");
    if (!name || name.trim() === "") return;

    const { error } = await supabase.from("playlists").insert({
      name: name.trim(),
      user_email: user.email,
    });

    if (!error) {
      await fetchPlaylistsFromDB(user.email);
      alert(`✅ Playlist "${name}" creada con éxito.`);
    }
  };

  const isSongInPlaylist = (plName) => {
    if (!currentSong) return false;
    return songsInPlaylists.some(
      (s) =>
        s.playlist_name === plName &&
        (s.song === currentSong.song || s.song === currentSong.cancion) &&
        (s.artist === currentSong.artist || s.artist === currentSong.artista)
    );
  };

  return (
    <div className="relative fixed bottom-0 left-0 w-full bg-gray-900 text-white border-t border-gray-800 flex flex-col md:flex-row items-center justify-between px-4 py-2">
      {noAudioMessage && (
        <div className="absolute top-[-60px] left-1/2 -translate-x-1/2 bg-fuchsia-600 text-white px-4 py-2 rounded-md shadow-lg animate-fadeIn z-50 transition-opacity duration-500">
          {noAudioMessage}
        </div>
      )}

      {/* Info canción */}
      <div className="flex items-center gap-3 w-full md:w-1/3">
        <img
          src={currentSong?.image || "/img/icon-musica.png"}
          alt={currentSong?.cancion || currentSong?.song || "Sin canción"}
          className="w-12 h-12 md:w-14 md:h-14 rounded-md"
        />
        <div className="truncate">
          <h2 className="text-sm font-bold truncate">
            {currentSong?.cancion || currentSong?.song || "---"}
          </h2>
          <p className="text-xs text-gray-400 truncate">
            {currentSong?.artista || currentSong?.artist || "---"}
          </p>
        </div>
      </div>

      {/* Controles */}
      <div className="flex flex-col items-center w-full md:w-1/3 mt-2 md:mt-0">
        <div className="flex items-center gap-5">
          <button
            onClick={() => setShowPlaylistModal(true)}
            className="hover:text-fuchsia-400"
            title="Agregar a playlist"
          >
            <PlusCircle size={22} />
          </button>
          <button onClick={handlePrevious} className="hover:text-fuchsia-400">
            <SkipBack size={22} />
          </button>
          <button
            onClick={togglePlay}
            className="w-12 h-12 flex items-center justify-center bg-gradient-to-r from-purple-500 to-fuchsia-500 rounded-full shadow-lg hover:scale-105 transition"
            disabled={!audioUrl}
          >
            {isPlaying ? <Pause size={24} /> : <Play size={24} />}
          </button>
          <button onClick={handleNext} className="hover:text-fuchsia-400">
            <SkipForward size={22} />
          </button>
          <button
            onClick={toggleRepeat}
            className={`hover:text-fuchsia-400 ${
              repeat ? "text-fuchsia-500" : ""
            }`}
          >
            <Repeat size={20} />
          </button>
        </div>

        {/* Barra de progreso */}
        <div className="w-full flex items-center gap-2 mt-2">
          <span className="text-[10px] text-gray-400">
            {formatTime(currentTime)}
          </span>
          <input
            type="range"
            min="0"
            max="100"
            value={progress}
            onChange={handleSeek}
            className="flex-1 h-1.5 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-fuchsia-500"
            disabled={!audioUrl}
          />
          <span className="text-[10px] text-gray-400">
            {formatTime(duration)}
          </span>
        </div>
      </div>

      {/* Volumen */}
      <div className="hidden md:flex items-center justify-end w-1/3 gap-2">
        <Volume2 size={18} />
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={volume}
          onChange={handleVolume}
          className="w-24 accent-fuchsia-500"
        />
      </div>

      {/* Modal de playlists */}
      {showPlaylistModal && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 px-4">
          <div className="bg-[#181818] w-full max-w-md rounded-2xl shadow-2xl border border-gray-700 p-6 relative animate-fadeIn">
            <h3 className="text-white text-lg font-bold mb-4 text-center">
              🎵 Agregar canción a una playlist
            </h3>

            {userPlaylists.length > 0 ? (
              <ul className="max-h-60 overflow-y-auto space-y-2 scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-gray-900">
                {userPlaylists.map((pl) => (
                  <li key={pl.name}>
                    <button
                      onClick={() => addToPlaylist(pl.name)}
                      className={`w-full flex justify-between items-center px-4 py-2 rounded-lg transition-all duration-200 ${
                        isSongInPlaylist(pl.name)
                          ? "bg-gradient-to-r from-purple-700 to-fuchsia-700 text-white"
                          : "bg-gray-800 text-gray-300 hover:bg-gradient-to-r hover:from-purple-600 hover:to-fuchsia-600 hover:text-white"
                      }`}
                    >
                      <span>{pl.name}</span>
                      {isSongInPlaylist(pl.name) && (
                        <span className="text-lg">✔️</span>
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-400 text-center text-sm mb-4">
                No tienes playlists aún.
              </p>
            )}

            <div className="flex flex-col sm:flex-row justify-between gap-3 mt-6">
              <button
                onClick={createPlaylist}
                className="flex-1 px-4 py-2 bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:from-purple-500 hover:to-fuchsia-500 text-white font-semibold rounded-lg transition-all"
              >
                + Crear nueva playlist
              </button>
              <button
                onClick={() => setShowPlaylistModal(false)}
                className="flex-1 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white font-semibold rounded-lg transition-all"
              >
                Cancelar
              </button>
            </div>

            <button
              onClick={() => setShowPlaylistModal(false)}
              className="absolute top-3 right-3 text-gray-400 hover:text-white"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      <audio
        ref={audioRef}
        src={audioUrl || ""}
        autoPlay={!!audioUrl}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={handleEnded}
      />
    </div>
  );
};

export default Reproductor;
