/**
 * API封装和数据中心
 * 提供统一的数据获取接口，支持多种数据源
 */

import axios from 'axios';
import {
  NewsItem,
  FetchNewsParams,
  FetchNewsResponse,
  DataSourceConfig,
  DataSourceType,
  NewsCategory,
  RSSFeedConfig,
} from './types';
import { sinaFinanceSource, StockData } from './sina-source';
import { eastMoneySource } from './eastmoney-source';

// ============================================================================
// 模拟数据源实现
// ============================================================================

class MockDataSource {
  private mockNews: NewsItem[] = [
    {
      id: 'mock-1',
      title: 'A股市场今日表现强劲，上证指数上涨2%',
      description: '今日A股市场表现强劲，上证指数开盘后持续上涨，收盘上涨2%，成交量放大。',
      content: '详细内容...',
      url: 'https://example.com/news/1',
      source: '模拟数据源',
      author: '系统生成',
      publishedAt: new Date().toISOString(),
      category: 'stocks',
      isFeatured: true,
    },
    {
      id: 'mock-2',
      title: '央行宣布降准0.5个百分点',
      description: '为支持实体经济发展，中国人民银行决定下调金融机构存款准备金率0.5个百分点。',
      content: '详细内容...',
      url: 'https://example.com/news/2',
      source: '模拟数据源',
      publishedAt: new Date(Date.now() - 3600000).toISOString(),
      category: 'general',
      isFeatured: true,
    },
    {
      id: 'mock-3',
      title: '科技股领涨，芯片板块表现亮眼',
      description: '今日科技股全线上涨，芯片板块涨幅超过5%，多只芯片股涨停。',
      content: '详细内容...',
      url: 'https://example.com/news/3',
      source: '模拟数据源',
      publishedAt: new Date(Date.now() - 7200000).toISOString(),
      category: 'stocks',
    },
    {
      id: 'mock-4',
      title: '国际油价突破80美元关口',
      description: '受地缘政治因素影响，国际油价持续上涨，布伦特原油突破80美元/桶。',
      content: '详细内容...',
      url: 'https://example.com/news/4',
      source: '模拟数据源',
      publishedAt: new Date(Date.now() - 10800000).toISOString(),
      category: 'commodities',
    },
    {
      id: 'mock-5',
      title: '比特币价格创新高',
      description: '比特币价格突破历史新高，市场信心增强，加密货币板块整体上涨。',
      content: '详细内容...',
      url: 'https://example.com/news/5',
      source: '模拟数据源',
      publishedAt: new Date(Date.now() - 14400000).toISOString(),
      category: 'crypto',
      isFeatured: true,
    },
  ];

  async fetchNews(params: FetchNewsParams): Promise<FetchNewsResponse> {
    const { category = 'all', query, page = 1, pageSize = 20 } = params;
    
    let filtered = [...this.mockNews];
    
    // 分类过滤
    if (category !== 'all') {
      filtered = filtered.filter(news => news.category === category);
    }
    
    // 搜索过滤
    if (query) {
      const queryLower = query.toLowerCase();
      filtered = filtered.filter(news => 
        news.title.toLowerCase().includes(queryLower) ||
        news.description.toLowerCase().includes(queryLower)
      );
    }
    
    // 分页
    const start = (page - 1) * pageSize;
    const end = start + pageSize;
    const paginated = filtered.slice(start, end);
    
    return {
      items: paginated,
      total: filtered.length,
      page,
      pageSize,
      totalPages: Math.ceil(filtered.length / pageSize),
    };
  }

  async fetchNewsById(id: string): Promise<NewsItem | null> {
    return this.mockNews.find(news => news.id === id) || null;
  }
}

// ============================================================================
// 东方财富数据源
// ============================================================================

class EastMoneyDataSource {
  async fetchNews(params: FetchNewsParams): Promise<FetchNewsResponse> {
    const { category = 'all', page = 1, pageSize = 20 } = params;

    try {
      const result = await eastMoneySource.fetchNews(params);
      return result;
    } catch (error) {
      console.error('[EastMoneyDataSource] Failed to fetch:', error);
      return {
        items: [],
        total: 0,
        page,
        pageSize,
        totalPages: 0,
      };
    }
  }

  async fetchNewsById(id: string): Promise<NewsItem | null> {
    try {
      return await eastMoneySource.fetchNewsById(id);
    } catch (error) {
      console.error('[EastMoneyDataSource] Failed to fetch by ID:', error);
      return null;
    }
  }
}

// ============================================================================
// 新浪财经数据源
// ============================================================================

class SinaDataSource {
  async fetchNews(params: FetchNewsParams): Promise<FetchNewsResponse> {
    const { category = 'stocks', page = 1, pageSize = 20 } = params;
    
    try {
      // 获取市场概况作为新闻数据
      const overview = await sinaFinanceSource.fetchMarketOverview();
      const stocks: NewsItem[] = [];
      
      if (overview.shIndex) {
        stocks.push(sinaFinanceSource.convertToNewsItem(overview.shIndex));
      }
      if (overview.szIndex) {
        stocks.push(sinaFinanceSource.convertToNewsItem(overview.szIndex));
      }
      if (overview.cybIndex) {
        stocks.push(sinaFinanceSource.convertToNewsItem(overview.cybIndex));
      }
      
      // 获取热门股票
      const hotStocks = await sinaFinanceSource.fetchStockData('sh600519,sh601318,sz000001,sz300750');
      hotStocks.forEach((stock: any) => {
        stocks.push(sinaFinanceSource.convertToNewsItem(stock));
      });
      
      return {
        items: stocks,
        total: stocks.length,
        page,
        pageSize,
        totalPages: 1,
      };
    } catch (error) {
      console.error('[SinaDataSource] Failed to fetch:', error);
      return {
        items: [],
        total: 0,
        page,
        pageSize,
        totalPages: 0,
      };
    }
  }

  async fetchNewsById(id: string): Promise<NewsItem | null> {
    // 从ID中提取股票代码
    const match = id.match(/sina-(\w+)-/);
    if (match) {
      const code = match[1];
      try {
        const stocks = await sinaFinanceSource.fetchStockData(code);
        if (stocks.length > 0) {
          return sinaFinanceSource.convertToNewsItem(stocks[0]);
        }
      } catch (error) {
        console.error('[SinaDataSource] Failed to fetch by ID:', error);
      }
    }
    return null;
  }
}

// ============================================================================
// 数据源管理器
// ============================================================================

class DataSourceManager {
  private sources: Map<DataSourceType, any> = new Map();
  private configs: DataSourceConfig[] = [];

  constructor() {
    // 注册数据源
    this.sources.set('mock', new MockDataSource());
    this.sources.set('sina', new SinaDataSource());
    this.sources.set('eastmoney', new EastMoneyDataSource());

    // 默认配置 - 设置数据源优先级
    this.configs = [
      { type: 'eastmoney', enabled: true, priority: 1 },
      { type: 'sina', enabled: true, priority: 2 },
      { type: 'mock', enabled: true, priority: 3 },
    ];
  }

  configure(configs: DataSourceConfig[]) {
    this.configs = configs.sort((a, b) => a.priority - b.priority);
  }

  async fetchNews(params: FetchNewsParams): Promise<FetchNewsResponse> {
    const { category, page, pageSize, source } = params;
    
    // 如果指定了source，只使用该source
    let sourcesToUse = this.configs.filter(c => c.enabled);
    if (source) {
      sourcesToUse = sourcesToUse.filter(c => c.type === source);
      console.log(`[DataSourceManager] Using specified source: ${source}`);
    } else {
      console.log('[DataSourceManager] Using all enabled sources (priority order)');
    }
    
    // 按优先级排序
    sourcesToUse.sort((a, b) => a.priority - b.priority);
    
    for (const config of sourcesToUse) {
      const sourceInstance = this.sources.get(config.type);
      if (sourceInstance) {
        try {
          const result = await sourceInstance.fetchNews(params);
          if (result.items.length > 0) {
            console.log(`[DataSourceManager] Source ${config.type} returned ${result.items.length} items`);
            return result;
          }
        } catch (error) {
          console.error(`[DataSourceManager] Source ${config.type} failed:`, error);
          continue;
        }
      }
    }

    // 所有数据源都失败，返回空结果
    return {
      items: [],
      total: 0,
      page: params.page || 1,
      pageSize: params.pageSize || 20,
      totalPages: 0,
    };
  }

  async fetchNewsById(id: string): Promise<NewsItem | null> {
    const enabledSources = this.configs.filter(c => c.enabled);
    
    for (const config of enabledSources) {
      const source = this.sources.get(config.type);
      if (source) {
        try {
          const result = await source.fetchNewsById(id);
          if (result) {
            return result;
          }
        } catch (error) {
          console.error(`[DataSourceManager] Source ${config.type} failed:`, error);
          continue;
        }
      }
    }

    return null;
  }
}

// ============================================================================
// 导出
// ============================================================================

export const dataSourceManager = new DataSourceManager();

// 便捷函数
export async function fetchNews(params: FetchNewsParams = {}): Promise<FetchNewsResponse> {
  return dataSourceManager.fetchNews(params);
}

export async function fetchNewsById(id: string): Promise<NewsItem | null> {
  return dataSourceManager.fetchNewsById(id);
}

export { sinaFinanceSource };
export type { StockData, KLineData, MarketOverview } from './sina-source';
