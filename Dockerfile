FROM node:26-alpine AS builder
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-fund --no-audit
COPY tsconfig.json tsconfig.build.json eslint.config.mjs vitest.config.ts ./
COPY src ./src
COPY test ./test
RUN npm run check
RUN npm run build

FROM node:26-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --no-fund --no-audit && npm cache clean --force
COPY --from=builder /app/dist ./dist
COPY public ./public
USER node
EXPOSE 9000
# 127.0.0.1 et pas localhost : dans Alpine, localhost pointe d'abord sur ::1, et l'app n'écoute qu'en IPv4.
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD wget -q --spider "http://127.0.0.1:${PORT:-9000}/health" || exit 1
CMD ["node", "dist/index.js"]
