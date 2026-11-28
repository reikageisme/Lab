# Stage 1: build the static site from content/*.md
FROM node:24-alpine AS build
WORKDIR /src
COPY package.json build.js ./
COPY content ./content
COPY public ./public
RUN node build.js

# Stage 2: serve with unprivileged nginx (runs as non-root, listens on 8080)
FROM nginxinc/nginx-unprivileged:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /src/dist /usr/share/nginx/html
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 CMD wget -q -O /dev/null http://127.0.0.1:8080/healthz || exit 1
