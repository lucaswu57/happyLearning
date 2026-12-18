# Stage 1: Build static assets with Vite
FROM node:22-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY index.html vite.config.js server-ai.mjs ./
COPY public ./public
COPY src ./src
RUN npm run build

# Stage 2: Minimal production runtime (zero runtime npm dependencies)
FROM node:22-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=8080

COPY --from=builder /app/dist ./dist
COPY server.mjs server-ai.mjs package.json ./

USER node
EXPOSE 8080

CMD ["node", "server.mjs"]
