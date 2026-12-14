// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

function vercelProxyConfig() {
  const apiOrigin = process.env["SHAY_SETT_API_ORIGIN"]?.trim();
  if (!apiOrigin) return undefined;

  const upstream = new URL(apiOrigin);
  if (
    upstream.protocol !== "https:" ||
    (apiOrigin !== upstream.origin && apiOrigin !== upstream.origin + "/")
  ) {
    throw new Error("SHAY_SETT_API_ORIGIN must be an HTTPS origin without a path or credentials.");
  }
  return {
    preset: "vercel",
    routeRules: {
      "/api/v1/**": {
        proxy: upstream.origin + "/api/v1/**",
        headers: { "cache-control": "no-store" },
      },
    },
  };
}

const nitro = vercelProxyConfig();

export default defineConfig({
  ...(nitro ? { nitro } : {}),
  vite: {
    server: {
      port: 3000,
      proxy: { "/api": { target: "http://127.0.0.1:8000", changeOrigin: true } },
    },
  },
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
});
