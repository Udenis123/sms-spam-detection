# syntax=docker/dockerfile:1
#
# The published half of the stack: the built SPA on nginx, which also proxies
# /api/ to the API container. Build from web/:
#
#   docker build -t sms-spam-detection-web ./web

FROM node:22-alpine AS builder

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

# Vite inlines this at build time, so it is an image property, not a run-time one.
# The default keeps the browser on one origin: nginx proxies /api to the API container.
ARG VITE_API_BASE_URL=/api
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL
RUN npm run build


# Major-version pin: nginx ships no long-lived minor tags for alpine.
FROM nginx:1-alpine AS runtime

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=4s --start-period=5s --retries=3 \
    CMD wget --quiet --spider --tries=1 http://127.0.0.1/healthz || exit 1
