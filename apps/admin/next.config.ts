import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: { unoptimized: true },
  transpilePackages: ["@parkflow/api-client", "@parkflow/config", "@parkflow/types"],
};

export default nextConfig;
