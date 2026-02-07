# 财经新闻聚合平台 - 生产部署准备计划

## TL;DR

> **Quick Summary**: 完成生产部署准备，添加测试基础设施，优化性能和用户体验
> 
> **Deliverables**:
> - 生产环境配置文件
> - Docker 部署配置
> - 基础测试基础设施
> - 性能优化实施
> - 部署文档
>
> **Estimated Effort**: Medium
> **Parallel Execution**: YES - 3 waves
> **Critical Path**: 环境配置 → 测试部署

---

## Context

### Original Request
准备项目进行生产部署，完善测试基础设施，优化性能和用户体验

### Interview Summary
**Key Discussions**:
- 项目核心功能已 95% 完成
- 监控系统已完整实现并验证
- 当前缺少：测试基础设施、生产配置、性能优化
- 用户希望项目具备生产部署条件

**Research Findings**:
- Next.js 15 支持 Docker 部署
- 项目当前可以成功构建，无错误
- 监控 API 正常工作
- 需要添加 .env 配置和环境变量管理

### Metis Review
**Identified Gaps** (addressed):
- **生产配置缺失**: 添加 .env.example 和环境变量文档
- **测试基础设施缺失**: 添加基础测试框架和示例测试
- **部署配置缺失**: 添加 Dockerfile 和 docker-compose.yml
- **性能优化不足**: 添加图片优化和代码分割配置
- **文档不完整**: 补充部署和运维文档

---

## Work Objectives

### Core Objective
完成生产部署准备工作，建立测试基础设施，优化性能

### Concrete Deliverables
- `.env.example` 模板文件
- `Dockerfile` 和 `docker-compose.yml`
- 基础测试框架配置
- 性能优化配置
- 部署文档和指南

### Definition of Done
- [ ] 可以使用 `.env.example` 创建 `.env.local`
- [ ] 可以使用 Docker Compose 启动项目
- [ ] 可以运行基础测试套件
- [ ] Next.js 构建包含性能优化
- [ ] 部署文档完整且可执行

### Must Have
- 环境变量配置系统
- Docker 容器化支持
- 基础测试框架（至少一个示例测试）
- Next.js Image 优化配置
- 完整的部署文档

### Must NOT Have (Guardrails)
- 不添加复杂的高级功能（无限滚动、收藏等）
- 不重构现有架构
- 不添加第三方服务依赖（数据库、Redis 等）
- 不实现用户认证系统
- 不添加付费 API 服务

---

## Verification Strategy

> **Principle**: 自动化验证，无需用户手动操作

### Manual Verification Only

**通过可执行命令验证**：

**环境配置测试**:
```bash
# 复制环境变量模板
cp .env.example .env.local

# 验证文件存在
test -f .env.local && echo "✅ .env.local exists"

# 验证构建包含环境变量
npm run build
```

**Docker 部署测试**:
```bash
# 构建 Docker 镜像
docker build -t finance-news-aggregator .

# 使用 Docker Compose 启动
docker compose up -d

# 验证容器运行
docker compose ps

# 测试访问
curl http://localhost:3000/api/news
```

**测试框架测试**:
```bash
# 运行测试
npm test

# 验证测试通过
echo $? # 应该返回 0
```

**性能优化验证**:
```bash
# 构建生产版本
npm run build

# 检查优化输出
ls -lh .next/static/chunks

# 验证图片优化
grep -r "image" .next/server/app/ | head -3
```

---

## Execution Strategy

### Parallel Execution Waves

```
Wave 1 (Start Immediately):
├── Task 1: 环境变量配置
└── Task 2: Docker 配置

Wave 2 (After Wave 1):
├── Task 3: 测试基础设施
└── Task 4: 性能优化配置

Wave 3 (After Wave 2):
├── Task 5: 部署文档
└── Task 6: 验证和测试
```

### Dependency Matrix

| Task | Depends On | Blocks | Can Parallelize With |
|------|------------|--------|-------------------|
| 1 | None | 2, 3 | None (start first) |
| 2 | None | 6 | 1 |
| 3 | 1 | 5 | 2 |
| 4 | None | 6 | 2, 3 |
| 5 | 3, 4 | 6 | 3, 4 |
| 6 | 5 | None | None (final) |

### Agent Dispatch Summary

| Wave | Tasks | Recommended Agents |
|------|-------|-----------------|
| 1 | 1, 2 | delegate_task(category="quick", load_skills=[], run_in_background=true) |
| 2 | 3, 4 | delegate_task(category="quick", load_skills=[], run_in_background=true) |
| 3 | 5, 6 | delegate_task(category="quick", load_skills=[], run_in_background=true) |

---

## TODOs

- [x] 1. 环境变量配置系统
- [x] 2. Docker 容器化配置
- [x] 3. 基础测试基础设施
- [x] 4. 性能优化配置
- [x] 5. 部署文档和指南

  **What to do**:
  - 创建详细的部署指南（`DEPLOYMENT.md`）
  - 更新主 README 添加部署章节
  - 添加环境配置说明
  - 提供本地开发和生产部署步骤
  - 添加故障排除指南

  **Must NOT do**:
  - 不添加 CI/CD 配置（GitHub Actions、Vercel 等）
  - 不添加监控和告警配置
  - 不添加运维手册
  - 不修改生产环境构建逻辑

  **Recommended Agent Profile**:
  > **Category**: `writing`
    - Reason: 文档编写任务，需要清晰的写作和结构化能力
  - **Skills**: 无需特定技能
    - 原因: 部署文档是标准的技术写作，无需特殊技能

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 3 (with Task 6)
  - **Blocks**: None
  - **Blocked By**: None

  **References** (CRITICAL - Be Exhaustive):

  **Pattern References** (existing code to follow):
  - `README.md` - 现有文档结构和风格（需要匹配）
  - `COMPLETION_SUMMARY.md` - 项目总结（作为部署参考）
  - `package.json` - 项目依赖和脚本（用于部署命令）
  - `examples/README.md` - 示例文档风格参考

  **External References** (libraries and frameworks):
  - Next.js Deployment docs: `https://nextjs.org/docs/deployment` - 部署指南参考
  - Docker docs: `https://docs.docker.com/compose/` - Docker Compose 参考文档
  - Vercel docs: `https://vercel.com/docs/deployments/overview` - 平台特定部署参考

  **WHY Each Reference Matters**:
  - `README.md`: 保持文档风格和格式一致性
  - `COMPLETION_SUMMARY.md`: 复用项目总结中的状态信息，避免重复编写
  - `package.json`: 确保部署命令和依赖说明准确
  - 部署文档: 遵循官方文档的最佳实践和推荐流程

  **Acceptance Criteria**:

  > **CRITICAL: AGENT-EXECUTABLE VERIFICATION ONLY**

  ```bash
  # 验证 DEPLOYMENT.md 创建
  test -f DEPLOYMENT.md && echo "✅ DEPLOYMENT.md exists"
  
  # 验证文档包含必需章节
  grep -E "环境配置|Docker|本地部署|生产部署|故障排除" DEPLOYMENT.md
  
  # 验证 README 更新
  grep -E "部署|Deploy" README.md
  
  # 验证文档格式正确
  cat DEPLOYMENT.md | wc -l
  ```

  **Evidence to Capture**:
  - [ ] `DEPLOYMENT.md` 完整内容（`cat DEPLOYMENT.md`）
  - [ ] `README.md` 部署章节内容（`grep -A10 "部署" README.md`）
  - [ ] 文档字数统计（`wc -l DEPLOYMENT.md`）

  **Commit**: YES
  - Message: `docs(deployment): add deployment documentation and guide`
  - Files: `DEPLOYMENT.md`, `README.md`
  - Pre-commit: 无需构建

- [x] 6. 验证和测试

  **What to do**:
  - 运行完整构建验证
  - 测试 Docker 构建和启动
  - 运行测试套件
  - 验证所有配置文件
  - 检查性能优化效果
  - 创建最终验证报告

  **Must NOT do**:
  - 不添加新功能
  - 不修改现有逻辑
  - 不部署到生产环境
  - 不进行性能基准测试

  **Recommended Agent Profile**:
  > **Category**: `quick`
    - Reason: 验证任务主要是执行命令和检查结果，快速可完成
  - **Skills**: 无需特定技能
    - 原因: 验证是标准的命令执行和结果检查

  **Parallelization**:
  - **Can Run In Parallel**: NO
  - **Parallel Group**: Wave 3 (Final Task)
  - **Blocks**: None
  - **Blocked By**: All previous tasks

  **References** (CRITICAL - Be Exhaustive):

  **Pattern References** (existing code to follow):
  - `package.json` - 构建和测试命令（用于验证）
  - `next.config.js` - 构建配置（用于验证优化）
  - `.env.example` - 环境变量模板（用于验证配置）

  **External References** (libraries and frameworks):
  - Next.js docs: `https://nextjs.org/docs/app/building-your-application` - 构建和部署验证参考
  - Docker docs: `https://docs.docker.com/engine/reference/builder/` - Docker 构建验证参考

  **WHY Each Reference Matters**:
  - `package.json`: 确保验证命令正确且可执行
  - `next.config.js`: 验证构建配置正确且优化生效
  - `.env.example`: 确保环境变量配置完整且格式正确

  **Acceptance Criteria**:

  > **CRITICAL: AGENT-EXECUTABLE VERIFICATION ONLY**

  ```bash
  # 验证所有配置文件存在
  test -f .env.example && test -f Dockerfile && test -f docker-compose.yml
  
  # 验证构建成功
  npm run build
  # Assert: Exit code 0, no errors
  
  # 验证 Docker 镜像构建
  docker build -t finance-news-aggregator .
  # Assert: Image builds successfully
  
  # 验证测试可以运行
  npm test
  # Assert: Tests pass (exit code 0)
  
  # 验证文档完整
  test -f DEPLOYMENT.md && grep -c 50 DEPLOYMENT.md
  # Assert: Documentation is comprehensive
  ```

  **Evidence to Capture**:
  - [ ] 所有验证命令的完整输出
  - [ ] 构建成功确认
  - [ ] Docker 构建成功确认
  - [ ] 测试通过确认
  - [ ] 文档字数和完整性确认

  **Commit**: YES (with previous)
  - Message: `test(verification): complete production readiness validation`
  - Files: 无新文件（验证脚本或报告）
  - Pre-commit: `npm run build && npm test`

---

## Commit Strategy

| After Task | Message | Files | Verification |
|------------|---------|-------|--------------|
| 1 | `feat(config): add environment variable configuration` | `.env.example`, `next.config.js` | `npm run build` |
| 2 | `feat(infra): add Docker containerization` | `Dockerfile`, `docker-compose.yml`, `.dockerignore` | `docker build` |
| 3 | `feat(test): add testing infrastructure` | `vitest.config.ts`, `tests/api.test.ts`, `package.json` | `npm test` |
| 4 | `perf(optimization): add Next.js performance optimizations` | `next.config.js` | `npm run build` |
| 5 | `docs(deployment): add deployment documentation and guide` | `DEPLOYMENT.md`, `README.md` | 无需构建 |
| 6 | `test(verification): complete production readiness validation` | 无新文件 | `npm run build && npm test && docker build` |

---

## Success Criteria

### Verification Commands
```bash
# 环境配置验证
test -f .env.example && cp .env.example .env.local && npm run build

# Docker 部署验证
docker build -t finance-news-aggregator . && docker compose up -d

# 测试验证
npm test

# 性能优化验证
npm run build && ls -lh .next/static/images/

# 文档验证
test -f DEPLOYMENT.md && grep -E "部署|环境|Docker" DEPLOYMENT.md
```

### Final Checklist
- [ ] `.env.example` 提供所有必需的环境变量
- [ ] Docker 配置可以成功构建和运行
- [ ] 测试框架可以运行并通过测试
- [ ] Next.js 构建包含性能优化配置
- [ ] 部署文档完整且可执行
- [ ] 所有验证命令成功执行
- [ ] 项目具备生产部署条件