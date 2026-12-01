FROM node:22.12-alpine

# `pg_dump` y `psql` para backup/restore
RUN apk add --no-cache postgresql-client

# Fijar pnpm para que el build sea reproducible.
RUN npm install -g pnpm@12.6.0

# Los binarios de Puppeteer/Playwright no se usan en el contenedor.
ENV PUPPETEER_SKIP_DOWNLOAD=1 \
    PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1

WORKDIR /app

COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY client/package.json ./client/package.json
COPY server/package.json ./server/package.json
COPY server/prisma ./server/prisma
COPY server/prisma.config.cjs ./server/prisma.config.cjs
RUN pnpm install --frozen-lockfile && pnpm -C server exec prisma generate

COPY . .

EXPOSE 5000

CMD ["pnpm", "start"]
