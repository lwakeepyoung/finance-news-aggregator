import axios from 'axios';
import Parser from 'rss-parser';
import type { NewsItem, NewsCategory, RSSFeedConfig, RSSFeedItem } from './types';

/**
 * RSS Feed 配置（精选可靠中文财经源）
 */
const rssFeedConfigs: RSSFeedConfig[] = [
  // 36氪 - 科技+创投（最可靠）
  {
    name: '36氪',
    url: 'https://36kr.com/feed',
    language: 'zh-CN',
    categoryMapping: 'general',
    enabled: true,
    updateInterval: 300,
  },
  // 保留 Mock 数据源作为后备
  {
    name: 'Mock数据源',
    url: 'mock://finance-news',
    language: 'zh-CN',
    categoryMapping: 'general',
    enabled: false,
    updateInterval: 300,
  },
];

/**
 * RSS 数据源类
 */
class RSSDataSource {
  private feeds: Map<string, RSSFeedConfig>;
  private parser: Parser;
  private cache: Map<string, { items: NewsItem[]; timestamp: number }>;
  private cacheExpiry: number;
  private requestRetryCount: Map<string, number>; // 记录重试次数

  constructor(feedConfigs: RSSFeedConfig[], cacheExpiry: number = 300) {
    this.parser = new Parser({
      customFields: {
        item: ['media:content', 'enclosure'],
      },
    });

    this.cache = new Map();
    this.cacheExpiry = cacheExpiry * 1000; // 转换为毫秒
    this.requestRetryCount = new Map();

    // 初始化 Feed 配置
    this.feeds = new Map();
    feedConfigs.forEach(config => {
      if (config.enabled) {
        this.feeds.set(config.url, config);
        this.requestRetryCount.set(config.url, 0); // 重置重试计数
      }
    });
    console.log(`[RSS INIT] Initialized ${this.feeds.size} feeds`);
  }

  /**
   * 获取单个 Feed 的新闻
   */
  private async fetchFeed(url: string): Promise<NewsItem[]> {
    const cacheKey = `rss:${url}`;
    const cached = this.cache.get(cacheKey);

    // 检查缓存
    if (cached && Date.now() - cached.timestamp < this.cacheExpiry) {
      console.log(`[CACHE HIT] Using cached data for: ${url}`);
      return cached.items;
    }

    const config = this.feeds.get(url);
    if (!config) {
      throw new Error(`Feed config not found for: ${url}`);
    }

    const retryCount = this.requestRetryCount.get(url) || 0;

    try {
      console.log(`[FETCH START] Fetching ${config.name} (attempt ${retryCount + 1}): ${url}`);

      // 请求 RSS Feed - 增加超时时间到 30 秒
      const response = await axios.get(url, {
        timeout: 30000,
        headers: {
          'User-Agent': 'FinanceNewsAggregator/1.0 (+https://mynews.com)',
          'Accept': 'application/rss+xml, application/xml, text/xml',
        },
        maxRedirects: 5,
      });

      // 检查响应状态
      if (response.status !== 200) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      // 检查响应数据
      if (!response.data) {
        throw new Error('Empty response data');
      }

      // 解析 RSS Feed
      const feed = await this.parser.parseString(response.data);

      // 检查解析结果
      if (!feed.items || !Array.isArray(feed.items)) {
        console.warn(`[PARSE ERROR] No items found in feed from: ${config.name}`);
        return [];
      }

      // 转换为 NewsItem 格式
      const items: NewsItem[] = this.transformFeedItems(feed.items as RSSFeedItem[], config);

      // 成功，重置重试计数
      this.requestRetryCount.set(url, 0);

      // 更新缓存
      this.cache.set(cacheKey, {
        items,
        timestamp: Date.now(),
      });

      console.log(`[FETCH SUCCESS] Fetched ${items.length} items from: ${config.name} (attempt ${retryCount + 1})`);
      return items;
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : String(error);
      const retryCount = this.requestRetryCount.get(url) || 0;

      // 记录错误
      console.error(`[FETCH ERROR] Fetching ${url} (attempt ${retryCount + 1}):`, errorMsg);

      // 增加重试计数，但限制最大重试次数
      this.requestRetryCount.set(url, Math.min(retryCount + 1, 3));

      // 如果是超时错误，缓存一个错误标记
      if (errorMsg.includes('timeout')) {
        // 超时错误，返回空数组，但缓存标记以便知道问题
        return [];
      }

      // 其他错误，返回空数组
      return [];
    }
  }

  /**
   * 转换 RSS Feed 项为 NewsItem 格式
   */
  private transformFeedItems(items: RSSFeedItem[], config: RSSFeedConfig): NewsItem[] {
    return items.map((item, index) => {
      // 使用 URL 作为 ID（最稳定）
      const id = item.link ? encodeURIComponent(item.link) : `no-url-${index}`;
      
      // 添加 source 确保唯一性
      const finalId = `${encodeURIComponent(config.name)}-${id}`;

      // 提取图片 URL
      let imageUrl: string | undefined;
      if (item['media:content']?.$?.url) {
        imageUrl = item['media:content'].$.url;
      } else if (item.enclosure?.url) {
        imageUrl = item.enclosure.url;
      }

      // 清理 HTML 标签
      const cleanDescription = this.cleanHtml(item.description || item.content || '');

      // 处理 pubDate - 可能是字符串或 Date 对象
      let publishedAt: string;
      if (!item.pubDate) {
        publishedAt = new Date().toISOString();
      } else if (typeof item.pubDate === 'string') {
        // 如果是字符串，尝试解析
        const date = new Date(item.pubDate);
        publishedAt = isNaN(date.getTime())
          ? new Date().toISOString()
          : date.toISOString();
      } else {
        // 如果是 Date 对象
        publishedAt = item.pubDate.toISOString();
      }

      // 确定分类
      const category = config.categoryMapping || this.guessCategory(item.title || '');

      return {
        id: finalId,
        title: item.title || 'Untitled',
        description: cleanDescription.substring(0, 200),
        content: cleanDescription,
        url: item.link || '',
        source: config.name,
        author: item.creator,
        publishedAt,
        imageUrl,
        category,
        isFeatured: false,
      };
    });
  }

  /**
   * 根据标题猜测新闻分类
   */
  private guessCategory(title: string): NewsCategory {
    const lowerTitle = title.toLowerCase();

    // 股票相关关键词
    if (this.containsAny(lowerTitle, ['股票', '股市', '股票市场', '上市公司', 'ipo', 'stock', 'equity'])) {
      return 'stocks';
    }

    // 加密货币相关关键词
    if (this.containsAny(lowerTitle, ['加密货币', '比特币', '以太坊', 'crypto', 'bitcoin', 'ethereum', 'blockchain', '区块链'])) {
      return 'crypto';
    }

    // 外汇相关关键词
    if (this.containsAny(lowerTitle, ['外汇', '汇率', '美元', '欧元', 'forex', 'currency', 'exchange'])) {
      return 'forex';
    }

    // 大宗商品相关关键词
    if (this.containsAny(lowerTitle, ['黄金', '石油', '大宗商品', 'commodity', 'gold', 'oil', 'commodity'])) {
      return 'commodities';
    }

    // 默认综合
    return 'general';
  }

  /**
   * 检查字符串是否包含任意一个关键词
   */
  private containsAny(text: string, keywords: string[]): boolean {
    return keywords.some(keyword => text.includes(keyword));
  }

  /**
   * 清理 HTML 标签
   */
  private cleanHtml(html: string): string {
    if (!html) return '';

    // 移除 HTML 标签
    let cleaned = html.replace(/<[^>]*>/g, '');
    // 移除 HTML 实体
    cleaned = cleaned.replace(/&nbsp;/g, ' ');
    cleaned = cleaned.replace(/&amp;/g, '&');
    cleaned = cleaned.replace(/&lt;/g, '<');
    cleaned = cleaned.replace(/&gt;/g, '>');
    cleaned = cleaned.replace(/&quot;/g, '"');
    cleaned = cleaned.replace(/&apos;/g, '\'');
    // 压缩空白
    cleaned = cleaned.replace(/\s+/g, ' ').trim();

    return cleaned;
  }

  /**
   * 获取所有 Feed 的新闻
   */
  private async fetchAll(): Promise<NewsItem[]> {
    const promises = Array.from(this.feeds.values()).map(config =>
      this.fetchFeed(config.url).catch(error => {
        console.error(`[RSS FETCH FAILED] ${config.name}:`, error.message);
        return [];
      })
    );

    const results = await Promise.all(promises);
    const allItems = results.flat();

    console.log(`[RSS fetchAll] Retrieved ${allItems.length} items from ${this.feeds.size} feeds`);

    // 按时间排序
    return allItems.sort((a, b) =>
      new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
    );
  }

  /**
   * 根据分类获取新闻
   */
  async fetchByCategory(category: NewsCategory): Promise<NewsItem[]> {
    if (category === 'all') {
      return this.fetchAll();
    }

    const allItems = await this.fetchAll();
    return allItems.filter(item => item.category === category);
  }

  /**
   * 搜索新闻
   */
  async search(query: string): Promise<NewsItem[]> {
    const allItems = await this.fetchAll();
    const lowerQuery = query.toLowerCase();

    return allItems.filter(item =>
      item.title.toLowerCase().includes(lowerQuery) ||
      item.description.toLowerCase().includes(lowerQuery)
    );
  }

  /**
   * 获取新闻详情
   */
  async fetchNewsById(id: string): Promise<NewsItem | null> {
    // 获取所有文章
    const allItems = await this.fetchAll();
    
    // 解码 ID 以匹配生成的格式
    const decodedId = decodeURIComponent(id);
    
    // 1. 尝试匹配 URL（最可靠的方式）
    const url = decodedId.replace(/.*-/, ''); // 移除 source 部分，获取 URL
    const item = allItems.find(item => {
      return item.url && item.url === url;
    });
    
    if (item) {
      return item;
    }
    
    // 2. 尝试精确匹配 ID
    const exactMatch = allItems.find(item => item.id === decodedId);
    if (exactMatch) {
      return exactMatch;
    }
    
    // 3. 尝试包含 URL 的匹配
    const urlMatch = allItems.find(item => {
      return item.url && decodedId.includes(item.url);
    });
    if (urlMatch) {
      return urlMatch;
    }
    
    return null;
  }

  /**
   * 分页获取新闻
   */
  async fetchNews(params: {
    category?: NewsCategory;
    query?: string;
    page?: number;
    pageSize?: number;
  }): Promise<NewsItem[]> {
    let items: NewsItem[];

    // 根据分类获取
    if (params.category && params.category !== 'all') {
      items = await this.fetchByCategory(params.category);
    } else {
      items = await this.fetchAll();
    }

    // 搜索过滤
    if (params.query) {
      const lowerQuery = params.query.toLowerCase();
      items = items.filter(item =>
        item.title.toLowerCase().includes(lowerQuery) ||
        item.description.toLowerCase().includes(lowerQuery)
      );
    }

    // 分页
    const page = params.page || 1;
    const pageSize = params.pageSize || 10;
    const start = (page - 1) * pageSize;
    const end = start + pageSize;

    return items.slice(start, end);
  }

  /**
   * 获取所有启用的 Feed
   */
  getEnabledFeeds(): RSSFeedConfig[] {
    return Array.from(this.feeds.values()).filter(feed => feed.enabled);
  }

  /**
   * 清除缓存
   */
  clearCache(): void {
    this.cache.clear();
    this.requestRetryCount.clear();
    console.log('[CACHE] Cleared all cache and retry counts');
  }

  /**
   * 添加新的 Feed
   */
  addFeed(config: RSSFeedConfig): void {
    this.feeds.set(config.url, config);
    // 重置该 Feed 的重试计数
    this.requestRetryCount.set(config.url, 0);
    // 清除该 Feed 的缓存以便立即获取新数据
    this.cache.delete(`rss:${config.url}`);
    console.log(`[FEED ADDED] New feed added: ${config.name}`);
  }

  /**
   * 移除 Feed
   */
  removeFeed(url: string): void {
    this.feeds.delete(url);
    this.requestRetryCount.delete(url);
    this.cache.delete(`rss:${url}`);
    console.log(`[FEED REMOVED] Feed removed: ${url}`);
  }

  /**
   * 获取 Feed 统计信息
   */
  getFeedStats(): Record<string, { name: string; retryCount: number; lastFetchTime: string | null }> {
    const stats: Record<string, { name: string; retryCount: number; lastFetchTime: string | null }> = {};

    for (const [url, config] of this.feeds) {
      stats[url] = {
        name: config.name,
        retryCount: this.requestRetryCount.get(url) || 0,
        lastFetchTime: 'Never',
      };
    }

    return stats;
  }

  /**
   * 检查 Feed 健康状态
   */
  async checkFeedHealth(url: string): Promise<boolean> {
    try {
      const response = await axios.head(url, {
        timeout: 10000,
        headers: {
          'User-Agent': 'FinanceNewsAggregator/1.0 (+https://mynews.com)',
        },
      });

      return response.status === 200;
    } catch (error) {
      console.error(`[HEALTH CHECK] Failed to check ${url}:`, error);
      return false;
    }
  }
}

export default RSSDataSource;
