import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* Native module: keep better-sqlite3 out of the server bundle so Node
     can load its .node binary at runtime (bundling it breaks /api/*). */
  serverExternalPackages: ["better-sqlite3"],
  cacheComponents: true,
  partialPrefetching: true,
  // Routes from the previous navigation.
  async redirects() {
    return [
      { source: "/login", destination: "/", permanent: false },
      { source: "/profile", destination: "/settings", permanent: false },
      { source: "/milestones", destination: "/dashboard", permanent: false },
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
