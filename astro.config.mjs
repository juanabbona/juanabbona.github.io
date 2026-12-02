import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

export default defineConfig({
  site: "https://juanabbona.com",
  integrations: [sitemap()],
});