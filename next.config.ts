import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Imported films are served from TMDb's CDN and go through the Next image
    // optimizer. Manually entered films can point anywhere, so <Poster/> falls
    // back to a plain <img> for those rather than opening the optimizer up to
    // arbitrary remote hosts.
    remotePatterns: [
      {
        protocol: "https",
        hostname: "image.tmdb.org",
        pathname: "/t/p/**",
      },
    ],
  },
};

export default nextConfig;
