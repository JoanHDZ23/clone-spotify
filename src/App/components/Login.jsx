// src/pages/Login.jsx
import { supabase } from "../lib/supabaseClient";
import Icons from "../components/Icons"; // 👈 si ya tienes el componente de íconos

export default function Login() {
  const loginGoogle = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: "http://localhost:5173/home", // redirige al Home después
      },
    });
    if (error) console.error("Error Google:", error.message);
  };

  const loginFacebook = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "facebook",
      options: {
        redirectTo: "http://localhost:5173/home",
      },
    });
    if (error) console.error("Error Facebook:", error.message);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-black text-white px-6">
      {/* Logo */}
      <div className="mb-8">
        <Icons name={"FaSpotify"} size={60} color={"#1DB954"} />
      </div>

      {/* Título */}
      <h1 className="text-3xl font-bold mb-10">Inicia sesióny</h1>

      {/* Botones sociales */}
      <div className="flex flex-col gap-4 w-full max-w-xs">
        <button
          onClick={loginGoogle}
          className="flex items-center justify-center gap-3 bg-white text-black font-semibold px-6 py-3 rounded-full hover:scale-105 transition"
        >
          <img
            src="https://www.svgrepo.com/show/355037/google.svg"
            alt="Google"
            className="w-5 h-5"
          />
          Continuar con Google
        </button>

        <button
          onClick={loginFacebook}
          className="flex items-center justify-center gap-3 bg-blue-600 text-white font-semibold px-6 py-3 rounded-full hover:bg-blue-700 hover:scale-105 transition"
        >
          <img
            src="https://www.svgrepo.com/show/349553/facebook.svg"
            alt="Facebook"
            className="w-5 h-5"
          />
          Continuar con Facebook
        </button>
      </div>

      {/* Línea divisoria */}
      <div className="flex items-center gap-4 w-full max-w-xs my-8">
        <div className="flex-1 h-px bg-gray-600"></div>
        <span className="text-gray-400 text-sm">o</span>
        <div className="flex-1 h-px bg-gray-600"></div>
      </div>

      {/* Info extra */}
      <p className="text-sm text-gray-400 text-center max-w-xs">
        Al continuar, aceptas los{" "}
        <span className="text-green-500 hover:underline cursor-pointer">
          Términos y Condiciones
        </span>{" "}
        de Spotify.
      </p>
    </div>
  );
}
