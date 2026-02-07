/**
 * 新浪财经API数据源类
 * 提供A股实时行情、历史数据、市场概况等
 */

import axios from 'axios';
import { NewsItem, NewsCategory } from '@/lib/types';

export interface StockData {
  code: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  amount: number;
  buy: number;
  sell: number;
  time: string;
  timeUnix: number;
  market: 'sh' | 'sz' | 'bj' | 'hk' | 'us';
  status: number;
  type: string;
}

export interface KLineData {
  day: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface MarketOverview {
  shIndex: StockData | null;
  szIndex: StockData | null;
  cybIndex: StockData | null;
  marketStatus: string;
  updateTime: string;
}

export class SinaFinanceSource {
  private readonly referer = 'http://finance.sina.com.cn';
  private readonly baseUrl = 'https://hq.sinajs.cn';

  constructor() {}

  async fetchStockData(codes: string): Promise<StockData[]> {
    const maxRetries = 3;
    let lastError: Error | null = null;

    for (let attempt = 0; attempt < maxRetries; attempt++) {
      try {
        const url = `${this.baseUrl}/list=${codes}`;
        const response = await axios.get(url, {
          headers: {
            'Referer': this.referer,
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          },
          timeout: 10000,
          responseType: 'text',
        });

        const data = response.data as string;
        const stocks = this.parseSinaResponse(data);
        
        if (stocks.length === 0) {
          console.warn('[SinaFinanceSource] No valid stock data returned');
        }

        return stocks;
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));
        console.error(`[SinaFinanceSource] Attempt ${attempt + 1} failed:`, lastError.message);
        
        if (attempt < maxRetries - 1) {
          const delay = Math.pow(2, attempt) * 1000;
          await this.sleep(delay);
        }
      }
    }

    throw new Error(`[SinaFinanceSource] Failed after ${maxRetries} attempts: ${lastError?.message}`);
  }

  private parseSinaResponse(response: string): StockData[] {
    const stocks: StockData[] = [];
    const lines = response.split(';').filter(line => line.trim());

    for (const line of lines) {
      const match = line.match(/var\s+hq_str_(\w+)="([^"]*)"/);
      if (!match) continue;

      const code = match[1];
      const dataStr = match[2];

      if (!dataStr || dataStr.length === 0) {
        console.warn(`[SinaFinanceSource] Empty data for code: ${code}`);
        continue;
      }

      const fields = dataStr.split(',');
      
      try {
        const stock = this.parseStockFields(code, fields);
        if (stock) {
          stocks.push(stock);
        }
      } catch (parseError) {
        console.error(`[SinaFinanceSource] Parse error for ${code}:`, parseError);
      }
    }

    return stocks;
  }

  private parseStockFields(code: string, fields: string[]): StockData | null {
    if (fields.length < 3) return null;

    const market = this.getMarketType(code);
    
    if (code.startsWith('sh') || code.startsWith('sz')) {
      return this.parseAStockFields(code, fields, market as 'sh' | 'sz');
    } else if (code.startsWith('hk')) {
      return this.parseHKStockFields(code, fields, market as 'hk');
    } else if (code.startsWith('gb_')) {
      return this.parseUSStockFields(code, fields, market as 'us');
    }

    return this.parseAStockFields(code, fields, market as 'sh' | 'sz');
  }

  private parseAStockFields(code: string, fields: string[], market: 'sh' | 'sz'): StockData {
    const name = fields[0] || this.getStockName(code);
    const open = this.parseNumber(fields[1]);
    const close = this.parseNumber(fields[2]);
    const price = this.parseNumber(fields[3]);
    const high = this.parseNumber(fields[4]);
    const low = this.parseNumber(fields[5]);
    const buy = this.parseNumber(fields[6]);
    const sell = this.parseNumber(fields[7]);
    const volume = this.parseNumber(fields[8]);
    const amount = this.parseNumber(fields[9]);
    const date = fields[30] || '';
    const time = fields[32] || '';

    const change = price - close;
    const changePercent = close !== 0 ? (change / close) * 100 : 0;
    const timeStr = `${date} ${time}`;
    const timeUnix = timeStr.trim() ? new Date(timeStr).getTime() : Date.now();

    return {
      code, name, price, change,
      changePercent: Math.round(changePercent * 100) / 100,
      open, high, low, close, volume, amount, buy, sell,
      time: timeStr, timeUnix, market,
      status: price > 0 ? 1 : 0, type: 'stock',
    };
  }

  private parseHKStockFields(code: string, fields: string[], market: 'hk'): StockData {
    return this.parseAStockFields(code, fields, 'sz');
  }

  private parseUSStockFields(code: string, fields: string[], market: 'us'): StockData {
    const name = fields[0] || this.getStockName(code);
    const price = this.parseNumber(fields[1]);
    const change = this.parseNumber(fields[2]);
    const changePercent = this.parseNumber(fields[3]);
    const dateTime = fields[4] || '';
    const open = this.parseNumber(fields[5]);
    const high = this.parseNumber(fields[6]);
    const low = this.parseNumber(fields[7]);
    const volume = this.parseNumber(fields[10]);
    const close = price - change;

    return {
      code, name, price, change,
      changePercent: Math.round(changePercent * 100) / 100,
      open, high, low, close, volume, amount: 0, buy: 0, sell: 0,
      time: dateTime,
      timeUnix: dateTime ? new Date(dateTime).getTime() : Date.now(),
      market, status: price > 0 ? 1 : 0, type: 'stock',
    };
  }

  getMarketType(code: string): 'sh' | 'sz' | 'bj' | 'hk' | 'us' {
    if (code.startsWith('sh')) return 'sh';
    if (code.startsWith('sz')) return 'sz';
    if (code.startsWith('bj')) return 'bj';
    if (code.startsWith('hk')) return 'hk';
    return 'us';
  }

  getStockName(code: string): string {
    const nameMap: Record<string, string> = {
      'sh000001': '上证指数', 'sh000016': '上证50',
      'sz399001': '深证成指', 'sz399006': '创业板指',
      'sh600519': '贵州茅台', 'sh601318': '中国平安',
      'sh601398': '工商银行', 'sh600036': '招商银行',
      'sh600000': '浦发银行', 'sh600276': '恒瑞医药',
      'sh600030': '中信证券', 'sh600887': '伊利股份',
      'sh601012': '隆基绿能', 'sh600309': '万华化学',
      'sh601668': '中国建筑', 'sh601766': '中国中车',
      'sh600900': '长江电力', 'sh688981': '中芯国际',
      'sz000001': '平安银行', 'sz000002': '万科A',
      'sz000333': '美的集团', 'sz000858': '五粮液',
      'sz002594': '比亚迪', 'sz002415': '海康威视',
      'sz300750': '宁德时代', 'sz300059': '东方财富',
      'hk00700': '腾讯控股', 'hk09988': '阿里巴巴',
      'hk03690': '美团', 'hk01810': '小米集团',
      'gb_aapl': '苹果', 'gb_msft': '微软',
      'gb_tsla': '特斯拉', 'gb_nvda': '英伟达',
    };
    return nameMap[code] || code.toUpperCase();
  }

  async fetchKLineData(code: string, period: string = '240', count: number = 100): Promise<KLineData[]> {
    const url = `https://money.finance.sina.com.cn/quotes_service/api/json_v2.php/CN_MarketData.getKLineData?symbol=${code}&scale=${period}&ma=5&datalen=${count}`;
    
    try {
      const response = await axios.get(url, {
        headers: { 'Referer': this.referer, 'User-Agent': 'Mozilla/5.0' },
        timeout: 10000, responseType: 'text',
      });

      const data = JSON.parse(response.data as string);
      if (!Array.isArray(data)) return [];

      return data.map((item: any) => ({
        day: item.day || '', open: this.parseNumber(item.open),
        high: this.parseNumber(item.high), low: this.parseNumber(item.low),
        close: this.parseNumber(item.close), volume: this.parseNumber(item.volume),
      }));
    } catch (error) {
      console.error('[SinaFinanceSource] K-line fetch error:', error);
      return [];
    }
  }


  async fetchMarketOverview(): Promise<MarketOverview> {
    try {
      const stocks = await this.fetchStockData('sh000001,sz399001,sz399006');
      return {
        shIndex: stocks.find(s => s.code === 'sh000001') || null,
        szIndex: stocks.find(s => s.code === 'sz399001') || null,
        cybIndex: stocks.find(s => s.code === 'sz399006') || null,
        marketStatus: 'trading',
        updateTime: new Date().toISOString(),
      };
    } catch (error) {
      return {
        shIndex: null,
        szIndex: null,
        cybIndex: null,
        marketStatus: 'unknown',
        updateTime: new Date().toISOString(),
      };
    }
  }

  searchStockCodes(query: string): string[] {
    const codes = ['sh600519', 'sh601318', 'sz000001', 'sz300750'];
    return codes.filter(c => c.includes(query.toLowerCase()));
  }

  formatChange(change: number): string {
    return `${change >= 0 ? '+' : ''}${change.toFixed(2)}`;
  }

  formatVolume(volume: number): string {
    if (volume >= 1e8) return `${(volume / 1e8).toFixed(2)}亿`;
    if (volume >= 1e4) return `${(volume / 1e4).toFixed(2)}万`;
    return volume.toString();
  }

  getChangeColor(change: number): string {
    return change > 0 ? '#ef4444' : change < 0 ? '#22c55e' : '#6b7280';
  }

  parseNumber(value: any): number {
    const num = Number(value);
    return isNaN(num) ? 0 : num;
  }

  convertToNewsItem(stockData: StockData): NewsItem {
    return {
      id: `sina-${stockData.code}-${stockData.timeUnix}`,
      title: `${stockData.name} (${stockData.code})`,
      description: `¥${stockData.price.toFixed(2)} ${this.formatChange(stockData.change)}`,
      content: 'Stock market data',
      url: `https://finance.sina.com.cn/realstock/company/${stockData.code}/nc.shtml`,
      source: '新浪财经',
      publishedAt: new Date(stockData.timeUnix).toISOString(),
      category: 'stocks' as NewsCategory,
      isFeatured: Math.abs(stockData.changePercent) > 5,
    };
  }

  sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

export const sinaFinanceSource = new SinaFinanceSource();
export default SinaFinanceSource;
