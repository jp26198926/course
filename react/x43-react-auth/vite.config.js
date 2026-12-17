import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// The /api proxy makes browser requests same-origin (localhost:5173).
// That is why httpOnly cookies work without extra CORS / credentials setup.
export default defineConfig({
  plugins: [react()],
  // server: {
  //   proxy: {
  //     "/api": "http://localhost:5000",
  //   },
  // },
});
