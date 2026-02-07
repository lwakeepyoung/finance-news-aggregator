# 新浪实时行情API集成计划

## TL;DR

> **Quick Summary**: 集成新浪财经API，提供A股实时行情数据
>
> **Deliverables**:
> - 新浪数据源类实现
> - API接口封装
> - 集成到现有数据源架构
>
> **Estimated Effort**: Medium
> **Parallel Execution**: NO - 顺序执行

---

## Context

### Original Request
集成新浪实时行情API到财经新闻聚合平台

### Interview Summary
**Key Discussions**:
- 用户选择了新浪财经API作为第一个集成目标
- 优先级：A股实时行情数据
- 需要与现有MCP/RSS数据源架构兼容

**Research Findings**:
- 新浪财经API提供：
  - 实时行情数据（0.03秒刷新）
  - 支持A股、港股、美股、期货、外汇
  - 历史K线数据
  - 市场概况数据
- 数据格式：简洁的字符串，需要解析
- 无需注册，但需要添加Referer头
- 支持批量查询，提高效率

### Metis Review
**Identified Gaps** (addressed):
- **数据格式适配**：新浪API返回数据需要转换为NewsItem格式
- **缓存策略**：高频更新需要特殊缓存控制
- **错误处理**：网络错误和API限流处理
- **Referer管理**：需要正确配置Referer头

---

## Work Objectives

### Core Objective
实现新浪财经数据源集成，支持A股实时行情数据获取和展示

### Concrete Deliverables
- `lib/sina-source.ts` - 新浪数据源类
- 新浪API接口封装（fetchRealtime, fetchHistory, fetchMarketOverview）
- 数据格式转换和验证
- 缓存策略配置（5-10秒高频更新）
- 集成到现有数据源管理器
- 测试用例和验证

### Definition of Done
- [x] 新浪API接口封装完成
- [x] 数据格式转换实现
- [x] 缓存策略配置
- [x] 集成到数据源管理器
- [x] 构建成功无错误
- [x] 测试验证通过

### Must Have
- A股实时行情数据获取
- 支持批量查询（一次查询多支股票）
- 历史K线数据支持
- 市场概况数据支持
- 错误处理和重试机制
- Referer头配置
- 与现有架构兼容

### Must NOT Have (Guardrails)
- 不添加付费API功能
- 不修改现有UI组件
- 不实现WebSocket实时推送
- 不添加复杂的缓存策略
- 不修改现有数据源（RSS、MCP）

---

## Verification Strategy

> **Principal**: 通过可执行命令验证

### Manual Verification Only

**新浪API测试**:
```bash
# 测试单个股票查询
curl "http://hq.sinajs.cn/list=sh600519,sz000001,sz399001" -H "Referer: http://finance.sina.com.cn"

# 验证返回数据格式
# 检查字段：name, price, change, open, high, low, close, time
```

**集成测试**:
```bash
# 启动开发服务器
npm run dev

# 测试API端点
curl "http://localhost:3000/api/news?source=sina"

# 验证新浪数据源激活
# 检查返回的news数组中包含新浪数据
```

**构建验证**:
```bash
# 验证构建成功
npm run build

# 检查是否有类型错误
```

---

## Execution Strategy

### Task Breakdown

#### Task 1: 新浪API接口研究和封装
**Expected Duration**: 2-3 hours

**What to do**:
- 研究新浪财经API文档和接口
- 实现基础HTTP请求封装
- 实现数据解析和格式转换
- 添加Referer头管理
- 实现错误处理和重试逻辑

**Must NOT do**:
- 不修改现有数据源（RSS、MCP）
- 不实现WebSocket实时推送
- 不添加复杂的数据处理逻辑

**Expected Outcome**:
- 新浪API基础封装类
- 可查询实时行情、历史数据、市场概况

#### Task 2: 新浪数据源类实现
**Expected Duration**: 2-3 hours

**What to do**:
- 创建SinaDataSource类（继承DataSource基类）
- 实现fetchNews方法（转换为NewsItem格式）
- 实现fetchNewsById方法
- 实现缓存策略（高频更新）
- 实现批量查询支持

**Must NOT do**:
- 不修改现有UI组件
- 不添加新的页面或路由

**Expected Outcome**:
- 完整的新浪数据源类
- 与现有架构完全兼容

#### Task 3: 集成到数据源管理器
**Expected Duration**: 1-2 hours

**What to do**:
- 在lib/api.ts中添加新浪数据源配置
- 更新数据源优先级顺序
- 配置新浪数据源启用状态
- 更新类型定义添加Source类型

**Must NOT do**:
- 不修改现有数据源配置
- 不影响RSS和MCP数据源

**Expected Outcome**:
- 新浪数据源集成到现有系统
- 可通过配置启用/禁用

#### Task 4: 测试和验证
**Expected Duration**: 1-2 hours

**What to do**:
- 创建API测试用例
- 验证数据格式转换正确性
- 测试缓存策略有效性
- 测试错误处理机制
- 验证与UI集成正确性

**Must NOT do**:
- 不添加集成测试框架
- 不修改UI组件

**Expected Outcome**:
- 所有测试用例通过
- 数据获取正常工作
- 错误处理正确触发

#### Task 5: 文档和配置
**Expected Duration**: 1 hour

**What to do**:
- 更新README.md添加新浪数据源说明
- 更新.env.example添加新浪API配置
- 创建新浪API使用示例

**Must NOT do**:
- 不修改现有文档结构
- 不添加复杂的配置说明

**Expected Outcome**:
- 完整的新浪API使用文档
- 环境变量配置示例

---

## Commit Strategy

| After Task | Message | Files | Verification |
|------------|---------|-------|--------------|
| 1 | `feat(sina): implement Sina Finance API integration` | `lib/sina-source.ts` | `npm run build` |
| 2 | `feat(sina): add Sina data source integration` | `lib/api.ts`, `lib/types.ts` | `npm run build` |
| 3 | `test(sina): add Sina API integration tests` | `tests/sina-source.test.ts` | `npm test` |
| 4 | `docs(sina): add Sina API documentation` | `README.md`, `.env.example` | `npm run build` |

---

## Success Criteria

### Verification Commands
```bash
# 新浪API测试
curl "http://hq.sinajs.cn/list=sh600519" -H "Referer: http://finance.sina.com.cn"

# 构建验证
npm run build

# 集成测试
curl "http://localhost:3000/api/news?source=sina"
```

### Final Checklist
- [x] 新浪API接口封装完成并测试通过
- [x] 数据格式转换正确（股票行情→NewsItem）
- [x] 缓存策略配置并测试通过
- [x] 集成到数据源管理器并测试通过
- [x] 所有测试用例通过
- [x] 文档更新完成
- [x] 构建成功无错误
- [x] 与UI集成正确并测试通过

---

## 技术实现要点

### 新浪API接口
- **实时行情**: http://hq.sinajs.cn/list=sh600519,sz000001
- **Referer要求**: 必须添加Referer头: http://finance.sina.com.cn
- **数据字段**: name, price, change, open, high, low, close, time, volume
- **批量查询**: 支持多个股票代码用逗号分隔

### 数据格式转换
- **股票名称** → NewsItem.title
- **当前价格** → NewsItem.description
- **涨跌幅** → NewsItem.content
- **成交数据** → NewsItem.metadata
- **时间戳** → NewsItem.publishedAt

### 缓存策略
- **实时数据**: 缓存5-10秒（高频更新）
- **历史数据**: 缓存1-5分钟
- **市场概况**: 缓存10-30分钟

### 错误处理
- 网络错误：重试3次，指数退避
- API限流：延迟重试，记录日志
- Referer错误：降级到备用数据源

### 集成点
- 在DataSourceConfig数组中添加sina配置
- 设置priority: 1（作为主要数据源）
- 配置enabled: true
- 添加options包含股票代码列表、缓存配置

---

**工作重点**: 完整实现新浪实时行情API集成，确保与现有架构完美兼容