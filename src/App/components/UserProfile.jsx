import { supabase } from "../lib/supabaseClient";
import { useAuth } from "./AuthProvider";

const UserProfile = () => {
  const { session } = useAuth();

  if (!session) return null;

  const user = session.user;

  const logout = async () => {
    await supabase.auth.signOut();
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-black text-white">
      <img
        src={user.user_metadata?.avatar_url || "/img/icon-musica.png"}
        alt="avatar"
        className="w-20 h-20 rounded-full mb-4"
      />
      <h2 className="text-xl font-bold">{user.user_metadata?.full_name}</h2>
      <p className="text-gray-400">{user.email}</p>
      <button
        onClick={logout}
        className="mt-6 bg-red-500 px-6 py-2 rounded-full font-bold hover:bg-red-400 transition"
      >
        Cerrar sesión
      </button>
    </div>
  );
};

export default UserProfile;
