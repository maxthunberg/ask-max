/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // The visual tests build into their own folder (see playwright.config.ts),
  // so they never overwrite a build that `next start` is serving
  distDir: process.env.NEXT_DIST_DIR || '.next',
};

module.exports = nextConfig;
