/** @type {import('next').NextConfig} */
const nextConfig = {
  // Principle #3: Standalone output enables rapid scale-out on AWS EC2 & Golden AMI
  output: 'standalone',
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com',
      },
      {
        protocol: 'https',
        hostname: '*.amazonaws.com',
      },
    ],
  },
  // Disable x-powered-by header for production security
  poweredByHeader: false,
};

export default nextConfig;
