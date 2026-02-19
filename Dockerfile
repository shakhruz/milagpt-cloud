FROM node:22-alpine AS builder
WORKDIR /build
COPY package*.json ./
RUN npm ci
COPY tsconfig.json tsdown.config.ts* ./
COPY src ./src
RUN npm run build

FROM node:22-alpine
RUN adduser -D picoclaw
WORKDIR /app

COPY --from=builder /build/dist ./dist
COPY --from=builder /build/package.json ./
COPY --from=builder /build/node_modules ./node_modules
COPY workspace ./workspace

RUN mkdir -p /app/data && chown picoclaw:picoclaw /app/data

USER picoclaw

EXPOSE 3000

ENV NODE_ENV=production

CMD ["node", "dist/index.js"]
