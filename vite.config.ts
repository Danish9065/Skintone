import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    host: "0.0.0.0",
    port: 5173,
    strictPort: true,
    allowedHosts: true
  },
  preview: {
    host: "0.0.0.0",
    port: 5173,
    strictPort: true
  },
  worker: {
    format: "es"
  },
  build: {
    target: "es2020",
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("onnxruntime-web")) return "onnx-runtime";
          if (id.includes("@mediapipe/tasks-vision")) return "mediapipe";
          return undefined;
        }
      }
    }
  },
  optimizeDeps: {
    exclude: ["onnxruntime-web"]
  },
  test: {
    environment: "jsdom",
    setupFiles: "./src/tests/setup.ts",
    css: true
  }
});
