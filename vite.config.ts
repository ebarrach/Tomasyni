import { defineConfig } from "vite";
export default defineConfig({
  root: "frontend",
  build: { outDir: "../dist", emptyOutDir: true },
  server: { fs: { allow: [process.cwd()] } },
});
