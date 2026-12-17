import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

const path = (p: string) => {
  return fileURLToPath(new URL(p, import.meta.url));
};

export default defineConfig({
  resolve: {
    alias: { "@": path("./src"), "server-only": path("./tests/empty.ts") },
  },
  oxc: { jsx: { runtime: "automatic" } },
  test: {
    environment: "jsdom",
    include: ["tests/**/*.test.{ts,tsx}"],
    setupFiles: ["./tests/setup.ts"],
  },
});
