import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  workers: 1, 
  use: { baseURL: "http://localhost:3000" },
  webServer: [
    { command: "node orders-server.js --real", port: 4000 },
    { command: "npm run dev", port: 3000 },
  ],
});
