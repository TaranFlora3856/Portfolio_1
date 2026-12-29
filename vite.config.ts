// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// Never set ssr.external or resolve.external: the Worker has no runtime module resolution, so
// the build fails. Never add compression (compressPublicAssets, vite-plugin-compression):
// hosting already compresses at the edge.
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

import { portfolioContent } from "./portfolio-plugin";

// `bun run build:static` writes plain HTML files for GitHub Pages or Vercel.
const staticSite = process.env["STATIC_SITE"] === "1";
// GitHub Pages serves a project site under /repository-name; empty with a custom domain.
const basePath = `${(process.env["BASE_PATH"] ?? "").replace(/\/+$/, "")}/`;

export default defineConfig({
  ...(staticSite && { nitro: false as const }),
  plugins: [portfolioContent()],
  vite: { base: basePath },
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
    ...(staticSite && {
      prerender: {
        enabled: true,
        crawlLinks: true,
        failOnError: true,
        filter: ({ path }: { path: string }) => !path.includes("/assets/") && !path.includes("#"),
      },
    }),
  },
});
