import { defineConfig } from "@playwright/test";

const url = "http://127.0.0.1:4321";

export default defineConfig({
  testDir: "./tests",
  use: { baseURL: url },
  webServer: {
    command: "npm run dev -- --strictPort",
    url,
    reuseExistingServer: !process.env.CI,
  },
});
