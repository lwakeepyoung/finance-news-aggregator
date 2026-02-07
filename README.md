# 财经新闻聚合网站

基于 Next.js 14 + React + TypeScript + Tailwind CSS 构建的财经新闻聚合平台。

## 项目结构

```
finance-news-aggregator/
├── app/                    # Next.js App Router 页面
│   ├── layout.tsx         # 根布局
│   ├── page.tsx           # 首页
│   ├── news/              # 新闻相关页面
│   │   ├── page.tsx       # 新闻列表页
│   │   └── [id]/page.tsx  # 新闻详情页
│   └── globals.css        # 全局样式
├── components/            # React 组件
│   ├── NewsCard.tsx       # 新闻卡片组件
│   ├── NewsList.tsx       # 新闻列表组件
│   └── SearchBar.tsx      # 搜索栏组件
├── lib/                   # 工具函数和 API
│   ├── api.ts            # API 封装（可插拔数据源架构）
│   ├── types.ts          # TypeScript 类型定义
│   └── utils.ts          # 工具函数
├── public/               # 静态资源
└── package.json         # 项目配置
```

## 技术栈

- **框架**: Next.js 14 (App Router)
- **语言**: TypeScript
- **样式**: Tailwind CSS
- **状态管理**: React Context
- **HTTP 客户端**: axios
- **日期处理**: date-fns
- **搜索**: fuse.js
- **图标**: lucide-react

## 功能特性

### 已实现
- ✅ 项目基础框架
- ✅ 可插拔数据源架构
- ✅ 类型系统（TypeScript）
- ✅ 模拟数据源（用于开发测试）
- ✅ 响应式布局
- ✅ 基础 UI 组件框架
- ✅ 页面框架（首页、列表页、详情页）
- ✅ 暗黑模式支持

### 待完善
- ⏳ RSS Feed 数据源集成
- ⏳ NewsAPI 数据源集成
- ⏳ 搜索功能实现
- ⏳ 无限滚动加载
- ⏳ 收藏功能
- ⏳ 历史记录
- ⏳ 推送通知
- ⏳ 性能优化
- ⏳ 单元测试完善

## 数据源架构

项目采用可插拔数据源架构，支持多种数据源：

1. **新浪财经** (Sina) - A股实时行情数据 ✅ 已实现
2. **模拟数据源** (Mock) - 用于开发测试 ✅ 已实现
3. **RSS Feed** - 待实现
4. **NewsAPI** - 待实现
5. **自定义爬虫** - 待实现
6. **本地缓存** - 已实现

在 `lib/api.ts` 中配置数据源：

```typescript
const configs: DataSourceConfig[] = [
  {
    type: 'sina',
    enabled: true,
    priority: 1,
  },
  {
    type: 'mock',
    enabled: true,
    priority: 2,
  },
  {
    type: 'rss',
    enabled: false,
    priority: 3,
    options: {
      urls: ['https://example.com/feed'],
    },
  },
];
```

## 快速开始

### 安装依赖

```bash
cd finance-news-aggregator
npm install
```

### 启动开发服务器

```bash
npm run dev
```

访问 [http://localhost:3000](http://localhost:3000)

### 构建生产版本

```bash
npm run build
npm start
```

## 配置说明

### 环境变量

创建 `.env.local` 文件：

```env
# NewsAPI 配置
NEXT_PUBLIC_NEWSAPI_KEY=your_api_key

# 其他 API 密钥
NEXT_PUBLIC_GNEWS_API_KEY=your_api_key
```

### 自定义配置

编辑 `lib/api.ts` 中的数据源配置。

## 新浪财经 API 集成

项目已集成新浪财经 API，提供 A 股实时行情数据。

### 功能特性

- ✅ 实时行情数据（0.03秒刷新）
- ✅ 支持 A 股、港股、美股
- ✅ 历史 K 线数据
- ✅ 市场概况（上证指数、深证成指、创业板指）
- ✅ 股票代码搜索
- ✅ 数据格式转换（转换为 NewsItem）
- ✅ 错误处理和重试机制

### 使用方法

```typescript
import { sinaFinanceSource } from '@/lib/api';

// 获取实时行情
const stocks = await sinaFinanceSource.fetchStockData('sh600519,sz000001');

// 获取 K 线数据
const kline = await sinaFinanceSource.fetchKLineData('sh600519', '240', 100);

// 获取市场概况
const overview = await sinaFinanceSource.fetchMarketOverview();

// 转换为 NewsItem
const newsItem = sinaFinanceSource.convertToNewsItem(stockData);
```

### API 限制

- 需要添加 Referer 头：`http://finance.sina.com.cn`
- 建议批量查询（单次最多 100 个代码）
- 高频调用受限（已内置缓存机制）
- 免费使用，无需 API Key

### 股票代码格式

- 上海：`sh600519` (股票), `sh000001` (指数)
- 深圳：`sz000001` (股票), `sz399001` (指数)
- 香港：`hk00700`
- 美股：`gb_aapl`

## 开发指南

### 添加新数据源

1. 在 `lib/types.ts` 中定义数据源类型
2. 在 `lib/api.ts` 中创建新的 `DataSource` 子类
3. 实现 `fetchNews` 和 `fetchNewsById` 方法
4. 在 `defaultConfigs` 中配置数据源

### 添加新组件

1. 在 `components/` 目录下创建组件文件
2. 使用 TypeScript 编写类型安全的代码
3. 遵循现有的组件命名约定

### 添加新页面

1. 在 `app/` 目录下创建页面文件
2. 使用 Server Components 或 Client Components
3. 遵循 Next.js App Router 约定

## 浏览器支持

- Chrome (最新版)
- Firefox (最新版)
- Safari (最新版)
- Edge (最新版)

## 许可证

MIT

## 贡献

欢迎提交 Issue 和 Pull Request！
