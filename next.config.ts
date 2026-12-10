import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Images uploaded from the admin live in the project's Vercel Blob store.
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.public.blob.vercel-storage.com",
        port: "",
        pathname: "/**",
        search: "",
      },
    ],
  },
};

export default nextConfig;
