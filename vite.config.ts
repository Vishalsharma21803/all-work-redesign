import { resolve } from "node:path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

export default defineConfig({
  // Relative paths, so the build also works from a sub-folder (GitHub Pages).
  base: "./",
  plugins: [react(), tailwindcss()],
  resolve: { alias: { "@": resolve(import.meta.dirname, "src") } },
  // Keep the data files as real files that are fetched, not inlined.
  build: { assetsInlineLimit: 0 },
})
