import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Names the offline cache, so each deploy starts a fresh one (public/sw.js).
  env: { NEXT_PUBLIC_BUILD: process.env.VERCEL_GIT_COMMIT_SHA ?? "local" },
  // The share cards read these at request time.
  outputFileTracingIncludes: { "/**": ["./assets/fonts/*.ttf", "./public/wordmark.svg"] },
};

export default nextConfig;
