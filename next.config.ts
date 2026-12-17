import type { NextConfig } from 'next';

const assetUrl = process.env.NEXT_PUBLIC_ASSET_URL || 'http://127.0.0.1:4000';
const apiUrl = process.env.API_INTERNAL_URL || 'http://127.0.0.1:4000';

function remotePattern(raw: string, pathname: string) {
  const url = new URL(raw);
  return {
    protocol: url.protocol.replace(':', '') as 'http' | 'https',
    hostname: url.hostname,
    ...(url.port ? { port: url.port } : {}),
    pathname,
  };
}

const nextConfig: NextConfig = {
  output: 'standalone',
  poweredByHeader: false,
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      { protocol: 'https', hostname: 'images.unsplash.com', pathname: '/**' },
      remotePattern(assetUrl, '/uploads/**'),
    ],
  },
  async rewrites() {
    return [
      { source: '/api/:path*', destination: `${apiUrl}/api/:path*` },
      { source: '/uploads/:path*', destination: `${apiUrl}/uploads/:path*` },
    ];
  },
};

export default nextConfig;
