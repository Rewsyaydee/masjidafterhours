import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Tailwind v4 is compiled as part of the Turbopack pipeline — no PostCSS step.
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    formats: ["image/avif", "image/webp"],
  },
  poweredByHeader: false,
};

export default nextConfig;
