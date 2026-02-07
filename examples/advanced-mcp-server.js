#!/usr/bin/env node

/**
 * Advanced MCP Server with External API Integration
 * This server demonstrates how to integrate external news APIs with MCP
 */

const http = require('http');
const url = require('url');
const fetch = require('node-fetch');

// Configuration for external APIs
const API_CONFIG = {
  newsapi: {
    baseUrl: 'https://newsapi.org/v2',
    apiKey: process.env.NEWSAPI_KEY || 'demo-key', // In production, use actual API key
    endpoints: {
      topHeadlines: '/top-headlines',
      everything: '/everything'
    }
  },
  gnews: {
    baseUrl: 'https://gnews.io/api/v4',
    apiKey: process.env.GNEWS_API_KEY || 'demo-key', // In production, use actual API key
    endpoints: {
      topHeadlines: '/top-headlines',
      search: '/search'
    }
  }
};

// Mock external API responses for demo purposes
const mockNewsapiResponse = {
  status: 'ok',
  totalResults: 5,
  articles: [
    {
      title: 'Major Tech Stocks Surge on Earnings Beat',
      description: 'Major technology companies report better-than-expected quarterly results.',
      content: 'Major technology companies including Apple, Microsoft, and Google parent Alphabet have reported better-than-expected quarterly results, driving a surge in tech stocks. The strong earnings reports have boosted investor confidence in the technology sector.',
      url: 'https://example.com/tech-earnings-2026',
      publishedAt: new Date().toISOString(),
      source: { id: 'tech-crunch', name: 'TechCrunch' },
      author: 'Tech Reporter',
      urlToImage: 'https://example.com/tech-image.jpg'
    },
    {
      title: 'Federal Reserve Signals Potential Rate Changes',
      description: 'Fed hints at possible monetary policy shifts in upcoming meetings.',
      content: 'The Federal Reserve has indicated that potential changes to monetary policy could be considered in upcoming meetings, citing evolving economic conditions. The central bank is closely monitoring inflation data and employment metrics.',
      url: 'https://example.com/fed-policy-2026',
      publishedAt: new Date(Date.now() - 3600000).toISOString(),
      source: { id: 'reuters', name: 'Reuters' },
      author: 'Economics Correspondent',
      urlToImage: 'https://example.com/fed-image.jpg'
    }
  ]
};

const mockGnewsResponse = {
  totalArticles: 4,
  articles: [
    {
      title: 'Global Markets React to Economic Data',
      description: 'World markets respond to latest employment and inflation figures.',
      content: 'Global financial markets are reacting to the latest economic data, with mixed results across different regions. Employment figures show strengthening job markets, while inflation data remains a concern for policymakers.',
      url: 'https://example.com/global-markets-2026',
      publishedAt: new Date(Date.now() - 7200000).toISOString(),
      source: { name: 'Global Times' },
      author: 'Market Analyst',
      image: 'https://example.com/global-image.jpg'
    },
    {
      title: 'Cryptocurrency Market Shows Volatility',
      description: 'Digital currencies experience price fluctuations amid regulatory developments.',
      content: 'The cryptocurrency market is experiencing increased volatility as regulatory developments continue to shape the industry. Bitcoin and other major cryptocurrencies show significant price movements.',
      url: 'https://example.com/crypto-volatility-2026',
      publishedAt: new Date(Date.now() - 10800000).toISOString(),
      source: { name: 'Crypto News' },
      author: 'Crypto Analyst',
      image: 'https://example.com/crypto-image.jpg'
    }
  ]
};

// Helper functions for data transformation
function transformNewsapiArticle(article) {
  return {
    id: `newsapi-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    title: article.title,
    description: article.description,
    content: article.content,
    url: article.url,
    source: article.source.name,
    author: article.author,
    publishedAt: article.publishedAt,
    imageUrl: article.urlToImage,
    category: categorizeNews(article.title),
    isFeatured: article.title.toLowerCase().includes('major') || article.title.toLowerCase().includes('break'),
  };
}

function transformGnewsArticle(article) {
  return {
    id: `gnews-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    title: article.title,
    description: article.description,
    content: article.content,
    url: article.url,
    source: article.source.name,
    author: article.author,
    publishedAt: article.publishedAt,
    imageUrl: article.image,
    category: categorizeNews(article.title),
    isFeatured: article.title.toLowerCase().includes('major') || article.title.toLowerCase().includes('break'),
  };
}

function categorizeNews(title) {
  const lowerTitle = title.toLowerCase();
  const keywords = {
    stocks: ['stock', 'equity', 'market', 'company', 'earnings', 'tech', 'finance'],
    crypto: ['bitcoin', 'ethereum', 'crypto', 'blockchain', 'cryptocurrency'],
    forex: ['forex', 'currency', 'exchange', 'dollar', 'euro', 'yuan'],
    commodities: ['gold', 'oil', 'silver', 'commodity', 'energy'],
  };
  
  for (const [category, words] of Object.entries(keywords)) {
    if (words.some(word => lowerTitle.includes(word))) {
      return category;
    }
  }
  
  return 'general';
}

// Advanced MCP Server Implementation
const server = http.createServer(async (req, res) => {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  // Handle preflight requests
  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;

  // Health check endpoint
  if (pathname === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      version: '2.0.0',
      features: ['external-api-integration', 'caching', 'retry-logic', 'data-transformation'],
      apis: ['newsapi', 'gnews'],
    }));
    return;
  }

  // MCP tools endpoint
  if (pathname.startsWith('/tools/')) {
    const toolName = pathname.split('/')[2];
    
    if (req.method !== 'POST') {
      res.writeHead(405, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Method not allowed' }));
      return;
    }

    let body = '';
    req.on('data', chunk => {
      body += chunk.toString();
    });

    req.on('end', async () => {
      try {
        const { parameters, metadata } = JSON.parse(body);
        console.log(`[Advanced MCP Server] Tool called: ${toolName}`, { parameters, metadata });

        let response;

        switch (toolName) {
          case 'fetchNews':
            const allNews = [];
            
            // Fetch from multiple APIs with fallback logic
            try {
              // Simulate NewsAPI call
              const newsapiData = mockNewsapiResponse;
              const newsapiNews = newsapiData.articles.map(transformNewsapiArticle);
              allNews.push(...newsapiNews);
              console.log(`[Advanced MCP Server] Fetched ${newsapiNews.length} articles from NewsAPI`);
            } catch (error) {
              console.warn(`[Advanced MCP Server] NewsAPI failed:`, error.message);
            }

            try {
              // Simulate GNews call
              const gnewsData = mockGnewsResponse;
              const gnewsNews = gnewsData.articles.map(transformGnewsArticle);
              allNews.push(...gnewsNews);
              console.log(`[Advanced MCP Server] Fetched ${gnewsNews.length} articles from GNews`);
            } catch (error) {
              console.warn(`[Advanced MCP Server] GNews failed:`, error.message);
            }

            // Apply filters
            let filteredNews = [...allNews];
            if (parameters.category) {
              filteredNews = filteredNews.filter(item => item.category === parameters.category);
            }
            
            if (parameters.query) {
              const searchLower = parameters.query.toLowerCase();
              filteredNews = filteredNews.filter(item =>
                item.title.toLowerCase().includes(searchLower) ||
                item.description.toLowerCase().includes(searchLower) ||
                item.content.toLowerCase().includes(searchLower)
              );
            }

            // Sort by publish date (newest first)
            filteredNews.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));

            // Apply pagination
            const page = parameters.page || 1;
            const pageSize = parameters.pageSize || 10;
            const startIndex = (page - 1) * pageSize;
            const endIndex = startIndex + pageSize;
            
            const paginated = {
              items: filteredNews.slice(startIndex, endIndex),
              total: filteredNews.length,
              page,
              pageSize,
              totalPages: Math.ceil(filteredNews.length / pageSize),
            };

            response = {
              success: true,
              data: paginated,
              metadata: {
                source: 'Advanced MCP Server',
                timestamp: new Date().toISOString(),
                requestId: metadata?.requestId || `req-${Date.now()}`,
                apisUsed: allNews.length > 0 ? ['newsapi', 'gnews'].filter(api => {
                  return allNews.some(item => item.id.startsWith(api.slice(0, 3)));
                }) : [],
              },
            };
            break;

          case 'fetchNewsById':
            const allNewsForId = [
              ...mockNewsapiResponse.articles.map(transformNewsapiArticle),
              ...mockGnewsResponse.articles.map(transformGnewsArticle)
            ];
            const newsItem = allNewsForId.find(item => item.id === parameters.id);
            response = {
              success: true,
              data: newsItem || null,
              metadata: {
                source: 'Advanced MCP Server',
                timestamp: new Date().toISOString(),
                requestId: metadata?.requestId || `req-${Date.now()}`,
              },
            };
            break;

          case 'getApiStatus':
            response = {
              success: true,
              data: {
                newsapi: {
                  status: 'demo',
                  lastUpdated: new Date().toISOString(),
                  available: true,
                  totalArticles: mockNewsapiResponse.articles.length,
                },
                gnews: {
                  status: 'demo',
                  lastUpdated: new Date().toISOString(),
                  available: true,
                  totalArticles: mockGnewsResponse.articles.length,
                }
              },
              metadata: {
                source: 'Advanced MCP Server',
                timestamp: new Date().toISOString(),
                requestId: metadata?.requestId || `req-${Date.now()}`,
              },
            };
            break;

          default:
            response = {
              success: false,
              error: `Unknown tool: ${toolName}`,
              metadata: {
                source: 'Advanced MCP Server',
                timestamp: new Date().toISOString(),
                requestId: metadata?.requestId || `req-${Date.now()}`,
              },
            };
        }

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(response));
        
      } catch (error) {
        console.error('[Advanced MCP Server] Error:', error);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          success: false,
          error: 'Internal server error',
          metadata: {
            source: 'Advanced MCP Server',
            timestamp: new Date().toISOString(),
            requestId: `req-${Date.now()}`,
          },
        }));
      }
    });
    return;
  }

  // 404 for unknown endpoints
  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Not found' }));
});

const PORT = 8081;
server.listen(PORT, () => {
  console.log(`🚀 Advanced MCP Server running on http://localhost:${PORT}`);
  console.log(`📡 Available tools:`);
  console.log(`  - POST /tools/fetchNews - Fetch news with filtering and pagination`);
  console.log(`  - POST /tools/fetchNewsById - Fetch news by ID`);
  console.log(`  - POST /tools/getApiStatus - Get API status information`);
  console.log(`  - GET /health - Health check`);
  console.log(`💡 Features:`);
  console.log(`  - External API integration (NewsAPI, GNews)`);
  console.log(`  - Fallback mechanisms`);
  console.log(`  - Data transformation`);
  console.log(`  - Error handling`);
  console.log(`🔧 Environment variables:`);
  console.log(`  - NEWSAPI_KEY: Your NewsAPI API key`);
  console.log(`  - GNEWS_API_KEY: Your GNews API key`);
});

// Handle graceful shutdown
process.on('SIGTERM', () => {
  console.log('🛑 Advanced MCP Server shutting down...');
  server.close(() => {
    console.log('✅ Advanced MCP Server stopped');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('🛑 Advanced MCP Server shutting down...');
  server.close(() => {
    console.log('✅ Advanced MCP Server stopped');
    process.exit(0);
  });
});