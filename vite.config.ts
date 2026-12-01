import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Cloudflare Pages only needs a static build: `npm run build` -> `dist`.
// Add `VITE_*` variables in the Cloudflare Pages dashboard (Settings → Environment variables).
export default defineConfig({
  plugins: [react()],
  // GitHub Pages serves the project at https://<user>.github.io/agenda-citas-web/
  base: "/agenda-citas-web/",
  build: {
    outDir: "dist",
    sourcemap: false,
    // Keep the two DB SDKs in separate chunks so the mock mode stays lightweight.
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules/@supabase")) return "supabase";
          if (id.includes("node_modules/firebase") || id.includes("node_modules/@firebase")) return "firebase";
          if (id.includes("node_modules/lucide-react")) return "icons";
          if (id.includes("node_modules/react")) return "react";
        },
      },
    },
  },
});
