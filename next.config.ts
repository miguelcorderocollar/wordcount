import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // The share cards read these at request time.
  outputFileTracingIncludes: { "/**": ["./assets/fonts/*.ttf", "./public/wordmark.svg"] },
};

export default nextConfig;
