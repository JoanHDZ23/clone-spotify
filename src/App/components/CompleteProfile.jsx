// src/App/components/CompleteProfile.jsx
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "../../lib/supabaseClient";
import { Check, ArrowLeft } from "lucide-react";
import {
  getArtistsByGenre,
  searchArtists,
  getGenreRepresentativeArtist,
} from "../../spotify";

export default function CompleteProfile() {
  const [user, setUser] = useState(null);
  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState(1);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [artists, setArtists] = useState([]);
  const [loadingArtists, setLoadingArtists] = useState(false);
  const [genreImages, setGenreImages] = useState({});
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    display_name: "",
    spotify_id: "",
    provider: "",
    avatar_url: "",
    birthdate: "",
    gender: "",
    phone: "",
    favorite_genres: [],
    favorite_artists: [],
  });

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) {
        const u = data.session.user;
        setUser(u);
        setForm((prev) => ({
          ...prev,
          email: u.email || "",
          display_name: u.user_metadata?.full_name || "",
          avatar_url: u.user_metadata?.avatar_url || "",
          provider: u.app_metadata?.provider || "email",
          phone: u.phone || "",
          spotify_id: u.id,
        }));
      }
    });
  }, []);

  const calcularEdad = (fecha) => {
    const hoy = new Date();
    const nacimiento = new Date(fecha);
    let edad = hoy.getFullYear() - nacimiento.getFullYear();
    const m = hoy.getMonth() - nacimiento.getMonth();
    if (m < 0 || (m === 0 && hoy.getDate() < nacimiento.getDate())) edad--;
    return edad;
  };

  const handleGenreSelect = (genre) => {
    const newGenres = form.favorite_genres.includes(genre)
      ? form.favorite_genres.filter((g) => g !== genre)
      : [...form.favorite_genres, genre];
    setForm({ ...form, favorite_genres: newGenres });
  };

  useEffect(() => {
    const loadArtists = async () => {
      if (form.favorite_genres.length === 0) {
        setArtists([]);
        return;
      }
      setLoadingArtists(true);
      try {
        let allArtists = [];
        for (const genre of form.favorite_genres) {
          const res = await getArtistsByGenre(genre, 10);
          allArtists = [...allArtists, ...res];
        }
        const unique = allArtists.filter(
          (a, i, self) => i === self.findIndex((t) => t.id === a.id)
        );
        setArtists(unique);
      } catch (err) {
        console.error("Error cargando artistas:", err);
      } finally {
        setLoadingArtists(false);
      }
    };
    loadArtists();
  }, [form.favorite_genres]);

  const genres = [
    {
      name: "rock",
      img: "https://i.scdn.co/image/ab6761610000e5eb54e7c66cb203a43fb0dcb0f9",
    },
    {
      name: "pop",
      img: "https://i.scdn.co/image/ab6761610000e5eb6e8f3fbd61ed2e5bb0a1cbcf",
    },
    {
      name: "hip hop",
      img: "https://i.scdn.co/image/ab6761610000e5eb1df1b37e2f5c89f1b0ebf1cd",
    },
    {
      name: "electronic",
      img: "https://i.scdn.co/image/ab6761610000e5ebc7a2f2c7f59e5b5df267d26f",
    },
    {
      name: "metal",
      img: "https://i.scdn.co/image/ab6761610000e5eb40ac7c6c8f266ceba7b5f7d3",
    },
    {
      name: "reggaeton",
      img: "https://i.scdn.co/image/ab6761610000e5ebfe8f2c5a1a0a2dcb0fbb7c0b",
    },
    {
      name: "vallenato",
      img: "https://i.scdn.co/image/ab6761610000e5eb2fb83e7c6db6b3a8f9b6b37c",
    },
  ];

  useEffect(() => {
    const loadGenreImages = async () => {
      const images = {};
      for (const g of genres) {
        const artist = await getGenreRepresentativeArtist(g.name);
        if (artist?.images?.length > 0) images[g.name] = artist.images[0].url;
        else images[g.name] = g.img;
      }
      setGenreImages(images);
    };
    loadGenreImages();
  }, []);

  const handleArtistSelect = (artist) => {
    const exists = form.favorite_artists.some((a) => a.id === artist.id);
    const newArtists = exists
      ? form.favorite_artists.filter((a) => a.id !== artist.id)
      : [...form.favorite_artists, artist];
    setForm({ ...form, favorite_artists: newArtists });
  };

  const handleNext = () => {
    setDirection(1);
    if (step === 1) {
      const edad = calcularEdad(form.birthdate);
      if (
        !form.display_name ||
        !form.gender ||
        !form.birthdate ||
        !form.phone
      ) {
        setError("Por favor completa todos los campos.");
        return;
      }
      if (edad < 18) {
        setError("Debes ser mayor de 18 años para registrarte.");
        return;
      }
      setError("");
      setStep(2);
    } else if (step === 2 && form.favorite_genres.length > 0) {
      setStep(3);
    }
  };

  const handleBack = () => {
    setDirection(-1);
    if (step > 1) setStep(step - 1);
  };

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
      setTimeout(() => {
        window.location.href = "/login";
      }, 500);
    } catch (err) {
      console.error("Error al cerrar sesión:", err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      favorite_genres: form.favorite_genres,
      favorite_artists: form.favorite_artists.map((a) => a.name),
    };

    const { error } = await supabase
      .from("users")
      .upsert([payload], { onConflict: "spotify_id" });

    if (error) console.error("Error guardando datos:", error.message);
    else navigate("/home", { replace: true });
  };

  if (!user) return <p className="text-white">Cargando usuario...</p>;

  const variants = {
    enter: (direction) => ({ x: direction > 0 ? 100 : -100, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (direction) => ({ x: direction < 0 ? 100 : -100, opacity: 0 }),
  };

  return (
    <div className="absolute inset-0 bg-gradient-to-br from-[#1e002e] via-[#45008a] to-[#b400ff] backdrop-blur-md flex items-center justify-center z-50 overflow-hidden">
      <div className="w-full max-w-4xl bg-[#120018]/90 text-white rounded-2xl shadow-lg p-6 md:p-10 relative h-[90vh] overflow-hidden border border-[#7f00ff]/30">
        {/* Barra de progreso */}
        <div className="w-full mb-6">
          {/* 🔙 Botón volver */}
          <button
            onClick={handleLogout}
            className="flex items-center mb-1.5 gap-2 bg-gradient-to-r from-[#7f00ff] to-[#e100ff] hover:opacity-90 text-white px-4 py-2 rounded-full transition"
          >
            <ArrowLeft size={18} />
            <span className="hidden md:inline font-semibold">
              Volver al login
            </span>
          </button>
          <div className="flex justify-between text-sm mb-2">
            {["1. Perfil", "2. Géneros", "3. Artistas"].map((label, i) => (
              <span
                key={i}
                className={`${
                  step === i + 1 ? "text-[#c084fc] font-bold" : "text-gray-400"
                }`}
              >
                {label}
              </span>
            ))}
          </div>
          <div className="w-full h-2 bg-gray-700 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-[#7f00ff] to-[#e100ff] rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${(step / 3) * 100}%` }}
              transition={{ duration: 0.4, ease: "easeInOut" }}
            />
          </div>
        </div>

        {/* Contenido */}
        <AnimatePresence custom={direction} mode="wait">
          <motion.div
            key={step}
            custom={direction}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.45, ease: "easeInOut" }}
            className="absolute inset-0 overflow-y-auto p-5 top-24 md:p-6"
          >
            {/* Paso 1 */}
            {step === 1 && (
              <>
                <h2 className="text-3xl font-bold text-center mb-6">
                  Completa tu perfil
                </h2>
                {error && (
                  <p className="text-red-500 text-center mb-4">{error}</p>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    type="text"
                    placeholder="Nombre visible"
                    value={form.display_name}
                    onChange={(e) =>
                      setForm({ ...form, display_name: e.target.value })
                    }
                    className="px-3 py-2 border border-[#b400ff] rounded-[15px] bg-white text-black"
                  />
                  <input
                    type="date"
                    value={form.birthdate}
                    onChange={(e) =>
                      setForm({ ...form, birthdate: e.target.value })
                    }
                    className="px-3 py-2 border border-[#b400ff] rounded-[15px] bg-white text-black"
                  />
                  <select
                    value={form.gender}
                    onChange={(e) =>
                      setForm({ ...form, gender: e.target.value })
                    }
                    className="px-3 py-2 border border-[#b400ff] rounded-[15px] bg-white text-black"
                  >
                    <option value="">Selecciona género</option>
                    <option value="male">Masculino</option>
                    <option value="female">Femenino</option>
                    <option value="other">Otro</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Teléfono"
                    value={form.phone}
                    onChange={(e) =>
                      setForm({ ...form, phone: e.target.value })
                    }
                    className="px-3 py-2 border border-[#b400ff] rounded-[15px] bg-white text-black"
                  />
                </div>

                <button
                  onClick={handleNext}
                  className="mt-8 w-full bg-gradient-to-r from-[#7f00ff] to-[#e100ff] hover:opacity-90 text-white font-bold py-3 rounded-full transition"
                >
                  Siguiente
                </button>
              </>
            )}

            {/* Paso 2 */}
            {step === 2 && (
              <>
                <h2 className="text-2xl font-bold text-center mb-4">
                  Selecciona tus géneros favoritos
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                  {genres.map((g) => (
                    <div
                      key={g.name}
                      onClick={() => handleGenreSelect(g.name)}
                      className={`relative cursor-pointer rounded-xl overflow-hidden transition transform hover:scale-105 ${
                        form.favorite_genres.includes(g.name)
                          ? "ring-4 ring-[#b400ff]"
                          : "hover:ring-2 hover:ring-gray-600"
                      }`}
                    >
                      <img
                        src={genreImages[g.name] || g.img}
                        alt={g.name}
                        className="w-full h-32 md:h-48 object-cover"
                      />
                      <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center">
                        <span className="text-base md:text-lg font-bold capitalize">
                          {g.name}
                        </span>
                      </div>
                      {form.favorite_genres.includes(g.name) && (
                        <div className="absolute top-2 right-2 bg-[#b400ff] rounded-full p-1 shadow-lg">
                          <Check size={18} className="text-white" />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                <div className="flex justify-between mt-8">
                  <button
                    onClick={handleBack}
                    className="bg-gray-700 hover:bg-gray-600 text-white font-semibold py-3 px-8 rounded-full transition"
                  >
                    Regresar
                  </button>
                  <button
                    onClick={handleNext}
                    className="bg-gradient-to-r from-[#7f00ff] to-[#e100ff] hover:opacity-90 text-white font-bold py-3 px-8 rounded-full transition"
                  >
                    Siguiente
                  </button>
                </div>
              </>
            )}

            {/* Paso 3 */}
            {step === 3 && (
              <>
                <h2 className="text-2xl font-bold text-center mb-4">
                  Elige tus artistas favoritos
                </h2>
                <input
                  type="text"
                  placeholder="Buscar artista..."
                  value={search}
                  onChange={async (e) => {
                    const query = e.target.value.toLowerCase();
                    setSearch(query);
                    if (query.length > 1) {
                      setLoadingArtists(true);
                      const results = await searchArtists(query);
                      setArtists(results);
                      setLoadingArtists(false);
                    }
                  }}
                  className="w-full mb-4 px-4 py-2 border border-[#b400ff] rounded-[15px] bg-white text-black"
                />
                {loadingArtists ? (
                  <p className="text-center">Cargando artistas...</p>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {artists.map((artist) => {
                      const selected = form.favorite_artists.some(
                        (a) => a.id === artist.id
                      );
                      return (
                        <div
                          key={artist.id}
                          onClick={() => handleArtistSelect(artist)}
                          className={`relative cursor-pointer rounded-lg overflow-hidden border transition ${
                            selected
                              ? "border-[#b400ff] bg-[#2b0058]"
                              : "border-gray-600 bg-gray-800 hover:bg-gray-700"
                          }`}
                        >
                          <img
                            src={
                              artist.images?.[0]?.url || "/img/icon-musica.png"
                            }
                            alt={artist.name}
                            className="w-full h-40 object-cover"
                          />
                          <p className="text-center py-2 font-semibold truncate">
                            {artist.name}
                          </p>
                          {selected && (
                            <div className="absolute top-2 right-2 bg-[#b400ff] rounded-full p-1 shadow-lg">
                              <Check size={18} className="text-white" />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
                <div className="flex justify-between mt-8">
                  <button
                    onClick={handleBack}
                    className="bg-gray-700 hover:bg-gray-600 text-white font-semibold py-3 px-8 rounded-full transition"
                  >
                    Regresar
                  </button>
                  <button
                    onClick={handleSubmit}
                    className="bg-gradient-to-r from-[#7f00ff] to-[#e100ff] hover:opacity-90 text-white font-bold py-3 px-8 rounded-full transition"
                  >
                    Finalizar registro
                  </button>
                </div>
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
