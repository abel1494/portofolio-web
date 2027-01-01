import type { NextConfig } from "next";

const portfolioApiOrigin = (process.env.PORTFOLIO_API_URL ?? "http://127.0.0.1:8787").replace(/\/+$/, "");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${portfolioApiOrigin}/api/:path*`,
      },
      {
        source: "/media/:path*",
        destination: `${portfolioApiOrigin}/media/:path*`,
      },
    ];
  },
};

export default nextConfig;
