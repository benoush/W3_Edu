import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@irys/upload", "@irys/upload-solana"],
  images: {
    unoptimized: true,
  },
  webpack: (config) => {
    config.externals.push("pino-pretty", "lokijs", "encoding");
    return config;
  },
};

export default nextConfig;
