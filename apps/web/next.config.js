const path = require('path');

/** @type {import('next').NextConfig} */
const nextConfig = {
  distDir: process.env.NEXT_DIST_DIR || '.next',
  outputFileTracingRoot: path.join(__dirname, '../../'),
  transpilePackages: ['@thezar/shared', '@thezar/types', '@thezar/validation'],
  images: {
    unoptimized: true,
  },
};

module.exports = nextConfig;
