# syntax=docker/dockerfile:1
# Các target:
#   - dev     : `next dev` + HMR, dùng cho `docker compose --profile dev up --watch ui-dev`
#   - (mặc định, target cuối) : build production standalone, dùng cho service `ui`

# ---------- Stage 1: deps (chỉ chạy lại khi package.json / bun.lock đổi) ----------
FROM node:22-alpine AS deps
WORKDIR /app
RUN apk add --no-cache libc6-compat
COPY --from=oven/bun:1-alpine /usr/local/bin/bun /usr/local/bin/bun
COPY package.json bun.lock ./
RUN --mount=type=cache,target=/root/.bun/install/cache \
    bun install --frozen-lockfile

# ---------- Stage 2: dev ----------
FROM deps AS dev
# DOCKER_BUILD=1 để next.config.ts đặt turbopack.root = /app (thay vì /).
ENV NEXT_TELEMETRY_DISABLED=1 \
    DOCKER_BUILD=1
COPY . .
EXPOSE 3000
# Bind 0.0.0.0 để truy cập được từ ngoài container. Code thay đổi được compose watch
# đồng bộ vào /app và Next HMR tự reload, không cần build lại image.
CMD ["./node_modules/.bin/next", "dev", "-H", "0.0.0.0", "-p", "3000"]

# ---------- Stage 3: build production ----------
FROM deps AS build
COPY . .
# Biến NEXT_PUBLIC_* được "đóng" vào JS lúc build, nên phải có ở đây
ARG NEXT_PUBLIC_API_URL=https://tutor.haiphan.org/api
ARG NEXT_PUBLIC_THIRD_SERVICE_URL=http://localhost:4001
# Hostname ảnh cho next/image, cách nhau bằng dấu phẩy (xem next.config.ts). Để trống = bucket R2 của
# dự án (không dùng *.r2.dev, vì sẽ thành proxy ảnh cho bucket của bất kỳ ai).
ARG IMAGE_REMOTE_HOSTS=
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL \
    NEXT_PUBLIC_THIRD_SERVICE_URL=$NEXT_PUBLIC_THIRD_SERVICE_URL \
    IMAGE_REMOTE_HOSTS=${IMAGE_REMOTE_HOSTS:-res.cloudinary.com,pub-24a3d2446f7348708a2cae2d9902bc6f.r2.dev} \
    NEXT_TELEMETRY_DISABLED=1 \
    DOCKER_BUILD=1
# Cache .next/cache giữa các lần build: lần build sau chỉ compile phần đã đổi.
RUN --mount=type=cache,target=/app/.next/cache \
    npm run build

# ---------- Stage 4: runtime (production) ----------
FROM node:22-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0
COPY --from=build --chown=node:node /app/public ./public
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
# Version and git commit this image was built from (passed as build args by cd.yaml/compose).
# Shown via `docker inspect` labels and container env. Kept last so it doesn't bust earlier layers.
ARG APP_VERSION=unknown
ARG GIT_COMMIT=unknown
ENV APP_VERSION=${APP_VERSION} \
    GIT_COMMIT=${GIT_COMMIT}
LABEL org.opencontainers.image.version=${APP_VERSION} \
      org.opencontainers.image.revision=${GIT_COMMIT}
USER node
EXPOSE 3000
CMD ["node", "server.js"]
