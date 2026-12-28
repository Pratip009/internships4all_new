import { readdirSync } from "node:fs";
import type { NextConfig } from "next";

/** Photos in public/photos, so pages know which ones are there. See public/photos/README.txt. */
const photos = () => {
  try {
    return readdirSync("public/photos").filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).join(",");
  } catch {
    return "";
  }
};

const securityHeaders = [
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
];

const nextConfig: NextConfig = {
  env: { SITE_PHOTOS: photos() },
  serverExternalPackages: ["mongoose", "unpdf"],
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "res.cloudinary.com" },
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
    ],
  },
  experimental: {
    serverActions: { bodySizeLimit: "2mb" },
  },
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
};

export default nextConfig;
