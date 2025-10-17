import { useState, useEffect, useRef } from "react";
import {
  Routes,
  Route,
  Navigate,
  useNavigate,
  useLocation,
} from "react-router-dom";
import Home from "./App/pages/Home";
import Search from "./App/pages/Search";
import Header from "./App/components/Header";
import Reproductor from "./App/components/Reproctor";
import AuthPage from "./App/components/AuthPage";
import CompleteProfile from "./App/components/CompleteProfile";
import Menu from "./App/components/Menu";
import Detail from "./App/components/Detail";
import { supabase } from "./lib/supabaseClient";

export default function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const hasCheckedUser = useRef(false);

  const [user, setUser] = useState(null);
  const [isRegistered, setIsRegistered] = useState(false);
  const [loading, setLoading] = useState(true);
  const [playlist, setPlaylist] = useState([]);
  const [currentTrack, setCurrentTrack] = useState(null);
  const [currentDetail, setCurrentDetail] = useState(null);
  const [menuData, setMenuData] = useState({});

  // ✅ Verificar sesión y registro en Supabase
  useEffect(() => {
    if (hasCheckedUser.current) return;
    hasCheckedUser.current = true;

    const checkUser = async () => {
      try {
        const { data } = await supabase.auth.getUser();
        const u = data?.user;

        if (!u) {
          setUser(null);
          navigate("/login", { replace: true });
          return;
        }

        // 🔹 Verificar si el usuario está registrado en la tabla `users`
        const { data: existingUser, error } = await supabase
          .from("users")
          .select("*")
          .eq("email", u.email)
          .maybeSingle();

        if (error) throw error;

        if (!existingUser) {
          setIsRegistered(false);
          navigate("/complete-profile", { replace: true });
        } else {
          setIsRegistered(true);
          if (["/", "/login", "/complete-profile"].includes(location.pathname)) {
            navigate("/home", { replace: true });
          }
        }

        setUser(u);
      } catch (err) {
        console.error("❌ Error verificando usuario:", err);
        await supabase.auth.signOut();
        navigate("/login", { replace: true });
      } finally {
        setLoading(false);
      }
    };

    checkUser();

    const { data: listener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === "SIGNED_OUT" || !session) {
          setUser(null);
          setIsRegistered(false);
          navigate("/login", { replace: true });
        } else if (session?.user) {
          setUser(session.user);
        }
      }
    );

    return () => listener.subscription.unsubscribe();
  }, [navigate, location.pathname]);

  // ✅ Login con proveedor (Google / Facebook)
  const signInWithProvider = async (provider) => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: window.location.origin },
    });
    if (error) console.error("Error al iniciar sesión:", error.message);
  };

  // ✅ Logout
  const signOut = async () => {
    try {
      await supabase.auth.signOut();
      setUser(null);
      setIsRegistered(false);
      navigate("/login", { replace: true });
    } catch (err) {
      console.error("Error al cerrar sesión:", err);
    }
  };

  // ✅ Cargando...
  if (loading)
    return <p className="text-white text-center mt-10">Cargando...</p>;

  // ✅ Si no hay usuario → Login
  if (!user) return <AuthPage signInWithProvider={signInWithProvider} />;

  // ✅ Si hay usuario pero no está registrado → Perfil incompleto
  if (!isRegistered) return <CompleteProfile />;

  // ✅ Funciones del reproductor
  const playNext = () => {
    if (!currentTrack || playlist.length === 0) return;
    const index = playlist.findIndex(
      (t) =>
        t.artista === currentTrack.artista && t.cancion === currentTrack.cancion
    );
    const nextIndex = (index + 1) % playlist.length;
    setCurrentTrack(playlist[nextIndex]);
  };

  const playPrev = () => {
    if (!currentTrack || playlist.length === 0) return;
    const index = playlist.findIndex(
      (t) =>
        t.artista === currentTrack.artista && t.cancion === currentTrack.cancion
    );
    const prevIndex = (index - 1 + playlist.length) % playlist.length;
    setCurrentTrack(playlist[prevIndex]);
  };

  const handleArtistAdded = (artist) => {
    setMenuData((prev) => ({ ...prev, newArtist: artist }));
  };

  const handlePlaylistAdded = (playlist) => {
    setMenuData((prev) => ({ ...prev, newPlaylist: playlist }));
  };

  return (
    <div className="flex flex-col h-screen bg-gray-900 text-white overflow-hidden">
      <Header user={user} onSignOut={signOut} />

      <div className="flex flex-row flex-grow overflow-hidden">
        <Menu
          userEmail={user?.email}
          setCurrentDetail={setCurrentDetail}
          menuData={menuData}
          currentPath={location.pathname}
          onNavigate={navigate}
        />

        <main className="flex-7 flex justify-center bg-gray-800 p-6 overflow-y-auto w-full transition-all duration-300 ease-in-out">
          <Routes>
            <Route
              path="/home"
              element={
                <Home
                  setPlaylist={setPlaylist}
                  setCurrentTrack={setCurrentTrack}
                  setCurrentDetail={setCurrentDetail}
                />
              }
            />
            <Route
              path="/search"
              element={
                <Search
                  setPlaylist={setPlaylist}
                  setCurrentTrack={setCurrentTrack}
                  setCurrentDetail={setCurrentDetail}
                />
              }
            />
            <Route path="/complete-profile" element={<CompleteProfile />} />
            <Route
              path="/login"
              element={<AuthPage signInWithProvider={signInWithProvider} />}
            />
            <Route path="/" element={<Navigate to="/home" replace />} />
          </Routes>
        </main>

        {currentDetail && (
          <Detail
            artistName={currentDetail}
            onClose={() => setCurrentDetail(null)}
            setPlaylist={setPlaylist}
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
