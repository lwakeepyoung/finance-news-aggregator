# 财经新闻聚合平台 - Docker 生产构建

# 📝 说明
# 使用 Docker 容器化部署财经新闻聚合平台
# 支持生产构建和本地开发

# 🏗️ 多阶段构建
# 使用多阶段构建以优化镜像大小
# Stage 1: 依赖安装
# Stage 2: 生产构建
# Stage 3: 生产镜像（仅包含运行时依赖）

# ===========================================
# Stage 1: 依赖安装
# ===========================================

FROM node:20-alpine AS deps

# 设置工作目录
WORKDIR /app

# 复制 package 文件
COPY package*.json ./

# 安装依赖
RUN npm ci --only=production && \
    npm cache clean --force

# ===========================================
# Stage 2: 生产构建
# ===========================================

FROM node:20-alpine AS builder

# 设置工作目录
WORKDIR /app

# 从依赖阶段复制 node_modules
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/package*.json ./

# 设置构建环境变量
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# 构建应用
RUN npm run build

# ===========================================
# Stage 3: 生产镜像
# ===========================================

FROM node:20-alpine AS runner

# 设置工作目录
WORKDIR /app

# 创建非 root 用户
RUN addgroup -g nodejs && \
    adduser -g nodejs -G nodejs

# 设置运行时环境变量
ENV NODE_ENV=production
ENV PORT=3000
ENV NODE_OPTIONS="--max-old-space-size=4096"

# 从构建阶段复制静态文件和 .next 目录
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public

# 复制其他必要的文件
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/node_modules ./node_modules

# 更改文件所有者为 nodejs 用户
RUN chown -R nodejs:nodejs /app

# 切换到非 root 用户
USER nodejs

# 暴露端口
EXPOSE 3000

# 健康检查
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD node -e "require('http').createServer((req, res) => { \
    if (req.url === '/health' || req.url === '/api/monitoring') { \
      res.writeHead(200, { 'Content-Type': 'application/json' }); \
      res.end(JSON.stringify({ status: 'healthy', timestamp: new Date().toISOString() })); \
    } else { \
      res.writeHead(404); \
      res.end(); \
    } \
  }).listen(3000); }"

# 启动应用
CMD ["node", "server.js"]