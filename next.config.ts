import type { NextConfig } from 'next';

// Report-only until Phase 8 decides between nonces and hashes (docs/ARCHITECTURE.md §10.3). Production only, so
// development tooling is not flagged. 'wasm-unsafe-eval' is required later by the KTX2 and meshopt decoders.
const contentSecurityPolicy = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' https://challenges.cloudflare.com https://*.posthog.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self' https://challenges.cloudflare.com https://*.amazonaws.com https://*.posthog.com",
  'frame-src https://challenges.cloudflare.com',
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

const nextConfig: NextConfig = {
  output: 'standalone',
  devIndicators: false,
  async redirects() {
    return [
      { source: '/home', destination: '/', permanent: false },
      // D1: HackNSUT registers on its own website; the internal form is never used for it.
      { source: '/register/hacknsut', destination: '/hacknsut', permanent: false },
    ];
  },
  async headers() {
    const securityHeaders = [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'X-Frame-Options', value: 'DENY' },
      { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), browsing-topics=()' },
      { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
      ...(process.env.NODE_ENV === 'production' ? [{ key: 'Content-Security-Policy-Report-Only', value: contentSecurityPolicy }] : []),
    ];
    return [
      { source: '/:path*', headers: securityHeaders },
      // 3D assets and stills carry a version in their filename (docs/ARCHITECTURE.md §6.7), so they are immutable.
      { source: '/scene/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
    ];
  },
};

export default nextConfig;
