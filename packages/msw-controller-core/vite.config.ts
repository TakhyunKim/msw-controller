import { defineConfig } from "vite";

export default defineConfig({
  build: {
    lib: {
      entry: "./src/index.ts",
      name: "msw-controller-core",
      fileName: "index",
      formats: ["es"],
    },
    rollupOptions: {
      external: ["msw"],
    },
  },
});
