FROM node:20-alpine AS base
WORKDIR /app

# 1. 의존성 설치 스테이지
FROM base AS deps
COPY package.json package-lock.json* ./
RUN npm ci

# 2. 개발 서버 스테이지 (docker-compose.yml 기본 타겟)
FROM base AS dev
COPY --from=deps /app/node_modules ./node_modules
COPY . .
EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"
CMD ["npm", "run", "dev"]

# 3. 프로덕션 빌드 스테이지
FROM base AS builder
ARG NEXT_PUBLIC_API_URL=http://localhost:8000
ENV NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL}
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# 4. 프로덕션 경량 실행 스테이지 (standalone)
FROM base AS runner
ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

RUN addgroup --system --gid 1001 nodejs && adduser --system --uid 1001 nextjs

COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
RUN chmod -R a+rX ./public

USER nextjs
EXPOSE 3000
CMD ["node", "server.js"]
