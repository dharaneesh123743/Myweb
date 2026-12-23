import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Pin the project root so stray lockfiles in parent folders are ignored.
  outputFileTracingRoot: process.cwd(),
};

export default nextConfig;
