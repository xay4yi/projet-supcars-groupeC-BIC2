import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const backend = "http://127.0.0.1:8765";

export default defineConfig({
  root: "./frontend",
  plugins: [react()],
  server: {
    host: "127.0.0.1",
    port: 5173,
    proxy: {
      "/api": backend,
      "/uploads": backend,
    },
  },
  build: {
    outDir: "../dist",
    emptyOutDir: true,
  },
});
