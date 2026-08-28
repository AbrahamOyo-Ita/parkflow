import type { NextConfig } from "next";

/** Frontend-only by default: /api/v1 is served by Next route handlers (in-memory demo). Set FRONTEND_ONLY=false + API_INTERNAL_URL to proxy a Nest API. */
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
  async rewrites() {
    if (frontendOnly) return [];
    return [{ source: "/api/:path*", destination: `${API}/api/:path*` }];
  },
};

export default nextConfig;
