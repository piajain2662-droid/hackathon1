import { defineConfig } from "vite";
export default defineConfig({
  server: { proxy: { "/api": "http://127.0.0.1:8767" } },
  build: {
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      onwarn(w, warn) {
        if (w.code === "MODULE_LEVEL_DIRECTIVE") return;
        warn(w);
      },
    },
  },
});
