# 盛世普 · 站点服务（静态文件 + 互动统计 API）
# ------------------------------------------------------------------
# 单阶段镜像：Node 运行 api/server.mjs，同时提供 /app/site 静态文件。
# 计数文件持久化到 /data（部署时挂卷，否则重启即丢）。
# ------------------------------------------------------------------
FROM node:22-alpine

WORKDIR /app

# 只拷需要的部分：静态站与 API 源码（无第三方依赖，无需 npm install）
COPY api/server.mjs ./api/server.mjs
COPY site ./site

ENV NODE_ENV=production \
    PORT=3000 \
    SITE_DIR=/app/site \
    DATA_DIR=/data

# 计数目录需可写；容器内以非 root 运行
RUN mkdir -p /data && chown -R node:node /data
USER node

EXPOSE 3000

# 健康检查：API 存活即认为服务可用
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "api/server.mjs"]