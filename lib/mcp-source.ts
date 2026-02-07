import type { NewsItem, FetchNewsParams, NewsCategory } from './types';

/**
 * MCP工具调用接口
 */
export interface MCPTool {
  name: string;
  description: string;
  inputSchema: Record<string, any>;
}

/**
 * MCP数据源配置
 */
export interface MCPDataSourceConfig {
  type: 'mcp';
  enabled: boolean;
  priority: number;
  options: {
    serverUrl: string;
    apiKey?: string;
    tools: MCPTool[];
    timeout?: number;
    retryCount?: number;
  };
}

/**
 * MCP响应格式
 */
export interface MCPResponse {
  success: boolean;
  data?: any;
  error?: string;
  metadata?: {
    source: string;
    timestamp: string;
    requestId: string;
  };
}

/**
 * MCP数据源类
 */
export class MCPDataSource {
  private config: MCPDataSourceConfig;
  private cache: Map<string, { data: NewsItem[]; timestamp: number }>;
  private cacheExpiry: number;
  private timeout: number;
  private retryCount: number;

  constructor(config: MCPDataSourceConfig) {
    this.config = config;
    this.cache = new Map();
    this.cacheExpiry = config.options.timeout || 300; // 默认5分钟
    this.timeout = config.options.timeout || 10000; // 默认10秒
    this.retryCount = config.options.retryCount || 3;
  }

  /**
   * 检查数据源是否可用
   */
  isAvailable(): boolean {
    return this.config.enabled;
  }

  /**
   * 获取新闻列表
   */
  async fetchNews(params: FetchNewsParams): Promise<NewsItem[]> {
    const cacheKey = this.getCacheKey(params);
    const cached = this.getFromCache(cacheKey);
    
    if (cached) {
      return cached;
    }

    try {
      const response = await this.callMCPTool('fetchNews', params);
      
      if (response.success && response.data) {
        const newsItems = this.transformNewsData(response.data);
        this.setCache(cacheKey, newsItems);
        return newsItems;
      }
      
      throw new Error(response.error || 'MCP request failed');
    } catch (error) {
      console.error('[MCP DataSource] Error fetching news:', error);
      throw error;
    }
  }

  /**
   * 根据ID获取新闻详情
   */
  async fetchNewsById(id: string): Promise<NewsItem | null> {
    const cacheKey = `detail-${id}`;
    const cached = this.getFromCache(cacheKey);
    
    if (cached && cached.length > 0) {
      return cached[0];
    }

    try {
      const response = await this.callMCPTool('fetchNewsById', { id });
      
      if (response.success && response.data) {
        const newsItems = this.transformNewsData(response.data);
        this.setCache(cacheKey, newsItems);
        return newsItems[0] || null;
      }
      
      return null;
    } catch (error) {
      console.error('[MCP DataSource] Error fetching news by ID:', error);
      return null;
    }
  }

  /**
   * 调用MCP工具
   */
  private async callMCPTool(toolName: string, parameters: Record<string, any>): Promise<MCPResponse> {
    const url = `${this.config.options.serverUrl}/tools/${toolName}`;
    
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (this.config.options.apiKey) {
      headers['Authorization'] = `Bearer ${this.config.options.apiKey}`;
    }

    const options: RequestInit = {
      method: 'POST',
      headers,
      body: JSON.stringify({
        parameters,
        metadata: {
          clientId: 'finance-news-aggregator',
          timestamp: new Date().toISOString(),
        },
      }),
    };

    // 重试机制
    let lastError: Error | null = null;
    
    for (let attempt = 1; attempt <= this.retryCount; attempt++) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), this.timeout);
        
        const response = await fetch(url, {
          ...options,
          signal: controller.signal,
        });
        
        clearTimeout(timeoutId);
        
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const data = await response.json();
        return data;
        
      } catch (error) {
        lastError = error as Error;
        console.warn(`[MCP DataSource] Attempt ${attempt} failed:`, error);
        
        if (attempt < this.retryCount) {
          // 指数退避
          await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
        }
      }
    }
    
    throw lastError || new Error('All MCP attempts failed');
  }

  /**
   * 转换MCP数据为NewsItem格式
   */
  private transformNewsData(data: any): NewsItem[] {
    if (!data) return [];
    
    // 处理不同的响应格式
    if (Array.isArray(data)) {
      return data.map(item => this.transformNewsItem(item));
    }
    
    if (data.items && Array.isArray(data.items)) {
      return (data.items as any[]).map(item => this.transformNewsItem(item));
    }
    
    return [this.transformNewsItem(data)];
  }

  /**
   * 转换单个新闻项
   */
  private transformNewsItem(item: any): NewsItem {
    return {
      id: item.id || this.generateId(item),
      title: item.title || '无标题',
      description: item.description || item.summary || '',
      content: item.content || item.body || '',
      url: item.url || item.link || '',
      source: item.source || this.config.options.serverUrl,
      author: item.author || item.creator || undefined,
      publishedAt: item.publishedAt || item.pubDate || item.date || new Date().toISOString(),
      imageUrl: item.imageUrl || item.image || item.thumbnail || undefined,
      category: this.categorizeNews(item.title || ''),
      isFeatured: item.isFeatured || item.featured || false,
    };
  }

  /**
   * 根据内容分类新闻
   */
  private categorizeNews(title: string): NewsCategory {
    const lowerTitle = title.toLowerCase();
    
    const keywords = {
      stocks: ['stock', 'equity', 'share', 'market', 'ipo', 'company'],
      crypto: ['bitcoin', 'ethereum', 'crypto', 'blockchain', 'cryptocurrency'],
      forex: ['forex', 'currency', 'exchange', 'dollar', 'euro', 'yuan'],
      commodities: ['gold', 'oil', 'silver', 'commodity', 'energy'],
    };
    
    for (const [category, words] of Object.entries(keywords)) {
      if (words.some(word => lowerTitle.includes(word))) {
        return category as NewsCategory;
      }
    }
    
    return 'general';
  }

  /**
   * 生成新闻ID
   */
  private generateId(item: any): string {
    return `mcp-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * 缓存相关方法
   */
  private getCacheKey(params: FetchNewsParams): string {
    const key = JSON.stringify(params);
    return `news-${Buffer.from(key).toString('base64').substring(0, 32)}`;
  }

  private getFromCache(key: string): NewsItem[] | null {
    const cached = this.cache.get(key);
    if (!cached) return null;
    
    const now = Date.now();
    if (now - cached.timestamp > this.cacheExpiry * 1000) {
      this.cache.delete(key);
      return null;
    }
    
    return cached.data;
  }

  private setCache(key: string, data: NewsItem[]): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
    });
  }

  /**
   * 清除缓存
   */
  clearCache(): void {
    this.cache.clear();
  }

  /**
   * 获取数据源状态
   */
  getStatus(): {
    available: boolean;
    cacheSize: number;
    lastUpdate?: string;
  } {
    return {
      available: this.isAvailable(),
      cacheSize: this.cache.size,
      lastUpdate: this.cache.size > 0 ? 
        new Date(Math.max(...Array.from(this.cache.values()).map(v => v.timestamp))).toISOString() :
        undefined,
    };
  }
}