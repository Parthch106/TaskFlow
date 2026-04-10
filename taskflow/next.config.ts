import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'standalone',
  allowedDevOrigins: ['192.168.8.150', '192.168.8.217'],
};


export default nextConfig;
