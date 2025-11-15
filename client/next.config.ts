import type { NextConfig } from 'next';

const apiProxyTarget = (process.env.API_PROXY_TARGET || 'http://localhost:3001').replace(/\/$/, '');
const isDevelopment = process.env.NODE_ENV === 'development';
const isProduction = process.env.NODE_ENV === 'production';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  
  // Production optimizasyonları
  output: 'standalone', // Standalone build - daha küçük ve hızlı
  compress: true, // Gzip compression
  
  // External packages for server components
  serverExternalPackages: [
    '@prisma/client',
    'bcrypt',
    'exceljs',
    'pdfmake',
  ],
  
  // Experimental optimizasyonlar
  experimental: {
    // Package import optimizasyonu - tree-shaking için kritik
    optimizePackageImports: [
      '@mui/material',
      '@mui/icons-material',
      '@mui/x-data-grid',
      'lodash',
      'date-fns',
      'recharts',
    ],
  },
  
  // Modularize imports - ağaç sarsma için
  modularizeImports: {
    '@mui/material': {
      transform: '@mui/material/{{member}}',
    },
    '@mui/icons-material': {
      transform: '@mui/icons-material/{{member}}',
      skipDefaultConversion: true,
    },
    'lodash': {
      transform: 'lodash/{{member}}',
    },
  },
  
  // Compiler optimizasyonları
  compiler: {
    removeConsole: isProduction ? { exclude: ['error', 'warn'] } : false,
    emotion: {
      // Emotion SSR için
      sourceMap: isDevelopment,
      autoLabel: 'dev-only',
      labelFormat: '[local]',
    },
  },
  
  // TypeScript
  typescript: {
    ignoreBuildErrors: false,
  },
  
  // Turbopack config (Next.js 16 default)
  turbopack: {},
  
  // Images optimizasyonu
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 60,
  },
  
  // Headers - cache ve gzip
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on',
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
        ],
      },
      {
        source: '/_next/static/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/_next/image/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
    ];
  },
  
  // Developer modu ayarları
  ...(isDevelopment && {
    onDemandEntries: {
      maxInactiveAge: 60 * 1000,
      pagesBufferLength: 5,
    },
  }),
  
  // Webpack ayarları - sadece --webpack flag'i ile
  webpack: (config, { dev, isServer }) => {
    if (dev) {
      if (!isServer) {
        config.devtool = 'eval-cheap-module-source-map';
      }
      
      if (!config.cache) {
        config.cache = {
          type: 'filesystem',
          buildDependencies: {
            config: [__filename],
          },
        };
      }
      
      if (config.resolve) {
        config.resolve.symlinks = false;
        if (!config.resolve.cacheWithContext) {
          config.resolve.cacheWithContext = false;
        }
      }
      
      if (!isServer && !config.watchOptions) {
        config.watchOptions = {
          poll: false,
          aggregateTimeout: 300,
          ignored: [
            '**/node_modules/**',
            '**/.git/**',
            '**/.next/**',
            '**/dist/**',
            '**/build/**',
          ],
        };
      }
    }
    
    return config;
  },
  
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${apiProxyTarget}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;

