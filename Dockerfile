# 갤러리(살아 있는 컴포넌트 목록)를 정적 파일로 빌드해 nginx 로 서빙한다.
# 홈랩 ds.homelab.shinkeonkim.com(tailnet 전용)이 이 이미지를 쓴다 — oh-my-homelab helm-charts/ds-gallery
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npm run build:gallery

FROM nginxinc/nginx-unprivileged:1.27-alpine
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist-gallery /usr/share/nginx/html
EXPOSE 8080
