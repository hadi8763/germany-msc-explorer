import { defineConfig } from "vite";
import tailwind from "@tailwindcss/vite";
import { viteSingleFile } from "vite-plugin-singlefile";
export default defineConfig({
  base: "./",
  plugins: [tailwind(), viteSingleFile()],
  build: { target: "es2022", chunkSizeWarningLimit: 2400 },
});
