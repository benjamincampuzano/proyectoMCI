FROM node:22.12-bookworm

# `pg_dump` y `psql` 18 para backup/restore (coincide con PostgreSQL 18 en Railway)
RUN apt-get update && apt-get install -y --no-install-recommends curl ca-certificates gnupg && \
    curl -fsSL https://www.postgresql.org/media/keys/ACCC4CF8.asc | gpg --dearmor -o /usr/share/keyrings/postgresql.gpg && \
    echo "deb [signed-by=/usr/share/keyrings/postgresql.gpg] http://apt.postgresql.org/pub/repos/apt bookworm-pgdg main" > /etc/apt/sources.list.d/postgresql.list && \
    apt-get update && apt-get install -y --no-install-recommends postgresql-client-18 && \
    rm -rf /var/lib/apt/lists/*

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
