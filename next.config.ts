/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    unoptimized: true,
    domains: ["storage.googleapis.com"]
  },
};

module.exports = nextConfig;
