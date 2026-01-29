/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '*.stripe.com', pathname: '/**' },
    ],
  },
};

module.exports = nextConfig;
