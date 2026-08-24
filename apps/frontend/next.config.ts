import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Strict mode helps catch bugs early by double-invoking renders in dev
  reactStrictMode: true,

  // Keep the Next.js default — use Rust-based SWC compiler
  // swcMinify is now the default in Next.js 15

  // Environment variables exposed to the browser must be prefixed with NEXT_PUBLIC_
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1',
  },

  // Image optimization — allow backend image domains if needed in future phases
  images: {
    remotePatterns: [],
  },
};

export default nextConfig;
