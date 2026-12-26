FROM node:24.24.0-slim AS build

ENV COREPACK_ENABLE_DOWNLOAD_PROMPT=0
WORKDIR /app
# 最新版を無条件に入れず、Renovate に待機期間つきで更新させる
# renovate: datasource=npm depName=corepack
ARG COREPACK_VERSION=0.37.0
RUN npm install -g corepack@${COREPACK_VERSION} && corepack enable
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
# pnpm のストアをキャッシュして、依存が変わらない再ビルドを速くする。
# --ignore-scripts は、git の無いコンテナで prepare (lefthook install) が失敗するのを避けるため
RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
    pnpm install --frozen-lockfile --ignore-scripts --store-dir=/pnpm/store
COPY . .
RUN pnpm run build

FROM nginx:1.31.11-alpine AS runtime

# LABEL は最終ステージに書かないとイメージに残らない。source は GHCR のパッケージとレポジトリの紐付けに使われる
LABEL org.opencontainers.image.title="ultra-coins-website" \
      org.opencontainers.image.description="Ultra-Coins Website" \
      org.opencontainers.image.source="https://github.com/ultra-coins/ultra-coins-website" \
      org.opencontainers.image.licenses="Apache-2.0"

COPY ./nginx/nginx.conf /etc/nginx/nginx.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
