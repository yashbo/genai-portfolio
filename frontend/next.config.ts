import path from "node:path";
import type { NextConfig } from "next";

// Static export: the FastAPI backend serves the built site from frontend/out,
// so the whole portfolio deploys as one service.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  // Lets the site import ../backend/data/profile.json, the single content file.
  turbopack: { root: path.join(__dirname, "..") },
};

export default nextConfig;
