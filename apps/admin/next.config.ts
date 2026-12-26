import type { NextConfig } from "next";

/**
 * Frontend-only by default: a fully static export, with /api/v1 answered in the browser by
 * @parkflow/demo-api. Nothing runs on the server, so Vercel bills no Function invocations or
 * Active CPU. Set FRONTEND_ONLY=false + API_INTERNAL_URL to run as a server app that proxies a Nest API.
 */
const frontendOnly = process.env.FRONTEND_ONLY !== "false";
const API = process.env.API_INTERNAL_URL ?? "http://127.0.0.1:43120";

const nextConfig: NextConfig = {
  images: { unoptimized: true },
  eslint: { ignoreDuringBuilds: true },
  transpilePackages: ["@parkflow/api-client", "@parkflow/config", "@parkflow/demo-api", "@parkflow/types"],
  allowedDevOrigins: ["127.0.0.1", "localhost", "*.cursor.sh", "*.cursor.com"],
  experimental: {
    staleTimes: {
      dynamic: 0,
      static: 0,
    },
  },
  env: { NEXT_PUBLIC_FRONTEND_ONLY: String(frontendOnly) },
  ...(frontendOnly
    ? { output: "export" as const }
    : {
        async rewrites() {
          return [{ source: "/api/:path*", destination: `${API}/api/:path*` }];
        },
      }),
};

export default nextConfig;
