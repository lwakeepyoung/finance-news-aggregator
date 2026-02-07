/**
 * 东方财富（Eastmoney）API数据源类
 * 提供7x24快讯、行业板块、概念板块等数据
 */

import axios from 'axios';
import { NewsItem, NewsCategory, FetchNewsParams, FetchNewsResponse } from '@/lib/types';

/**
 * 东方财富新闻类型枚举
 */
export enum EastMoneyNewsType {
  /** 红字焦点快讯 */
  RED_FOCUS = '101',
  /** 7*24小时全球直播 */
  GLOBAL_LIVE = '102',
  /** 上市公司快讯 */
  COMPANY = '103',
  /** 全球股市快讯 */
  GLOBAL_STOCK = '105',
  /** 商品快讯 */
  COMMODITY = '106',
  /** 外汇快讯 */
  FOREX = '107',
  /** 债券快讯 */
  BOND = '108',
  /** 基金快讯 */
  FUND = '109',
}

/**
 * 东方财富新闻类型标签映射
 */
export const EASTMONEY_NEWS_TYPE_LABELS: Record<EastMoneyNewsType, string> = {
  [EastMoneyNewsType.RED_FOCUS]: '红字焦点',
  [EastMoneyNewsType.GLOBAL_LIVE]: '全球直播',
  [EastMoneyNewsType.COMPANY]: '上市公司',
  [EastMoneyNewsType.GLOBAL_STOCK]: '全球股市',
  [EastMoneyNewsType.COMMODITY]: '商品',
  [EastMoneyNewsType.FOREX]: '外汇',
  [EastMoneyNewsType.BOND]: '债券',
  [EastMoneyNewsType.FUND]: '基金',
};

/**
 * 东方财富快讯数据项
 */
interface EastMoneyNewsItem {
  /** 新闻ID */
  id: string;
  /** 新闻标题 */
  title: string;
  /** 新闻内容/描述 */
  content: string;
  /** 新闻时间（时间戳） */
  time: number;
  /** 新闻时间（格式化） */
  timeStr: string;
  /** 新闻来源 */
  source: string;
  /** 新闻类型 */
  type: string;
  /** 是否为重要新闻 */
  isImportant: boolean;
}

/**
 * 东方财富板块数据项
 */
interface EastMoneySectorItem {
  /** 板块代码 */
  f12: string;
  /** 板块名称 */
  f14: string;
  /** 最新价 */
  f2: number;
  /** 涨跌幅 */
  f3: number;
  /** 涨跌额 */
  f4: number;
  /** 成交量 */
  f5: number;
  /** 涨跌率 */
  f62: number;
  /** 领涨股票 */
  f104: number;
}

/**
 * 板块类型
 */
export enum SectorType {
  /** 行业板块 */
  INDUSTRY = 'f62',
  /** 概念板块 */
  CONCEPT = 'f184',
}

export class EastMoneySource {
  private readonly referer = 'https://www.eastmoney.com';
  private readonly baseUrl = 'https://push2.eastmoney.com';
  private readonly newsApiUrl = 'http://api.guiguiya.com/api/hotlist/eastmoney';

  constructor() {}

  /**
   * 获取新闻列表
   */
  async fetchNews(params: FetchNewsParams): Promise<FetchNewsResponse> {
    const { category = 'all', page = 1, pageSize = 20 } = params;

    try {
      // 默认获取全球直播新闻
      const newsType = this.mapCategoryToNewsType(category);

      const newsItems = await this.fetchNewsList(newsType, pageSize);

      // 分页处理
      const start = (page - 1) * pageSize;
      const end = start + pageSize;
      const paginated = newsItems.slice(start, end);

      return {
        items: paginated,
        total: newsItems.length,
        page,
        pageSize,
        totalPages: Math.ceil(newsItems.length / pageSize),
      };
    } catch (error) {
      console.error('[EastMoneySource] Failed to fetch news:', error);
      return {
        items: [],
        total: 0,
        page,
        pageSize,
        totalPages: 0,
      };
    }
  }

  /**
   * 根据ID获取新闻详情
   */
  async fetchNewsById(id: string): Promise<NewsItem | null> {
    try {
      // 从ID中解析出新闻类型
      // 格式：eastmoney-{type}-{timestamp}
      const match = id.match(/^eastmoney-(\d+)-(\d+)$/);
      if (!match) return null;

      const newsType = match[1] as EastMoneyNewsType;
      const timestamp = parseInt(match[2], 10);

      const newsItems = await this.fetchNewsList(newsType, 100);
      const newsItem = newsItems.find((item) => item.publishedAt === new Date(timestamp).toISOString());

      return newsItem || null;
    } catch (error) {
      console.error('[EastMoneySource] Failed to fetch news by ID:', error);
      return null;
    }
  }

  /**
   * 获取新闻列表（带重试机制）
   */
  private async fetchNewsList(
    newsType: EastMoneyNewsType,
    count: number = 50
  ): Promise<NewsItem[]> {
    const maxRetries = 3;
    let lastError: Error | null = null;

    for (let attempt = 0; attempt < maxRetries; attempt++) {
      try {
        const url = `${this.newsApiUrl}?type=${newsType}`;
        const response = await axios.get(url, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            'Referer': this.referer,
          },
          timeout: 10000,
        });

        const data = response.data as any;
        const newsItems = this.parseNewsResponse(data, newsType);

        if (newsItems.length === 0) {
          console.warn('[EastMoneySource] No news items returned');
        }

        return newsItems;
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));
        console.error(`[EastMoneySource] Attempt ${attempt + 1} failed:`, lastError.message);

        if (attempt < maxRetries - 1) {
          const delay = Math.pow(2, attempt) * 1000;
          await this.sleep(delay);
        }
      }
    }

    throw new Error(`[EastMoneySource] Failed after ${maxRetries} attempts: ${lastError?.message}`);
  }

  /**
   * 解析新闻响应数据
   */
  private parseNewsResponse(data: any, newsType: EastMoneyNewsType): NewsItem[] {
    const newsItems: NewsItem[] = [];

    try {
      // 检查数据格式
      if (!data || !data.data) {
        console.warn('[EastMoneySource] Invalid response format');
        return newsItems;
      }

      const items = data.data as any[];

      for (const item of items) {
        try {
          const newsItem = this.convertToNewsItem(item, newsType);
          if (newsItem) {
            newsItems.push(newsItem);
          }
        } catch (error) {
          console.error('[EastMoneySource] Failed to parse news item:', error);
        }
      }
    } catch (error) {
      console.error('[EastMoneySource] Failed to parse news response:', error);
    }

    return newsItems;
  }

  /**
   * 转换为NewsItem格式
   */
  private convertToNewsItem(item: any, newsType: EastMoneyNewsType): NewsItem | null {
    if (!item) return null;

    try {
      const timestamp = item.time || Date.now();
      const timeStr = item.timeStr || new Date(timestamp).toLocaleString('zh-CN');

      return {
        id: `eastmoney-${newsType}-${timestamp}`,
        title: item.title || item.content?.substring(0, 50) || '无标题',
        description: item.content || item.title || '',
        content: item.content || '',
        url: `https://www.eastmoney.com/`,
        source: `东方财富·${EASTMONEY_NEWS_TYPE_LABELS[newsType]}`,
        author: undefined,
        publishedAt: new Date(timestamp).toISOString(),
        imageUrl: undefined,
        category: this.mapNewsTypeToCategory(newsType),
        isFeatured: item.isImportant || false,
      };
    } catch (error) {
      console.error('[EastMoneySource] Failed to convert news item:', error);
      return null;
    }
  }

  /**
   * 获取行业板块列表
   */
  async getSectorList(page: number = 1, pageSize: number = 50): Promise<EastMoneySectorItem[]> {
    const maxRetries = 3;
    let lastError: Error | null = null;

    for (let attempt = 0; attempt < maxRetries; attempt++) {
      try {
        const url = `${this.baseUrl}/api/qt/clist/get`;
        const response = await axios.get(url, {
          params: {
            fid: SectorType.INDUSTRY,
            po: '1',
            pz: pageSize.toString(),
            pn: page.toString(),
            np: '1',
            fltt: '2',
            invt: '2',
            ut: 'b2884a393a59ad64002292a3e90d46a5',
          },
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            'Referer': this.referer,
          },
          timeout: 10000,
        });

        const data = response.data as any;
        const diff = data.data?.diff || [];
        const sectors = this.parseSectorResponse(diff, '行业');

        if (sectors.length === 0) {
          console.warn('[EastMoneySource] No sector items returned');
        }

        return sectors;
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));
        console.error(`[EastMoneySource] getSectorList Attempt ${attempt + 1} failed:`, lastError.message);

        if (attempt < maxRetries - 1) {
          const delay = Math.pow(2, attempt) * 1000;
          await this.sleep(delay);
        }
      }
    }

    throw new Error(`[EastMoneySource] getSectorList failed after ${maxRetries} attempts: ${lastError?.message}`);
  }

  /**
   * 获取概念板块列表
   */
  async getConceptList(page: number = 1, pageSize: number = 50): Promise<EastMoneySectorItem[]> {
    const maxRetries = 3;
    let lastError: Error | null = null;

    for (let attempt = 0; attempt < maxRetries; attempt++) {
      try {
        const url = `${this.baseUrl}/api/qt/clist/get`;
        const response = await axios.get(url, {
          params: {
            fid: SectorType.CONCEPT,
            po: '1',
            pz: pageSize.toString(),
            pn: page.toString(),
            np: '1',
            fltt: '2',
            invt: '2',
            ut: 'b2884a393a59ad64002292a3e90d46a5',
          },
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            'Referer': this.referer,
          },
          timeout: 10000,
        });

        const data = response.data as any;
        const diff = data.data?.diff || [];
        const concepts = this.parseSectorResponse(diff, '概念');

        if (concepts.length === 0) {
          console.warn('[EastMoneySource] No concept items returned');
        }

        return concepts;
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));
        console.error(`[EastMoneySource] getConceptList Attempt ${attempt + 1} failed:`, lastError.message);

        if (attempt < maxRetries - 1) {
          const delay = Math.pow(2, attempt) * 1000;
          await this.sleep(delay);
        }
      }
    }

    throw new Error(`[EastMoneySource] getConceptList failed after ${maxRetries} attempts: ${lastError?.message}`);
  }

  /**
   * 解析板块响应数据
   */
  private parseSectorResponse(diff: any[], type: '行业' | '概念'): EastMoneySectorItem[] {
    const sectors: EastMoneySectorItem[] = [];

    for (const item of diff) {
      try {
        if (!item || !item.f12 || !item.f14) continue;

        sectors.push({
          f12: item.f12,
          f14: item.f14,
          f2: this.parseNumber(item.f2),
          f3: this.parseNumber(item.f3),
          f4: this.parseNumber(item.f4),
          f5: this.parseNumber(item.f5),
          f62: this.parseNumber(item.f62),
          f104: this.parseNumber(item.f104),
        });
      } catch (error) {
        console.error('[EastMoneySource] Failed to parse sector item:', error);
      }
    }

    return sectors;
  }

  /**
   * 转换板块数据为NewsItem格式（用于板块新闻）
   */
  convertSectorToNewsItem(
    sector: EastMoneySectorItem,
    type: '行业' | '概念'
  ): NewsItem {
    const timestamp = Date.now();
    const changePercent = sector.f3;
    const change = sector.f4;

    return {
      id: `eastmoney-${type}-${sector.f12}-${timestamp}`,
      title: `${sector.f14}（${type}）`,
      description: `涨跌幅：${changePercent > 0 ? '+' : ''}${changePercent.toFixed(2)}%`,
      content: `板块代码：${sector.f12}\n最新价：${sector.f2.toFixed(2)}\n涨跌幅：${changePercent > 0 ? '+' : ''}${changePercent.toFixed(2)}%\n涨跌额：${change > 0 ? '+' : ''}${change.toFixed(2)}`,
      url: `https://quote.eastmoney.com/center/boardlist.html#boards-BK0`,
      source: '东方财富',
      publishedAt: new Date(timestamp).toISOString(),
      category: type === '行业' ? 'stocks' : 'stocks',
      isFeatured: Math.abs(changePercent) > 3,
    };
  }

  /**
   * 将分类映射到新闻类型
   */
  private mapCategoryToNewsType(category: NewsCategory): EastMoneyNewsType {
    // 默认返回全球直播
    return EastMoneyNewsType.GLOBAL_LIVE;
  }

  /**
   * 将新闻类型映射到分类
   */
  private mapNewsTypeToCategory(newsType: EastMoneyNewsType): NewsCategory {
    switch (newsType) {
      case EastMoneyNewsType.RED_FOCUS:
      case EastMoneyNewsType.GLOBAL_LIVE:
      case EastMoneyNewsType.COMPANY:
        return 'stocks';
      case EastMoneyNewsType.GLOBAL_STOCK:
        return 'stocks';
      case EastMoneyNewsType.COMMODITY:
        return 'commodities';
      case EastMoneyNewsType.FOREX:
        return 'forex';
      case EastMoneyNewsType.FUND:
        return 'stocks';
      default:
        return 'general';
    }
  }

  /**
   * 解析数字
   */
  private parseNumber(value: any): number {
    const num = Number(value);
    return isNaN(num) ? 0 : num;
  }

  /**
   * 延迟函数
   */
  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

export const eastMoneySource = new EastMoneySource();
export default EastMoneySource;
