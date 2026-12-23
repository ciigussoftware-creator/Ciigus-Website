import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { headHtml } from "./src/lib/seo.js";

const SEO_BLOCK = /<!-- seo:start -->[\s\S]*?<!-- seo:end -->/;

// Fills index.html with the home page's meta tags. At build time
// scripts/prerender.mjs then writes every route's HTML, with its own meta
// tags and full page text, plus 404.html, sitemap.xml and robots.txt.
function seo() {
  return {
    name: "ciigus-seo",
    transformIndexHtml(html) {
      return html.replace(SEO_BLOCK, `<!-- seo:start -->\n    ${headHtml("/")}\n    <!-- seo:end -->`);
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), seo()],
  // scripts/prerender.mjs reads the manifest to preload each page's chunks
  build: { manifest: true },
});
