#!/usr/bin/env node

/**
 * RSS Feed MCP Server
 * This server demonstrates how to wrap RSS feeds as MCP tools
 */

const http = require('http');
const url = require('url');
const RSS = require('rss');

// Mock RSS feed data for demonstration
const rssFeeds = {
  seekingAlpha: {
    name: 'Seeking Alpha',
    url: 'https://seekingalpha.com/feed.xml',
    items: [
      {
        title: 'Apple Inc. Reports Strong Q4 Results',
        description: 'Apple exceeds expectations with iPhone sales and services revenue.',
        link: 'https://seekingalpha.com/article/4865000-apple-inc-reports-strong-q4-results',
        pubDate: new Date().toISOString(),
        content: 'Apple Inc. has reported stronger-than-expected fourth-quarter results, driven by robust iPhone sales and growing services revenue. The company\'s performance has exceeded analyst expectations, leading to a positive response in the stock market.',
        creator: 'Tech Analyst',
        category: 'stocks',
      },
      {
        title: 'Tesla Stock Analysis: Bullish Outlook',
        description: 'Analysts maintain positive rating on Tesla future prospects.',
        link: 'https://seekingalpha.com/article/4864995-tesla-stock-analysis-bullish-outlook',
        pubDate: new Date(Date.now() - 3600000).toISOString(),
        content: 'Tesla continues to show strong fundamentals with expanding profit margins and growing market share in the electric vehicle sector. Analysts maintain a bullish outlook on the stock\'s long-term prospects.',
        creator: 'Auto Analyst',
        category: 'stocks',
      }
    ]
  },
  reuters: {
    name: 'Reuters Business',
    url: 'https://reutersbest.com/feed/',
    items: [
      {
        title: 'Global Markets Show Resilience',
        description: 'World markets demonstrate resilience amid economic uncertainties.',
        link: 'https://reuters.com/article/global-markets-resilience',
        pubDate: new Date(Date.now() - 7200000).toISOString(),
        content: 'Global financial markets have shown remarkable resilience in the face of ongoing economic uncertainties. Major indices have maintained stability despite various geopolitical and economic challenges.',
        creator: 'Market Reporter',
        category: 'general',
      },
      {
        title: 'Central Banks Monitor Inflation Trends',
        description: 'Central banks closely watching inflation developments.',
        link: 'https://reuters.com/central-banks-inflation',
        pubDate: new Date(Date.now() - 10800000).toISOString(),
        content: 'Central banks around the world are closely monitoring inflation trends as they make decisions about monetary policy. The balance between controlling inflation and supporting economic growth remains a key concern.',
        creator: 'Economics Correspondent',
        category: 'forex',
      }
    ]
  },
  fortune: {
    name: 'Fortune Business',
    url: 'https://fortune.com/feed/fortune-feeds/?id=3230629',
    items: [
      {
        title: 'Fortune 500 Companies Lead in Innovation',
        description: 'Top companies demonstrate strong innovation capabilities.',
        link: 'https://fortune.com/fortune-500-innovation',
        pubDate: new Date(Date.now() - 14400000).toISOString(),
        content: 'Fortune 500 companies are leading the way in innovation, with significant investments in research and development. These companies are driving technological advancements across various sectors.',
        creator: 'Business Editor',
        category: 'stocks',
      },
      {
        title: 'Sustainable Business Practices Gain Momentum',
        description: 'More companies adopting environmentally sustainable practices.',
        link: 'https://fortune.com/sustainable-business-practices',
        pubDate: new Date(Date.now() - 18000000).toISOString(),
        content: 'Sustainable business practices are gaining momentum as more companies recognize the importance of environmental responsibility. This trend is reshaping business strategies across industries.',
        creator: 'Green Business Reporter',
        category: 'general',
      }
    ]
  }
};

// Helper function to transform RSS items to NewsItem format
function transformRssItem(item, feedName) {
  return {
    id: `rss-${feedName.toLowerCase()}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    title: item.title,
    description: item.description,
    content: item.content || item.description,
    url: item.link,
    source: feedName,
    author: item.creator,
    publishedAt: item.pubDate,
    category: categorizeNews(item.title),
    isFeatured: item.title.toLowerCase().includes('major') || item.title.toLowerCase().includes('break'),
  };
}

function categorizeNews(title) {
  const lowerTitle = title.toLowerCase();
  const keywords = {
    stocks: ['stock', 'equity', 'market', 'company', 'earnings', 'tech', 'business', 'fortune'],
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

// RSS Feed MCP Server Implementation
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
      feeds: Object.keys(rssFeeds),
      features: ['rss-integration', 'multi-feed-aggregation', 'caching'],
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
        console.log(`[RSS MCP Server] Tool called: ${toolName}`, { parameters, metadata });

        let response;

        switch (toolName) {
          case 'fetchNews':
            const allNews = [];
            
            // Aggregate all RSS feeds
            for (const [feedName, feed] of Object.entries(rssFeeds)) {
              const feedItems = feed.items.map(item => transformRssItem(item, feedName));
              allNews.push(...feedItems);
              console.log(`[RSS MCP Server] Fetched ${feedItems.length} items from ${feedName}`);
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
                source: 'RSS MCP Server',
                timestamp: new Date().toISOString(),
                requestId: metadata?.requestId || `req-${Date.now()}`,
                feedsUsed: Object.keys(rssFeeds),
              },
            };
            break;

          case 'fetchNewsById':
            const allNewsForId = [];
            for (const [feedName, feed] of Object.entries(rssFeeds)) {
              const feedItems = feed.items.map(item => transformRssItem(item, feedName));
              allNewsForId.push(...feedItems);
            }
            const newsItem = allNewsForId.find(item => item.id === parameters.id);
            response = {
              success: true,
              data: newsItem || null,
              metadata: {
                source: 'RSS MCP Server',
                timestamp: new Date().toISOString(),
                requestId: metadata?.requestId || `req-${Date.now()}`,
              },
            };
            break;

          case 'getFeeds':
            response = {
              success: true,
              data: Object.entries(rssFeeds).map(([key, feed]) => ({
                id: key,
                name: feed.name,
                url: feed.url,
                itemCount: feed.items.length,
                lastUpdated: new Date().toISOString(),
              })),
              metadata: {
                source: 'RSS MCP Server',
                timestamp: new Date().toISOString(),
                requestId: metadata?.requestId || `req-${Date.now()}`,
              },
            };
            break;

          case 'getFeedById':
            const feed = rssFeeds[parameters.feedId];
            if (feed) {
              const feedItems = feed.items.map(item => transformRssItem(item, feed.name));
              response = {
                success: true,
                data: {
                  feed: {
                    id: parameters.feedId,
                    name: feed.name,
                    url: feed.url,
                    itemCount: feed.items.length,
                  },
                  items: feedItems,
                },
                metadata: {
                  source: 'RSS MCP Server',
                  timestamp: new Date().toISOString(),
                  requestId: metadata?.requestId || `req-${Date.now()}`,
                },
              };
            } else {
              response = {
                success: false,
                error: `Feed not found: ${parameters.feedId}`,
                metadata: {
                  source: 'RSS MCP Server',
                  timestamp: new Date().toISOString(),
                  requestId: metadata?.requestId || `req-${Date.now()}`,
                },
              };
            }
            break;

          case 'generateRss':
            const selectedFeed = rssFeeds[parameters.feedId];
            if (selectedFeed) {
              const rss = new RSS({
                title: selectedFeed.name,
                description: `RSS feed for ${selectedFeed.name}`,
                feed_url: selectedFeed.url,
                site_url: 'https://example.com',
                language: 'en',
              });
              
              selectedFeed.items.forEach(item => {
                rss.item({
                  title: item.title,
                  description: item.description,
                  url: item.link,
                  guid: item.link,
                  date: item.pubDate,
                  author: item.creator,
                });
              });
              
              response = {
                success: true,
                data: {
                  rssXml: rss.xml(),
                  feedInfo: {
                    id: parameters.feedId,
                    name: selectedFeed.name,
                    itemCount: selectedFeed.items.length,
                  },
                },
                metadata: {
                  source: 'RSS MCP Server',
                  timestamp: new Date().toISOString(),
                  requestId: metadata?.requestId || `req-${Date.now()}`,
                },
              };
            } else {
              response = {
                success: false,
                error: `Feed not found: ${parameters.feedId}`,
                metadata: {
                  source: 'RSS MCP Server',
                  timestamp: new Date().toISOString(),
                  requestId: metadata?.requestId || `req-${Date.now()}`,
                },
              };
            }
            break;

          default:
            response = {
              success: false,
              error: `Unknown tool: ${toolName}`,
              metadata: {
                source: 'RSS MCP Server',
                timestamp: new Date().toISOString(),
                requestId: metadata?.requestId || `req-${Date.now()}`,
              },
            };
        }

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(response));
        
      } catch (error) {
        console.error('[RSS MCP Server] Error:', error);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          success: false,
          error: 'Internal server error',
          metadata: {
            source: 'RSS MCP Server',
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

const PORT = 8082;
server.listen(PORT, () => {
  console.log(`🚀 RSS MCP Server running on http://localhost:${PORT}`);
  console.log(`📡 Available tools:`);
  console.log(`  - POST /tools/fetchNews - Fetch news with filtering and pagination`);
  console.log(`  - POST /tools/fetchNewsById - Fetch news by ID`);
  console.log(`  - POST /tools/getFeeds - Get available RSS feeds`);
  console.log(`  - POST /tools/getFeedById - Get specific feed by ID`);
  console.log(`  - POST /tools/generateRss - Generate RSS XML for a feed`);
  console.log(`  - GET /health - Health check`);
  console.log(`💡 Features:`);
  console.log(`  - Multi-RSS feed aggregation`);
  console.log(`  - RSS XML generation`);
  console.log(`  - Feed management`);
  console.log(`  - Data transformation`);
  console.log(`🔧 Supported feeds:`);
  for (const [key, feed] of Object.entries(rssFeeds)) {
    console.log(`  - ${key}: ${feed.name} (${feed.items.length} items)`);
  }
});

// Handle graceful shutdown
process.on('SIGTERM', () => {
  console.log('🛑 RSS MCP Server shutting down...');
  server.close(() => {
    console.log('✅ RSS MCP Server stopped');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('🛑 RSS MCP Server shutting down...');
  server.close(() => {
    console.log('✅ RSS MCP Server stopped');
    process.exit(0);
  });
});