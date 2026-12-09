import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";
import { company } from "./src/config/company.ts";
import { cp, mkdir } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export default defineConfig({
  site: company.siteUrl,
  output: "static",
  trailingSlash: "always",
  build: { format: "directory" },
  devToolbar: { enabled: false },
  vite: { plugins: [tailwindcss()] },
  integrations: [{
    name: "careers-pdf-assets",
    hooks: {
      "astro:build:done": async ({ dir }) => {
        const require = createRequire(import.meta.url);
        const source = dirname(require.resolve("pdfjs-dist/package.json"));
        const destination = join(fileURLToPath(dir), "_careers", "pdfjs");
        await mkdir(destination, { recursive: true });
        await Promise.all([
          cp(join(source, "build", "pdf.mjs"), join(destination, "pdf.mjs")),
          cp(join(source, "build", "pdf.worker.mjs"), join(destination, "pdf.worker.mjs")),
          ...["LICENSE", "cmaps", "standard_fonts", "wasm", "iccs"].map((asset) =>
            cp(join(source, asset), join(destination, asset), { recursive: true })),
        ]);
      },
    },
  }],
});
