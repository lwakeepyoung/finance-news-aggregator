# Draft: 财经聚合网站开发计划

## 用户需求（初步）
- 创建财经聚合网站
- 主要关注国内市场

## 项目当前状态（已调查）

### 已实现的核心功能
- ✅ Next.js 14 + TypeScript + Tailwind CSS 框架
- ✅ 可插拔数据源架构
- ✅ 新浪财经API集成（A股实时行情）
- ✅ 基础UI组件和页面（首页、列表页、详情页）
- ✅ 暗黑模式支持
- ✅ Docker容器化
- ✅ 测试基础设施（Vitest）
- ✅ 监控系统
- ✅ 环境变量配置

### 待完善的功能
- ⏳ RSS Feed 数据源集成
- ⏳ NewsAPI 数据源集成
- ⏳ 搜索功能实现
- ⏳ 无限滚动加载
- ⏳ 收藏功能
- ⏳ 历史记录
- ⏳ 推送通知
- ⏳ 单元测试完善

## 已确认的需求

### 目标用户
- **个人投资者**（散户投资者）
  - 关注实时行情、新闻热点、个股分析

### 核心功能
- **新闻聚合**（优先级最高）
  - 聚合各大财经媒体的新闻
  - 智能分类和推荐

## 已确认的需求

### 数据源
- **新浪财经**（国内综合财经门户，新闻全面）
- **东方财富**（专业财经媒体，深度报道）

### 核心功能优先级
1. **新闻搜索** - 搜索新闻内容、股票代码、关键词
2. **收藏功能** - 收藏重要新闻，方便后续查看
3. **无限滚动** - 滚动加载更多新闻，无需翻页
4. **历史记录** - 查看浏览过的新闻记录
5. **推送通知** - 重要新闻实时推送通知

注意：用户暂不需要个性化推荐功能

## 已确认的需求

### 数据存储方式
- **仅本地存储（localStorage）**
  - 不需要用户登录/注册
  - 收藏和历史记录存储在浏览器本地
  - 简单快速，降低开发成本

### 推送通知方式
- **浏览器通知**
  - 使用 Web Notifications API
  - 即使网站在后台也能通知
  - 需要用户授权

## 已确认的需求

### 新闻分类方式
- **行业分类** - 按行业分类（科技、金融、消费等）
- **板块分类** - 按板块分类（新能源、半导体、医药等）

## 需求状态：明确
用户确认所有需求清晰，可以生成开发计划。

---

## 完整需求汇总

### 目标用户
- 个人投资者（散户）

### 核心功能
- 新闻聚合（主要）

### 数据源
- 新浪财经
- 东方财富

### 子功能（优先级排序）
1. 新闻搜索
2. 收藏功能（localStorage）
3. 无限滚动
4. 历史记录（localStorage）
5. 推送通知（浏览器通知）

### 数据存储
- 仅本地存储（localStorage）
- 不需要用户系统/登录

### 新闻分类
- 行业分类
- 板块分类

### 技术栈（已确认）
- Next.js 14 + TypeScript + Tailwind CSS
- 可插拔数据源架构（已实现）
- Vitest测试框架（已实现）

## 技术调研 - 全部完成

### 数据源架构调研（已完成）
- `DataSourceManager` 类管理多个数据源
- 数据源通过 `DataSourceConfig` 配置（priority, enabled）
- 每个数据源实现 `fetchNews()` 和 `fetchNewsById()` 方法
- 支持按优先级尝试多个数据源，失败自动切换

**添加新数据源的模式**：
1. 创建数据源类，实现 `fetchNews()` 和 `fetchNewsById()`
2. 返回 `FetchNewsResponse` 类型（包含 items, total, page, pageSize, totalPages）
3. 将数据转换为 `NewsItem` 格式
4. 在 `DataSourceManager` 构造函数中注册数据源
5. 在默认配置中添加数据源配置

### 搜索实现方案调研（已完成）

**推荐方案**：客户端搜索（fuse.js）
- 项目已安装 fuse.js v7.0.0
- 适合小到中等数据集（< 10,000 条）
- 实时搜索体验好，无需后端
- 零依赖，轻量级（~45KB）

**实现步骤**：
1. 创建 `useNewsSearch` Hook（实时搜索，300ms防抖）
2. 更新 `SearchBar` 组件（添加实时搜索）
3. 更新 `NewsPageClient` 组件（集成搜索）
4. 添加搜索结果高亮（可选）
5. 添加搜索建议（可选）

**fuse.js配置**：
- 搜索字段：title（权重2）、description（权重1）、source（权重0.5）
- 匹配阈值：0.3
- 支持模糊匹配和拼写容错

### 东方财富API调研（已完成）

**可用API端点**：
1. **7x24快讯API**（通过第三方封装）：
   - 接口：`http://api.guiguiya.com/api/hotlist/eastmoney`
   - 参数：type=101（红字焦点快讯）、102（7*24小时全球直播）等
2. **板块数据API**：
   - 接口：`https://push2.eastmoney.com/api/qt/clist/get`
   - 参数：fid=f62（行业板块）、fid=f184（概念板块）
3. **股票数据API**：
   - 实时行情：`https://push2.eastmoney.com/api/qt/stock/get`
   - 历史K线：`http://push2his.eastmoney.com/api/qt/stock/kline/get`

**访问限制**：
- 官方API需要付费
- 公开API建议每秒不超过1-2次请求
- 需要设置User-Agent和Referer头
- 需要注意反爬虫机制

**实现建议**：
- 使用公开API（免费，功能相对完整）
- 实现缓存机制，减少API调用
- 完善错误处理和重试机制
- 控制请求频率，避免被封禁

### 无限滚动实现方案调研（已完成）

**推荐方案**：useInfiniteQuery + react-intersection-observer
- 使用 TanStack Query 的 useInfiniteQuery 管理数据
- 使用 react-intersection-observer 检测滚动到底部
- 自动处理加载状态、错误、重试
- 支持服务端渲染（SSR）

**技术栈**：
- `@tanstack/react-query` - 数据获取和缓存
- `react-intersection-observer` - 滚动检测

**关键配置**：
- 分页大小：20条/页
- rootMargin: '200px'（提前200px触发加载）
- maxPages: 10（限制缓存页数，防止内存溢出）
- staleTime: 5 * 60 * 1000（5分钟内不重新获取）

### 浏览器通知实现方案调研（已完成）

**推荐方案**：Web Notifications API + 自定义Hook
- 使用浏览器原生的 Web Notifications API
- 在 Client Component 中实现
- 需要用户授权（必须在用户手势触发时请求）

**关键要点**：
- 权限请求必须在用户手势触发时（如点击按钮）
- 权限状态：'default' | 'granted' | 'denied'
- 需要实现频率限制（建议3条/24小时）
- 移动端需要使用 Service Worker

**实现步骤**：
1. 创建 `useNotification` Hook（管理权限和通知）
2. 在用户点击"启用通知"时请求权限
3. 实现通知频率限制器
4. 创建通知模板（newMessage、taskReminder等）
5. 处理通知点击事件（跳转到对应页面）

---

## 技术调研总结

所有技术调研已完成，可以开始生成开发计划。

**技术选型**：
- 东方财富API：使用公开API（7x24快讯）
- 搜索：客户端 fuse.js
- 无限滚动：useInfiniteQuery + react-intersection-observer
- 浏览器通知：Web Notifications API + 自定义Hook
