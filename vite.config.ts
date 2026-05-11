import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";

// 纯前端 Vite 项目（Vercel 默认识别）：根目录 = 项目根，输出 = dist/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
      "@shared": path.resolve(__dirname, "shared"),
    },
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
  },
});
