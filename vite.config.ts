import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";
import { localFileDbPlugin } from "./server/dbPlugin";

export default defineConfig({
  plugins: [react(), tailwindcss(), localFileDbPlugin()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
