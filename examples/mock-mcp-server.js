#!/usr/bin/env node

/**
 * Simple Mock MCP Server for Testing
 * This server simulates an MCP data source for the finance news aggregator
 */

const http = require('http');
const url = require('url');

// Mock news data
const mockNews = [
  {
    id: 'mcp-1',
    title: 'Test MCP News: Market Rally Continues',
    description: 'The stock market showed strong performance today with major indices reaching new highs.',
    content: 'Major stock indices advanced significantly today, driven by positive economic data and strong corporate earnings. Technology stocks led the gains, with the Nasdaq Composite rising by 2.3%. Analysts attribute the rally to better-than-expected job numbers and optimistic forward guidance from several key companies.',
    url: 'https://example.com/mcp-news-1',
    source: 'MCP Test Server',
    author: 'MCP Reporter',
    publishedAt: new Date().toISOString(),
    imageUrl: 'https://example.com/mcp-image-1.jpg',
    category: 'stocks',
    isFeatured: true,
  },
  {
    id: 'mcp-2',
    title: 'Bitcoin Reaches New All-Time High',
    description: 'Bitcoin surges past previous records as institutional adoption increases.',
    content: 'Bitcoin has reached a new all-time high, surpassing $50,000 for the first time since 2021. The surge comes as major financial institutions continue to adopt cryptocurrency products and services. Experts believe this momentum could continue as more traditional investment vehicles enter the market.',
    url: 'https://example.com/mcp-news-2',
    source: 'MCP Test Server',
    author: 'Crypto Analyst',
    publishedAt: new Date(Date.now() - 3600000).toISOString(),
    imageUrl: 'https://example.com/mcp-image-2.jpg',
    category: 'crypto',
    isFeatured: true,
  },
  {
    id: 'mcp-3',
    title: 'Federal Reserve Holds Interest Rates Steady',
    description: 'Fed maintains current interest rates amid ongoing economic uncertainty.',
    content: 'The Federal Reserve has decided to maintain current interest rates at the latest meeting, citing ongoing economic uncertainty and the need to monitor inflation trends. The decision was widely expected by economists, who noted that the central bank is taking a cautious approach to monetary policy.',
    url: 'https://example.com/mcp-news-3',
    source: 'MCP Test Server',
    author: 'Economic Correspondent',
    publishedAt: new Date(Date.now() - 7200000).toISOString(),
    imageUrl: 'https://example.com/mcp-image-3.jpg',
    category: 'forex',
    isFeatured: false,
  },
  {
    id: 'mcp-4',
    title: 'Gold Prices Surge on Safe-Haven Demand',
    description: 'Gold prices increase as investors seek safe-haven assets amid market volatility.',
    content: 'Gold prices have surged to multi-month highs as investors increasingly turn to precious metals as safe-haven assets. The precious metal has benefited from market volatility and concerns about inflation. Analysts suggest that gold could continue to perform well if economic uncertainty persists.',
    url: 'https://example.com/mcp-news-4',
    source: 'MCP Test Server',
    author: 'Commodities Analyst',
    publishedAt: new Date(Date.now() - 10800000).toISOString(),
    imageUrl: 'https://example.com/mcp-image-4.jpg',
    category: 'commodities',
    isFeatured: false,
  },
  {
    id: 'mcp-5',
    title: 'Global Markets Show Mixed Performance',
    description: 'Markets around the world show mixed signals as investors assess various economic factors.',
    content: 'Global financial markets are showing mixed performance today, with Asian markets mostly higher, European markets mixed, and US futures pointing to a flat open. Investors are carefully assessing various economic indicators, including inflation data, employment reports, and central bank communications.',
    url: 'https://example.com/mcp-news-5',
    source: 'MCP Test Server',
    author: 'Global Markets Reporter',
    publishedAt: new Date(Date.now() - 14400000).toISOString(),
    imageUrl: 'https://example.com/mcp-image-5.jpg',
    category: 'general',
    isFeatured: false,
  },
];

// Helper function to filter news by category
function filterByCategory(news, category) {
  if (!category || category === 'all') return news;
  return news.filter(item => item.category === category);
}

// Helper function to search news
function searchNews(news, query) {
  if (!query) return news;
  const searchLower = query.toLowerCase();
  return news.filter(item =>
    item.title.toLowerCase().includes(searchLower) ||
    item.description.toLowerCase().includes(searchLower) ||
    item.content.toLowerCase().includes(searchLower)
  );
}

// Helper function to paginate results
function paginateNews(news, page = 1, pageSize = 10) {
  const startIndex = (page - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  return {
    items: news.slice(startIndex, endIndex),
    total: news.length,
    page,
    pageSize,
    totalPages: Math.ceil(news.length / pageSize),
  };
}

// MCP Server Implementation
const server = http.createServer((req, res) => {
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
      version: '1.0.0',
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

    req.on('end', () => {
      try {
        const { parameters, metadata } = JSON.parse(body);
        console.log(`[MCP Server] Tool called: ${toolName}`, { parameters, metadata });

        let response;

        switch (toolName) {
          case 'fetchNews':
            let filteredNews = [...mockNews];
            
            // Apply filters
            if (parameters.category) {
              filteredNews = filterByCategory(filteredNews, parameters.category);
            }
            
            if (parameters.query) {
              filteredNews = searchNews(filteredNews, parameters.query);
            }

            // Apply pagination
            const page = parameters.page || 1;
            const pageSize = parameters.pageSize || 10;
            const paginated = paginateNews(filteredNews, page, pageSize);

            response = {
              success: true,
              data: paginated,
              metadata: {
                source: 'MCP Test Server',
                timestamp: new Date().toISOString(),
                requestId: metadata?.requestId || `req-${Date.now()}`,
              },
            };
            break;

          case 'fetchNewsById':
            const newsItem = mockNews.find(item => item.id === parameters.id);
            response = {
              success: true,
              data: newsItem || null,
              metadata: {
                source: 'MCP Test Server',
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
                source: 'MCP Test Server',
                timestamp: new Date().toISOString(),
                requestId: metadata?.requestId || `req-${Date.now()}`,
              },
            };
        }

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(response));
        
      } catch (error) {
        console.error('[MCP Server] Error:', error);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          success: false,
          error: 'Internal server error',
          metadata: {
            source: 'MCP Test Server',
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

const PORT = 8080;
server.listen(PORT, () => {
  console.log(`🚀 Mock MCP Server running on http://localhost:${PORT}`);
  console.log(`📡 Available tools:`);
  console.log(`  - POST /tools/fetchNews - Fetch news with filtering and pagination`);
  console.log(`  - POST /tools/fetchNewsById - Fetch news by ID`);
  console.log(`  - GET /health - Health check`);
  console.log(`💡 Test the server with curl:`);
  console.log(`  curl -X POST http://localhost:${PORT}/tools/fetchNews -H "Content-Type: application/json" -d '{"parameters": {}}'`);
});

// Handle graceful shutdown
process.on('SIGTERM', () => {
  console.log('🛑 Mock MCP Server shutting down...');
  server.close(() => {
    console.log('✅ Mock MCP Server stopped');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('🛑 Mock MCP Server shutting down...');
  server.close(() => {
    console.log('✅ Mock MCP Server stopped');
    process.exit(0);
  });
});