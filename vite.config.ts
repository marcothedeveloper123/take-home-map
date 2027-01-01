import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import type { Plugin } from "vite";
import { defineConfig } from "vitest/config";

// Only the built site is opened to the home network. The development server hands out any file in
// this folder, including private/, so it listens on this computer alone.
const lan = { host: true, allowedHosts: [".local"] };

// This folder's own private/ and no other, because the site may itself lie inside a folder of that name, as
// /private/tmp does on a Mac. Brackets and the like in the path are escaped, so that they don't count as a pattern.
const hidden = `${fileURLToPath(new URL("private", import.meta.url)).replace(/[()[\]{}!*?+@]/g, "\\$&")}/**`;

/** Where the hosted site lives, such as "/take-home". Everywhere else the site is at the root. */
const hostedAt = /"base_path": "([^"]+)"/.exec(readFileSync(new URL("wrangler.jsonc", import.meta.url), "utf8"))![1];

/**
 * The picture beside a shared link. Its address has to be whole, so only a build that is told the site's address, in
 * SITE_ORIGIN, has one. docs/hosting.md says when to set it.
 */
function sharePicture(origin: string | undefined): Plugin {
  const og = (property: string, content: string) => ({ tag: "meta", attrs: { property: `og:${property}`, content }, injectTo: "head" as const });
  return {
    name: "share-picture",
    transformIndexHtml: () => origin ? [
      og("url", `${origin}${hostedAt}`),
      og("image", `${origin}${hostedAt}/share.png`),
      og("image:width", "1200"),
      og("image:height", "630"),
      og("image:alt", "A map of Europe with what a month’s typical pay buys in each country, at EU-average prices."),
      { tag: "meta", attrs: { name: "twitter:card", content: "summary_large_image" }, injectTo: "head" as const },
    ] : [],
  };
}

export default defineConfig(({ mode }) => ({
  base: mode === "hosted" ? `${hostedAt}/` : "/",
  plugins: [react(), tailwindcss(), sharePicture(mode === "hosted" ? process.env.SITE_ORIGIN : undefined)],
  server: {
    host: "localhost",
    port: 5180,
    strictPort: true,
    // The first four are Vite's own, which a list here would otherwise replace.
    fs: { deny: [".env", ".env.*", "*.{crt,pem}", "**/.git/**", hidden] },
  },
  preview: { ...lan, port: 4180, strictPort: true },
  // The hosted build has its own folder, so that the two can never be mistaken for each other.
  build: { chunkSizeWarningLimit: 700, outDir: mode === "hosted" ? "dist-hosted" : "dist" },
  test: { environment: "node", include: ["src/**/*.test.{ts,tsx}", "scripts/**/*.test.ts", "worker/**/*.test.ts"] },
}));
