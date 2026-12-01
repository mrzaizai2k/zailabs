# syntax=docker/dockerfile:1
# ---------- build: prerender every page to static HTML ----------
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
ARG VITE_SITE_URL=https://zailabs.studio
ENV VITE_SITE_URL=${VITE_SITE_URL}
# The SPA fallback is never used (every route is prerendered), so don't ship it.
RUN npm run build && rm -f build/client/__spa-fallback.html

# ---------- runtime: unprivileged nginx serving files only ----------
FROM nginxinc/nginx-unprivileged:1.30-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/build/client /usr/share/nginx/html
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:8080/healthz || exit 1
