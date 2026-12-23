import babel from "@rolldown/plugin-babel";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import process from "node:process";
import path from "path";
import { fileURLToPath } from "url";
import { defineConfig, searchForWorkspaceRoot } from "vite";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), babel({ presets: [reactCompilerPreset()] })],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
    dedupe: ["react", "react-dom"],
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          const normalizedId = id.replace(/\\/g, "/");
          if (!normalizedId.includes("/node_modules/")) return undefined;
          if (normalizedId.includes("/node_modules/katex/")) {
            return "katex-vendor";
          }
          if (
            normalizedId.includes("/react/") ||
            normalizedId.includes("/react-dom/") ||
            normalizedId.includes("/react-router-dom/") ||
            normalizedId.includes("/scheduler/")
          ) {
            return "react-vendor";
          }
          if (normalizedId.includes("@tanstack/react-query")) {
            return "tanstack-vendor";
          }
          if (
            normalizedId.includes("radix-ui") ||
            normalizedId.includes("@radix-ui")
          ) {
            return "radix-vendor";
          }
          if (normalizedId.includes("lucide-react")) {
            return "icons-vendor";
          }
          return undefined;
        },
      },
    },
  },
  server: {
    fs: {
      allow: [
        searchForWorkspaceRoot(process.cwd()),
        "/media/rohul/MyData/Project/schoolmanagement-sms/sms-frontend/node_modules",
      ],
    },
  },
});
