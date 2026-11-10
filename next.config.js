/** @type {import('next').NextConfig} */
const figmaDevOrigin =
  process.env.FIGMA && process.env.FIGMA_PUBLIC_URL
    ? new URL(process.env.FIGMA_PUBLIC_URL).hostname
    : undefined;

const nextConfig = {
  ...(figmaDevOrigin ? { allowedDevOrigins: [figmaDevOrigin] } : {}),
  ...(process.env.FIGMA
    ? {
        output: "export",
        images: { unoptimized: true },
      }
    : {}),
};

module.exports = nextConfig;
