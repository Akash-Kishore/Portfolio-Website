import type { NextConfig } from 'next';

const config: NextConfig = {
  devIndicators: false,
  turbopack: { root: __dirname },
  // Old addresses that now live on the home page.
  redirects: async () => [
    { source: '/work', destination: '/#projects', permanent: false },
    { source: '/about', destination: '/', permanent: false },
  ],
};

export default config;
