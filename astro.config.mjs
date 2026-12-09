import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";
import { company } from "./src/config/company.ts";

export default defineConfig({
  site: company.siteUrl,
  output: "static",
  trailingSlash: "always",
  build: { format: "directory" },
  devToolbar: { enabled: false },
  vite: { plugins: [tailwindcss()] },
});
