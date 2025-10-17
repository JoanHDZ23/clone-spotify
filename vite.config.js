// vite.config.js
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      // Proxy para API principal de Spotify
      "/spotify-api": {
        target: "https://api.spotify.com",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/spotify-api/, ""),
        secure: false,
      },
      // Proxy para autenticación de Spotify (token)
      "/spotify-auth": {
        target: "https://accounts.spotify.com",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/spotify-auth/, ""),
        secure: false,
      },
    },
  },
});
