# =============================================
# Stage 1: Build
# =============================================
FROM node:20-alpine AS builder

WORKDIR /app

# Install dependencies (including dev for tsc)
COPY package.json package-lock.json* ./
RUN npm ci

# Copy source + prisma schema
COPY . .

# Generate Prisma client
RUN npx prisma generate

# Compile TypeScript
RUN npm run build

# =============================================
# Stage 2: Runtime
# =============================================
FROM node:20-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production

# Copy production node_modules (re-install only prod deps for smaller image)
COPY package.json package-lock.json* ./
RUN npm ci --omit=dev

# Copy compiled output and prisma files
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma

# Run migrations then start server
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/server.js"]
