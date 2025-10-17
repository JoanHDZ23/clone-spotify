// src/App/components/AppLayout.jsx
import { Outlet } from "react-router-dom";
import Header from "./Header";
import Menu from "./Menu";
import Reproductor from "./Reproctor";
import Detail from "./Detail";

export default function AppLayout({
  user,
  onSignOut,
  playlist,
  currentTrack,
  setCurrentTrack,
  playNext,
  playPrev,
  currentDetail,
  setCurrentDetail,
  menuData,
  handleArtistAdded,
  handlePlaylistAdded,
}) {
  return (
    <div className="flex flex-col h-screen bg-gray-900 text-white overflow-hidden">
      <Header className="h-[10vh]" user={user} onSignOut={onSignOut} />

      <div className="flex flex-row gap-1 flex-grow overflow-hidden">
        <Menu setCurrentDetail={setCurrentDetail} menuData={menuData} />

        {/* 🔹 Aquí cambian las páginas sin recargar el layout */}
        <main className="flex-7 flex justify-center bg-gray-700 p-6 overflow-y-auto w-full">
          <Outlet />
        </main>

        {currentDetail && (
          <Detail
            artistName={currentDetail}
            onClose={() => setCurrentDetail(null)}
            setPlaylist={() => {}}
            setCurrentTrack={setCurrentTrack}
            onArtistAdded={handleArtistAdded}
            onPlaylistAdded={handlePlaylistAdded}
          />
        )}
      </div>

      <Reproductor
        playlist={playlist}
        currentTrack={currentTrack}
        setCurrentTrack={setCurrentTrack}
        playNext={playNext}
        playPrev={playPrev}
      />
    </div>
  );
}
