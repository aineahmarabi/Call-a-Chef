import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Lets a production build run beside a running dev server: NEXT_DIST_DIR=.next-build pnpm build
  distDir: process.env.NEXT_DIST_DIR || ".next",
  cacheComponents: true,
  partialPrefetching: true,
  async redirects() {
    return [
      { source: "/occasions", destination: "/services", permanent: true },
      { source: "/book", destination: "/book-a-chef", permanent: true },
      { source: "/book/confirmed/:ref", destination: "/book-a-chef/confirmed/:ref", permanent: true },
    ];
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
