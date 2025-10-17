// src/pages/AuthPage.jsx
import Icons from "../components/Icons";

export default function AuthPage({ signInWithProvider }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-black text-white px-6">
      {/* Logo */}
      <div className="mb-8">
        <img src="./img/logo.png" width={"100px"} />
      </div>

      {/* Título */}
      <h1 className="text-3xl font-bold mb-8 text-[#c77dff]">Inicia sesión</h1>

      {/* Botones sociales */}
      <div className="flex flex-col gap-4 w-full max-w-xs">
        <button
          onClick={() => signInWithProvider("google")}
          className="flex items-center justify-center gap-3 bg-white text-black font-semibold px-6 py-3 rounded-full hover:scale-105 transition"
        >
          <Icons name={"FcGoogle"} size={24} />
          Continuar con Google
        </button>

        <button
          onClick={() => signInWithProvider("facebook")}
          className="flex items-center justify-center gap-3 bg-blue-600 text-white font-semibold px-6 py-3 rounded-full hover:bg-blue-700 hover:scale-105 transition"
        >
          <Icons name={"SiFacebook"} size={24} />
          Continuar con Facebook
        </button>
      </div>

      {/* Divider */}
      <div className="flex items-center gap-4 w-full max-w-xs my-8">
        <div className="flex-1 h-px bg-[#5a189a]"></div>
        <span className="text-[#b185db] text-sm">o</span>
        <div className="flex-1 h-px bg-[#5a189a]"></div>
      </div>

      {/* Texto legal */}
      <p className="text-xs text-[#b185db] text-center max-w-xs">
        Al continuar, aceptas los{" "}
        <span className="text-[#c77dff] hover:underline cursor-pointer">
          Términos y Condiciones
        </span>{" "}
        y la{" "}
        <span className="text-[#c77dff] hover:underline cursor-pointer">
          Política de Privacidad
        </span>{" "}
        de Spotify.
      </p>
    </div>
  );
}
