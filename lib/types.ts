/**
 * 新闻分类类型
 */
export type NewsCategory =
  | 'all'
  | 'stocks'
  | 'crypto'
  | 'forex'
  | 'commodities'
  | 'general'
  | 'industry'
  | 'concept';

/**
 * 新闻分类的中文标签映射
 */
export const CATEGORY_LABELS: Record< NewsCategory, string> = {
  all: '全部',
  stocks: '股票',
  crypto: '加密货币',
  forex: '外汇',
  commodities: '大宗商品',
  general: '综合',
  industry: '行业',
  concept: '板块',
};

/**
 * 行业分类枚举
 */
export enum IndustryCategory {
  /** 科技 */
  TECHNOLOGY = 'technology',
  /** 金融 */
  FINANCE = 'finance',
  /** 消费 */
  CONSUMER = 'consumer',
  /** 医药 */
  HEALTHCARE = 'healthcare',
  /** 能源 */
  ENERGY = 'energy',
  /** 制造业 */
  MANUFACTURING = 'manufacturing',
  /** 服务业 */
  SERVICES = 'services',
}

/**
 * 行业分类标签映射
 */
export const INDUSTRY_CATEGORY_LABELS: Record<IndustryCategory, string> = {
  [IndustryCategory.TECHNOLOGY]: '科技',
  [IndustryCategory.FINANCE]: '金融',
  [IndustryCategory.CONSUMER]: '消费',
  [IndustryCategory.HEALTHCARE]: '医药',
  [IndustryCategory.ENERGY]: '能源',
  [IndustryCategory.MANUFACTURING]: '制造业',
  [IndustryCategory.SERVICES]: '服务业',
};

/**
 * 板块分类枚举
 */
export enum ConceptCategory {
  /** 新能源 */
  NEW_ENERGY = 'new-energy',
  /** 半导体 */
  SEMICONDUCTOR = 'semiconductor',
  /** 医药 */
  PHARMACEUTICAL = 'pharmaceutical',
  /** 军工 */
  MILITARY = 'military',
  /** 5G */
  FIVE_G = '5g',
  /** 人工智能 */
  ARTIFICIAL_INTELLIGENCE = 'ai',
  /** 新能源车 */
  EV = 'ev',
  /** 白酒 */
  BAIJIU = 'baijiu',
  /** 证券 */
  SECURITIES = 'securities',
}

/**
 * 板块分类标签映射
 */
export const CONCEPT_CATEGORY_LABELS: Record<ConceptCategory, string> = {
  [ConceptCategory.NEW_ENERGY]: '新能源',
  [ConceptCategory.SEMICONDUCTOR]: '半导体',
  [ConceptCategory.PHARMACEUTICAL]: '医药',
  [ConceptCategory.MILITARY]: '军工',
  [ConceptCategory.FIVE_G]: '5G',
  [ConceptCategory.ARTIFICIAL_INTELLIGENCE]: '人工智能',
  [ConceptCategory.EV]: '新能源车',
  [ConceptCategory.BAIJIU]: '白酒',
  [ConceptCategory.SECURITIES]: '证券',
};

/**
 * 新闻数据项接口
 */
export interface NewsItem {
  /** 新闻唯一标识 */
  id: string;
  /** 新闻标题 */
  title: string;
  /** 新闻摘要/描述 */
  description: string;
  /** 完整新闻内容（可选） */
  content?: string;
  /** 原文链接 */
  url: string;
  /** 新闻来源 */
  source: string;
  /** 作者（可选） */
  author?: string;
  /** 发布时间（ISO 8601 格式） */
  publishedAt: string;
  /** 新闻封面图片URL（可选） */
  imageUrl?: string;
  /** 新闻分类 */
  category: NewsCategory;
  /** 是否为热门新闻 */
  isFeatured?: boolean;
}

/**
 * 新闻列表查询参数
 */
export interface FetchNewsParams {
  /** 新闻分类 */
  category?: NewsCategory;
  /** 搜索关键词 */
  query?: string;
  /** 页码（从1开始） */
  page?: number;
  /** 每页数量 */
  pageSize?: number;
  /** 数据源类型 */
  source?: DataSourceType;
}

/**
 * 新闻列表响应
 */
export interface FetchNewsResponse {
  /** 新闻列表 */
  items: NewsItem[];
  /** 总数 */
  total: number;
  /** 当前页 */
  page: number;
  /** 每页数量 */
  pageSize: number;
  /** 总页数 */
  totalPages: number;
}

/**
 * 数据源类型
 */
export type DataSourceType = 'mock' | 'newsapi' | 'gnews' | 'rss' | 'scraper' | 'cache' | 'sina' | 'mcp' | 'eastmoney';

/**
 * 数据源配置接口
 */
export interface DataSourceConfig {
  /** 数据源类型 */
  type: DataSourceType;
  /** 是否启用 */
  enabled: boolean;
  /** API密钥（某些数据源需要） */
  apiKey?: string;
  /** 优先级（数字越小优先级越高） */
  priority: number;
  /** 配置选项 */
  options?: Record<string, any>;
}

/**
 * 应用配置接口
 */
export interface AppConfig {
  /** 应用标题 */
  title: string;
  /** 应用描述 */
  description: string;
  /** 数据源配置列表 */
  dataSources: DataSourceConfig[];
  /** 默认每页数量 */
  defaultPageSize: number;
  /** 缓存过期时间（秒） */
  cacheExpiry: number;
}

/**
 * RSS Feed 配置接口
 */
export interface RSSFeedConfig {
  /** Feed 名称 */
  name: string;
  /** Feed URL */
  url: string;
  /** 语言 */
  language: 'zh-CN' | 'en-US' | 'zh-TW' | 'ja-JP';
  /** 分类映射（可选） */
  categoryMapping?: NewsCategory;
  /** 是否启用 */
  enabled: boolean;
  /** 更新间隔（秒） */
  updateInterval?: number;
}

/**
 * 新浪财经API 配置接口
 */
export interface SinaFinanceConfig {
  /** 基础API地址 */
  baseUrl: string;
  /** API密钥（可选，部分功能需要） */
  apiKey?: string;
  /** 是否启用 */
  enabled: boolean;
  /** 更新间隔（毫秒） */
  updateInterval?: number;
  /** 每次请求的最大股票数 */
  maxStocksPerRequest?: number;
  /** 是否启用历史K线数据 */
  enableHistory?: boolean;
}

/**
 * RSS Feed 数据项
 */
export interface RSSFeedItem {
  title: string;
  link: string;
  pubDate?: Date;
  description?: string;
  content?: string;
  creator?: string;
  enclosure?: {
    url?: string;
    type?: string;
  };
  'media:content'?: {
    $?: {
      url?: string;
      type?: string;
      medium?: string;
    };
  };
}

/**
 * RSS Feed 原始数据
 */
export interface RSSFeedItem {
  title: string;
  link: string;
  pubDate?: Date;
  description?: string;
  content?: string;
  creator?: string;
  enclosure?: {
    url?: string;
    type?: string;
  };
  'media:content'?: {
    $?: {
      url?: string;
      type?: string;
      medium?: string;
    };
  };
}
