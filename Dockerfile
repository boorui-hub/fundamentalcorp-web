# syntax=docker/dockerfile:1

# IC 企业站 · Cloud Run 运行时
# 构建阶段需要完整依赖（含 templates 编译、媒体变体生成、tsx 脚本），
# 运行阶段直接复用同一份 node_modules，避免剪枝后 next.config.mjs 里
# `import '@opennextjs/cloudflare'` 解析失败导致容器一启动就崩。

FROM node:22-bookworm-slim AS deps
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1 \
    PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1
COPY package.json package-lock.json ./
RUN npm ci


FROM node:22-bookworm-slim AS builder
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1 \
    NODE_ENV=production \
    PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1

# next build 会加载 payload.config.ts：生产环境缺少 PAYLOAD_SECRET 会直接抛错，
# 因此这里给构建期占位值。它们是假的，只存在于 builder 阶段，不会进入运行镜像，
# 真正的凭据由 Cloud Run 在运行时注入。
ARG PAYLOAD_SECRET=build-time-placeholder-not-a-real-secret-32chars
ARG DATABASE_URI=postgresql://build:build@127.0.0.1:5432/build
ENV PAYLOAD_SECRET=$PAYLOAD_SECRET \
    DATABASE_URI=$DATABASE_URI

COPY --from=deps /app/node_modules ./node_modules
COPY . .

# prebuild 会执行 templates:build 与 media:variants，产物写入 public/
RUN npm run build


FROM node:22-bookworm-slim AS runner
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=8080

# sharp 运行时依赖：libvips 已随 npm 包携带，这里补 libc 与证书
RUN apt-get update \
 && apt-get install -y --no-install-recommends ca-certificates libstdc++6 \
 && rm -rf /var/lib/apt/lists/*

COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/package-lock.json ./package-lock.json
COPY --from=builder /app/next.config.mjs ./next.config.mjs
COPY --from=builder /app/postcss.config.mjs ./postcss.config.mjs
COPY --from=builder /app/tsconfig.json ./tsconfig.json
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public

EXPOSE 8080

# 不用 package.json 的 start（它写死了 127.0.0.1），Cloud Run 必须监听 0.0.0.0
CMD ["npx", "next", "start", "-H", "0.0.0.0", "-p", "8080"]
