import type { NextConfig } from "next";

/**
 * ──────────────────────────────────────────────────────────
 *  SINGLE SOURCE OF TRUTH for the deploy sub-route.
 *  Change this ONE constant when the route changes.
 * ──────────────────────────────────────────────────────────
 */
const DEPLOY_SUB_ROUTE = "/signal-in-the-noise";

const nextConfig: NextConfig = {
  output: "export",
  basePath: DEPLOY_SUB_ROUTE,
  assetPrefix: DEPLOY_SUB_ROUTE,
  images: {
    unoptimized: true, // required for static export on Cloudflare Pages
  },
  // Cloudflare Pages compatibility — trailing slashes help with static routing
  trailingSlash: true,
};

export default nextConfig;
