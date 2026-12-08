import type { NextConfig } from 'next';
import urlRedirects from './data/url-redirects.json';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  trailingSlash: true,
  async redirects() {
    // Historical URL migration (2026-12): golf carts moved /golf-carts/ -> /shop/,
    // and parts & accessories moved /shop/ -> /parts-and-accessories/.
    // The golf-carts side is a safe wildcard since that path no longer resolves to
    // any live route. The old /shop/ (accessories) side must be explicit, literal
    // paths only, since /shop/ is now the live golf-cart catalog and a wildcard
    // there would redirect real traffic away from it.
    return [
      {
        source: urlRedirects.golfCartsWildcard.source,
        destination: urlRedirects.golfCartsWildcard.destination,
        permanent: true,
      },
      ...urlRedirects.shopExplicit.map((r: { source: string; destination: string }) => ({
        source: r.source,
        destination: r.destination,
        permanent: true,
      })),
    ];
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: false,
  },
  images: {
    dangerouslyAllowSVG: true,
    contentDispositionType: 'attachment',
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [390, 640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'picsum.photos',
        port: '',
        pathname: '/**',
      },
    ],
  },
  output: 'standalone',
  transpilePackages: ['motion'],
  webpack: (config, { dev }) => {
    if (dev && process.env.DISABLE_HMR === 'true') {
      config.watchOptions = {
        ignored: /.*/,
      };
    }
    return config;
  },
};

export default nextConfig;
