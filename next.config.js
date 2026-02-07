/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  compress: true,
  productionBrowserSourceMaps: false,
  swcMinify: true,
  poweredByHeader: false,
  env: {
    NEXT_PUBLIC_APP_TITLE: process.env.NEXT_PUBLIC_APP_TITLE || '财经新闻聚合',
    NEXT_PUBLIC_APP_DESCRIPTION: process.env.NEXT_PUBLIC_APP_DESCRIPTION || '基于 Next.js 15 构建的财经新闻聚合平台',
    NEXT_PUBLIC_APP_ENV: process.env.NEXT_PUBLIC_APP_ENV || 'development',
    NEXT_PUBLIC_MONITORING_ENABLED: process.env.NEXT_PUBLIC_MONITORING_ENABLED === 'true',
    MONITORING_CHECK_INTERVAL: parseInt(process.env.MONITORING_CHECK_INTERVAL || '60000', 10),
    MONITORING_TIMEOUT: parseInt(process.env.MONITORING_TIMEOUT || '10000', 10),
    NEXT_PUBLIC_CACHE_ENABLED: process.env.NEXT_PUBLIC_CACHE_ENABLED !== 'false',
    CACHE_EXPIRY_SECONDS: parseInt(process.env.CACHE_EXPIRY_SECONDS || '300', 10),
    NEXT_PUBLIC_DEFAULT_DATA_SOURCE: process.env.NEXT_PUBLIC_DEFAULT_DATA_SOURCE || 'rss',
    NEXT_PUBLIC_MCP_ENABLED: process.env.NEXT_PUBLIC_MCP_ENABLED === 'true',
    NEXT_PUBLIC_MCP_SERVER_URL: process.env.MEXT_PUBLIC_MCP_SERVER_URL || '',
    NEXT_PUBLIC_RSS_ENABLED: process.env.NEXT_PUBLIC_RSS_ENABLED !== 'false',
    NEXT_PUBLIC_MOCK_ENABLED: process.env.NEXT_PUBLIC_MOCK_ENABLED === 'true',
    NEXT_PUBLIC_DARK_MODE_ENABLED: process.env.NEXT_PUBLIC_DARK_MODE_ENABLED === 'true',
    NEXT_PUBLIC_DEFAULT_THEME: process.env.NEXT_PUBLIC_DEFAULT_THEME || 'system',
    NEXT_PUBLIC_CORS_ENABLED: process.env.NEXT_PUBLIC_CORS_ENABLED === 'true',
  },
  images: {
    domains: [],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
    formats: ['image/webp', 'image/avif'],
    deviceSizes: [640, 750, 828, 1080, 1200],
    minimumCacheTTL: 60,
  },
  logging: {
    fetches: {
      enabled: process.env.NEXT_PUBLIC_APP_ENV === 'development',
    },
  },
};

// 记录加载的配置
if (process.env.NEXT_PUBLIC_MONITORING_ENABLED === 'true') {
  console.log('[Config] Monitoring enabled');
  console.log(`[Config] MCP Server URL: ${process.env.MCP_SERVER_URL || 'Not configured'}`);
  console.log(`[Config] Default Data Source: ${process.env.NEXT_PUBLIC_DEFAULT_DATA_SOURCE}`);
}

module.exports = nextConfig;
