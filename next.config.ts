import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Case studies moved from /work/<slug> to /projects/<slug>; keep old links working.
  async redirects() {
    return [{ source: "/work/:slug(srm-orbit|luna-space|lunar-echoes|cardioai|koda|mini-redis|minihttp|neural-net)", destination: "/projects/:slug", permanent: true }];
  },
};

export default nextConfig;
