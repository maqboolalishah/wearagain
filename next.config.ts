import { existsSync } from "node:fs";
import type { NextConfig } from "next";

// Drop files into /public/brand or /public/models and they are picked up on the next build.
const firstExisting = (...paths: string[]) => paths.find((p) => existsSync(`public${p}`)) ?? "";

const nextConfig: NextConfig = {
  env: {
    NEXT_PUBLIC_BRAND_LOGO: firstExisting("/brand/logo.svg", "/brand/logo.png"),
    NEXT_PUBLIC_BRAND_ICON: firstExisting("/brand/icon.svg", "/brand/icon.png"),
    NEXT_PUBLIC_HERO_MODEL: firstExisting("/models/hero-shoe.glb"),
  },
  images: {
    remotePatterns: [{ protocol: "https", hostname: "res.cloudinary.com" }],
  },
  experimental: {
    // Payment screenshots and sell-to-us photos are sent through Server Actions.
    serverActions: { bodySizeLimit: "10mb" },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
