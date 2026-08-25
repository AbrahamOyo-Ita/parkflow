import type { NextConfig } from "next";

const API = process.env.API_INTERNAL_URL ?? "http://127.0.0.1:43120";

const nextConfig: NextConfig = {
  images: { unoptimized: true },
  transpilePackages: ["@parkflow/api-client", "@parkflow/config", "@parkflow/types"],
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${API}/api/:path*` }];
  },
};

export default nextConfig;
