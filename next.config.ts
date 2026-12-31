import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The homepage preloads its film, videos and model from other pages (src/lib/warm-home.ts), which only helps if the browser may keep them.
  // Their names carry no hash, so a replaced file can take an hour to reach a returning visitor. Left out in development, where files change.
  headers: async () =>
    process.env.NODE_ENV === "production"
      ? [{ source: "/:folder(film|media|models)/:file*", headers: [{ key: "Cache-Control", value: "public, max-age=3600, stale-while-revalidate=86400" }] }]
      : [],
  images: { formats: ["image/avif", "image/webp"] },
};

export default nextConfig;
