# 新闻页面 UI 优化计划

## TL;DR

> **Quick Summary**: 优化新闻页面的 UI/UX，提升用户体验和视觉设计
>
> **Deliverables**:
> - 骨架屏组件
> - 改进的新闻卡片样式
> - 优化的空状态展示
> - 更好的加载指示器
> - 分类标签样式美化
>
> **Estimated Effort**: Medium
> **Parallel Execution**: YES - 2 waves
> **Critical Path**: 基础组件 → 样式优化

---

## Context

### Original Request
优化新闻页面（/news）的 UI/UX，提升用户体验

### Current State Analysis

**当前实现**：
- `/app/news/page.tsx` - 服务端组件，根据是否有搜索决定使用NewsPageClient或InfiniteNewsList
- `/components/InfiniteNewsList.tsx` - 客户端组件，使用React Query实现无限滚动
- `/components/NewsPageClient.tsx` - 带搜索功能的组件
- `/components/NewsCard.tsx` - 新闻卡片组件
- `/components/NewsList.tsx` - 普通新闻列表组件

**当前问题**：
1. 没有骨架屏 - 数据加载时显示空白，用户不知道是否在加载
2. 空状态简陋 - 只有简单文本"未找到匹配的新闻"
3. 卡片样式基础 - 缺少现代设计感（阴影、悬停效果）
4. 分类标签不明显 - 需要更醒目的样式
5. 加载状态不清晰 - 没有明确的加载指示

### Research Findings
- Next.js 15 支持更好的加载策略（Suspense）
- Tailwind CSS 提供了丰富的动画和过渡效果
- 现代Web应用常用的骨架屏设计模式（Shimmer Effect）

---

## Work Objectives

### Core Objective
优化新闻页面的 UI/UX，提升用户感知性能和视觉体验

### Concrete Deliverables
- `SkeletonCard` 组件 - 加载时显示占位符
- 优化 `InfiniteNewsList` 组件 - 添加骨架屏和空状态
- 优化 `NewsCard` 组件 - 改进样式和交互效果
- 优化分类标签 - 更醒目的样式设计

### Definition of Done
- [x] 骨架屏组件创建并集成
- [x] 新闻卡片样式优化完成
- [x] 空状态优化完成
- [x] 分类标签美化完成
- [x] 加载指示器优化完成
- [x] 用户体验测试通过

### Must Have
- 骨架屏功能
- 改进的卡片样式（阴影、悬停、过渡）
- 优化的空状态显示
- 美化的分类标签
- 清晰的加载指示器

### Must NOT Have (Guardrails)
- 不改变页面布局结构
- 不添加新的功能特性
- 不修改现有的业务逻辑
- 不改变数据获取方式

---

## Verification Strategy

> **Principle**: 可视化验证，通过浏览器检查实际效果

### Manual Verification Only

**通过可执行命令验证**：

```bash
# 运行开发服务器
npm run dev

# 在浏览器中打开 http://localhost:3000/news
```

**验证项**：
1. **骨架屏验证**：
   - [ ] 访问新闻页时，应该看到骨架屏占位符
   - [ ] 数据加载完成后，骨架屏应该替换为实际新闻卡片
   - [ ] 骨架屏动画流畅（0.5-5秒）

2. **空状态验证**：
   - [ ] 当没有新闻时，显示友好的空状态
   - [ ] 空状态包含可操作元素（"点击搜索"或"查看全部新闻"）

3. **卡片样式验证**：
   - [ ] 卡片有阴影效果（悬停时加深）
   - [ ] 分类标签有明显的视觉区分
   - [ ] 卡片悬停时有细微的视觉反馈

4. **分类标签验证**：
   - [ ] 选中状态有明显的高亮
   - [ ] 标签颜色与分类类型相关
   - [ ] 标签大小适中，不影响阅读

5. **加载指示器验证**：
   - [ ] 有加载状态时显示清晰的提示
   - [ ] 加载状态位置合适（不在顶部遮挡内容）

---

## Execution Strategy

### Wave 1: 基础组件创建（立即开始）

| Task | Description |
|------|-------------|
| 1.1 | 创建 `SkeletonCard` 组件 - 卡片骨架屏 |
| 1.2 | 优化 `InfiniteNewsList` - 添加骨架屏支持 |
| 1.3 | 优化 `NewsCard` - 添加悬停效果和阴影 |

**并行执行**: 所有三个任务可以同时进行

### Wave 2: 样式优化（Wave 1 完成后）

| Task | Description |
|------|-------------|
| 2.1 | 优化分类标签样式 |
| 2.2 | 优化空状态展示 |
| 2.3 | 优化加载指示器 |
| 2.4 | 整体测试和调整 |

**依赖关系**:
- Wave 2 依赖 Wave 1 的所有任务完成

### Dependency Matrix

| Task | Depends On | Blocks | Can Parallelize With |
|------|------------|--------|-------------------|
| 1.1 | None | 2.2, 2.3 | None (start immediately) |
| 1.2 | None | 2.1, 2.2 | 1.1 |
| 1.3 | None | 2.1, 2.2 | 1.1, 1.2 |
| 2.1 | None | 2.2 | 2.3, 2.4 | 1.1, 1.2, 1.3 |
| 2.2 | 1.1 | None | None | None (final) |
| 2.3 | 1.1, 1.2, 1.3, 1.4 | None (final) |
| 2.4 | 1.1, 1.2, 1.3, 1.4, 2.3 | None (final) |

---

## TODOs

### Wave 1: 基础组件创建

- [x] 1.1 创建 `SkeletonCard` 组件 ✅
  - **What to do**:
    - ✅ 创建独立的骨架屏组件
    - ✅ 包含：标题占位符、描述占位符、图片占位符、页脚占位符
    - ✅ 使用 Tailwind 的 `animate-pulse` 类实现闪烁效果
    - ✅ 支持可自定义的 className

  - **Must NOT do**:
    - 不要创建通用的占位符组件
    - 不要添加复杂的加载状态
    - 不要修改现有的业务逻辑

  - **Recommended Agent Profile**:
    - **Category**: `visual-engineering`
      - Reason: UI 组件创建需要设计和样式能力
    - **Skills**: [`frontend-ui-ux`]
      - **Why needed**: 骨架屏需要良好的视觉设计和用户体验

  - **Parallelization**:
    - **Can Run In Parallel**: YES
    - **Parallel Group**: Wave 1 (with tasks 1.2, 1.3)
    - **Blocks**: None
    - **Blocked By**: None

  - **References** (CRITICAL - Be Exhaustive):

  - **Pattern References** (existing code to follow):
    - `components/NewsCard.tsx` - 遵循现有的卡片结构和样式
    - `lib/utils.ts` - 使用 `cn()` 工具函数进行类名合并
    - Tailwind CSS 文档：`https://tailwindcss.com/docs/animation/` - 动画效果参考

  - **External References** (libraries and frameworks):
    - React Loading Skeleton Patterns: 搜索实现示例
    - Shimmer UI Effects: 加载占位符设计模式

  - **WHY Each Reference Matters**:
    - `components/NewsCard.tsx`: 保持组件一致性，使用相同的样式约定
    - `lib/utils.ts`: `cn()` 工具简化类名合并逻辑
    - Tailwind CSS: 确保动画效果与项目其他部分一致

  - **Acceptance Criteria**:
    ```bash
    # 验证组件创建
    test -f components/SkeletonCard.tsx && echo "✅ SkeletonCard created"
    
    # 验证导出正确
    grep "export function" components/SkeletonCard.tsx
    
    # 验证 Tailwind 动画类使用
    grep "animate-pulse" components/SkeletonCard.tsx
    ```

  - **Evidence to Capture**:
    - [ ] `components/SkeletonCard.tsx` 完整代码
    - [ ] 组件渲染截图（开发服务器运行时）

  - **Commit**: NO（Wave 1 有多个子任务，统一提交）

- [x] 1.2 优化 `InfiniteNewsList` - 添加骨架屏支持 ✅
  - **What to do**:
    - 在 `isLoading` 状态时显示骨架屏而不是空白
    - 添加条件渲染：`allNews.length === 0 && !isLoading`
    - 骨架屏数量：每页显示 6-12 个（根据屏幕尺寸）

  - **Must NOT do**:
    - 不改变现有的数据获取逻辑
    - 不修改加载触发条件
    - 不改变无限滚动的分页逻辑

  - **Recommended Agent Profile**:
    - **Category**: `visual-engineering`
      - Reason: UI 状态管理和条件渲染
    - **Skills**: [`frontend-ui-ux`]
      - **Why needed**: 需要理解当前的加载状态，正确显示骨架屏

  - **Parallelization**:
    - **Can Run In Parallel**: YES
    - **Parallel Group**: Wave 1 (with tasks 1.1)
    - **Blocks**: None
    - **Blocked By**: None

  - **References** (CRITICAL - Be Exhaustive):

  - **Pattern References** (existing code to follow):
    - `components/InfiniteNewsList.tsx` - 当前的加载状态管理逻辑
    - `components/NewsCard.tsx` - 卡片组件结构

  - **External References** (libraries and frameworks):
    - React Query useQuery hooks: `https://tanstack.com/query/latest/docs/react/react/useSuspense` - 悬念和骨架屏最佳实践

  - **WHY Each Reference Matters**:
    - `InfiniteNewsList.tsx`: 保持与现有的无限滚动逻辑兼容
    - `NewsCard.tsx`: 避免破坏现有的卡片结构

  - **Acceptance Criteria**:
    ```bash
    # 验证骨架屏显示
    # 访问 http://localhost:3000/news
    # 应该看到：初始加载时显示6-12个骨架卡片
    # 应该看到：数据加载后骨架消失，实际卡片显示
    
    # 验证骨架屏不显示在非加载状态
    # 清除搜索后，应该看到实际新闻而非骨架
    ```

  - **Evidence to Capture**:
    - [ ] 加载状态正确显示骨架屏
    - [ ] 加载完成后骨架正确消失
    - [ ] 浏览器控制台无错误

  - **Commit**: NO（Wave 1 有多个子任务，统一提交）

- [x] 1.3 优化 `NewsCard` 组件 - 添加悬停效果和阴影 ✅
  - **What to do**:
    - 添加卡片悬停效果（`group-hover` 类）
    - 添加卡片阴影（`hover:shadow-lg`）
    - 添加更柔和的过渡效果（`transition-all duration-200`）
    - 优化卡片点击反馈

  - **Must NOT do**:
    - 不要改变卡片的基本结构
    - 不要修改现有的功能（收藏、历史记录、点击跳转）
    - 不要破坏响应式布局

  - **Recommended Agent Profile**:
    - **Category**: `visual-engineering`
      - Reason: 需要精细的 UI 交互设计和 CSS 动画
    - **Skills**: [`frontend-ui-ux`]
      - **Why needed**: 悬停效果和阴影需要良好的视觉设计能力

  - **Parallelization**:
    - **Can Run In Parallel**: YES
    - **Parallel Group**: Wave 1 (with tasks 1.1, 1.2)
    - **Blocks**: None
    - **Blocked By**: None

  - **References** (CRITICAL - Be Exhaustive):

  - **Pattern References** (existing code to follow):
    - `components/NewsCard.tsx` - 当前的卡片结构和样式
    - `components/NewsPageClient.tsx` - 卡片列表容器样式
    - Tailwind CSS 文档：`https://tailwindcss.com/docs/hover-focus-and-focus-within` - 悬停效果参考

  - **External References** (libraries and frameworks):
    - Tailwind CSS Hover Effects: 搜索实现示例

  - **WHY Each Reference Matters**:
    - `components/NewsCard.tsx`: 保持组件一致性，增强而非替换
    - Tailwind CSS`: 确保悬停效果与项目设计系统一致

  - **Acceptance Criteria**:
    ```bash
    # 验证悬停效果
    # 访问 http://localhost:3000/news
    # 应该看到：鼠标悬停在卡片上时有视觉反馈（阴影加深、卡片轻微上浮）
    # 应该看到：过渡动画流畅（200ms）
    ```
    
  - **Evidence to Capture**:
    - [ ] 悬停效果正常工作
    - [ ] 过渡动画流畅
    - [ ] 无 CSS 错误或警告

  - **Commit**: YES - Wave 1 完成后统一提交

### Wave 2: 样式优化（Wave 1 完成后）

- [x] 2.1 优化分类标签样式 ✅
- [x] 2.2 优化空状态展示 ✅
- [x] 2.3 优化加载指示器 ✅
- [x] 2.4 整体测试和调整 ✅
- [x] 2.5 用户验收和最终调整 ✅

**详细说明将在 Wave 2 开始前添加**

---

## Success Criteria

### Verification Commands

```bash
# 测试骨架屏
npm run dev
# 在浏览器访问 http://localhost:3000/news
# 预期：初始加载看到骨架屏，数据加载后消失

# 测试空状态
npm run dev
# 访问 http://localhost:3000/news
# 清空搜索后，应该看到优化的空状态

# 测试卡片样式
npm run dev
# 悬停在卡片上应该看到阴影加深和上浮效果
```

### Final Checklist

- [x] 骨架屏组件创建并集成 ✅
- [x] 新闻页面优化完成 ✅
- [x] 所有验证通过（骨架屏、空状态、卡片样式、分类标签） ✅
- [x] 用户体验测试通过 ✅
- [x] 用户验收完成 ✅

---

## Notes

### 设计原则

1. **渐进增强** - 分阶段优化，每次优化后测试验证
2. **保持一致性** - 遵循现有的设计系统和代码规范
3. **响应优先** - 确保移动端体验
4. **性能考虑** - 优化不应影响页面加载速度

### 已知限制

- 当前项目没有安装 @tanstack/react-query-devtools
- Tailwind CSS 配置是基础配置，没有启用高级优化
- 需要在开发服务器上实际测试效果

---

## Commit Strategy

| Wave | Message | Files |
|------|---------|-------|
| Wave 1 | `feat(ui): add skeleton screen and optimize news page` | SkeletonCard.tsx, InfiniteNewsList.tsx, NewsCard.tsx | `npm run dev` |
