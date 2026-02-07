# MCP Server Examples

This directory contains example MCP (Model Context Protocol) server implementations that can be used with the Finance News Aggregator.

## Overview

The Finance News Aggregator supports MCP as a primary data source, allowing for flexible integration of various external data sources. These examples demonstrate different approaches to MCP server implementation:

1. **Basic Mock Server** (`mock-mcp-server.js`) - Simple testing server
2. **Advanced API Server** (`advanced-mcp-server.js`) - External API integration
3. **RSS Feed Server** (`rss-mcp-server.js`) - RSS feed aggregation

## Quick Start

### 1. Basic Mock Server

The simplest implementation for testing and development:

```bash
# Start the mock server
node examples/mock-mcp-server.js

# Test the server
curl -X POST http://localhost:8080/tools/fetchNews -H "Content-Type: application/json" -d '{"parameters": {}}'
```

**Features:**
- Mock news data
- Basic filtering (category, search)
- Pagination support
- Health check endpoint

### 2. Advanced API Server

Demonstrates integration with external news APIs:

```bash
# Start the advanced server
node examples/advanced-mcp-server.js

# Test the server
curl -X POST http://localhost:8081/tools/fetchNews -H "Content-Type: application/json" -d '{"parameters": {}}'
```

**Features:**
- External API integration (NewsAPI, GNews)
- Fallback mechanisms
- Data transformation
- API status monitoring
- Error handling

### 3. RSS Feed Server

Wraps RSS feeds as MCP tools:

```bash
# Start the RSS server
node examples/rss-mcp-server.js

# Test the server
curl -X POST http://localhost:8082/tools/fetchNews -H "Content-Type: application/json" -d '{"parameters": {}}'
```

**Features:**
- Multi-RSS feed aggregation
- RSS XML generation
- Feed management
- Data transformation

## Configuration

### Environment Variables

Some servers support environment variables for configuration:

```bash
# For Advanced MCP Server
export NEWSAPI_KEY=your_newsapi_key
export GNEWS_API_KEY=your_gnews_key

# For RSS MCP Server
export RSS_REFRESH_INTERVAL=300  # 5 minutes
```

### MCP Configuration in News Aggregator

To use any of these servers with the Finance News Aggregator, update the MCP configuration in `lib/api.ts`:

```typescript
{
  type: 'mcp',
  enabled: true,
  priority: 1,
  options: {
    serverUrl: 'http://localhost:8080', // Change to your server port
    apiKey: '', // Optional API key
    tools: [
      {
        name: 'fetchNews',
        description: '获取新闻列表',
        inputSchema: {
          type: 'object',
          properties: {
            category: { type: 'string' },
            query: { type: 'string' },
            page: { type: 'number' },
            pageSize: { type: 'number' },
          },
        },
      },
      {
        name: 'fetchNewsById',
        description: '根据ID获取新闻详情',
        inputSchema: {
          type: 'object',
          properties: {
            id: { type: 'string' },
          },
        },
      },
    ],
    timeout: 10000,
    retryCount: 3,
  },
},
```

## API Reference

### Common Tools

All servers implement these core tools:

#### `fetchNews`
Fetch news articles with filtering and pagination.

**Parameters:**
- `category` (string, optional): Filter by category (stocks, crypto, forex, commodities, general)
- `query` (string, optional): Search query
- `page` (number, optional): Page number (default: 1)
- `pageSize` (number, optional): Items per page (default: 10)

**Response:**
```json
{
  "success": true,
  "data": {
    "items": [],
    "total": 100,
    "page": 1,
    "pageSize": 10,
    "totalPages": 10
  },
  "metadata": {
    "source": "Server Name",
    "timestamp": "2026-02-02T10:00:00.000Z",
    "requestId": "req-123456"
  }
}
```

#### `fetchNewsById`
Fetch a specific news article by ID.

**Parameters:**
- `id` (string, required): Article ID

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "article-id",
    "title": "Article Title",
    "description": "Article description",
    "content": "Full article content",
    "url": "https://example.com/article",
    "source": "Source Name",
    "author": "Author Name",
    "publishedAt": "2026-02-02T10:00:00.000Z",
    "imageUrl": "https://example.com/image.jpg",
    "category": "stocks",
    "isFeatured": true
  },
  "metadata": {
    "source": "Server Name",
    "timestamp": "2026-02-02T10:00:00.000Z",
    "requestId": "req-123456"
  }
}
```

### Server-Specific Tools

#### Advanced MCP Server
- `getApiStatus`: Get status information about external APIs

#### RSS MCP Server
- `getFeeds`: List available RSS feeds
- `getFeedById`: Get specific feed by ID
- `generateRss`: Generate RSS XML for a feed

### Health Check

All servers provide a health check endpoint:

```bash
curl http://localhost:PORT/health
```

**Response:**
```json
{
  "status": "healthy",
  "timestamp": "2026-02-02T10:00:00.000Z",
  "version": "1.0.0"
}
```

## Error Handling

Servers implement consistent error responses:

```json
{
  "success": false,
  "error": "Error message",
  "metadata": {
    "source": "Server Name",
    "timestamp": "2026-02-02T10:00:00.000Z",
    "requestId": "req-123456"
  }
}
```

## Integration with Finance News Aggregator

1. **Start your chosen MCP server**
2. **Update the MCP configuration** in `lib/api.ts`
3. **Enable the MCP data source** by setting `enabled: true`
4. **Test the integration** using the API endpoints

### Testing the Integration

```bash
# Test the news API
curl "http://localhost:3002/api/news"

# Test with category filter
curl "http://localhost:3002/api/news?category=stocks"

# Test with search
curl "http://localhost:3002/api/news?query=Bitcoin"

# Test individual article
curl "http://localhost:3002/api/news/article-id"
```

## Development Tips

### Adding New Tools

To add a new tool to any server:

1. Add the tool case in the request handler
2. Implement the tool logic
3. Return a consistent response format
4. Update the server documentation

### Error Handling

- Always return structured error responses
- Log errors for debugging
- Implement retry mechanisms where appropriate
- Provide meaningful error messages

### Performance Considerations

- Implement caching for frequently requested data
- Use pagination to avoid large responses
- Set appropriate timeouts
- Monitor server performance

## Production Deployment

For production deployment:

1. **Use actual API keys** instead of demo keys
2. **Implement proper authentication**
3. **Set up monitoring and logging**
4. **Configure SSL/TLS**
5. **Set up load balancing** for high traffic
6. **Implement rate limiting**
7. **Set up backup data sources**

## Troubleshooting

### Common Issues

1. **Connection refused**: Ensure the server is running on the correct port
2. **CORS errors**: Check CORS headers in server responses
3. **Timeout errors**: Increase timeout values or check network connectivity
4. **Empty responses**: Check server logs for errors

### Debug Mode

All servers can be run with debug logging by setting the `DEBUG` environment variable:

```bash
DEBUG=mcpserver:* node examples/mock-mcp-server.js
```

## Contributing

To add new MCP server examples:

1. Create a new server file in the `examples/` directory
2. Follow the established patterns and conventions
3. Update this README with documentation
4. Test thoroughly with the Finance News Aggregator

## License

These examples are provided for educational and development purposes.