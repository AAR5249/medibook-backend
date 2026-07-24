# Multi-stage Dockerfile for MediBook services
FROM node:20-alpine3.18 AS base
ENV PNPM_HOME=/pnpm
ENV PATH=$PNPM_HOME:$PATH
WORKDIR /app

# Pin pnpm for the lockfile format and make registry downloads more tolerant of
# slow or unstable connections.
RUN npm config set fetch-retries 5 && \
    npm config set fetch-retry-mintimeout 20000 && \
    npm config set fetch-retry-maxtimeout 120000 && \
    npm install -g pnpm@9

# Build stage
FROM base AS builder
ARG SERVICE

# Copy only dependency manifests first so pnpm install can stay cached when
# service source files change.
COPY package.json pnpm-lock.yaml* pnpm-workspace.yaml ./
COPY packages/shared/package.json ./packages/shared/package.json
COPY services/api-gateway/package.json ./services/api-gateway/package.json
COPY services/appointment-service/package.json ./services/appointment-service/package.json
COPY services/auth-service/package.json ./services/auth-service/package.json
COPY services/notification-service/package.json ./services/notification-service/package.json

# Install dependencies
RUN pnpm install --frozen-lockfile

# Copy source after dependencies are installed.
COPY packages ./packages
COPY services ./services

RUN if [ -f services/${SERVICE}/prisma/schema.prisma ]; then pnpm --filter @medibook/${SERVICE} exec prisma generate; fi

# Build shared code and the selected service.
RUN pnpm --filter @medibook/shared --filter @medibook/${SERVICE} build

# Production stage
FROM base
ARG SERVICE
ENV SERVICE=${SERVICE}
# Install dumb-init for signal handling
RUN apk add --no-cache dumb-init openssl1.1-compat
# Copy the built workspace and prune development dependencies without a second
# registry install in the production image.
COPY --from=builder /app ./

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:' + (process.env.PORT || 8000) + '/health', (r) => {if (r.statusCode !== 200) throw new Error(r.statusCode)})"
# Use dumb-init to run the Node process
ENTRYPOINT ["dumb-init", "--"]
# Default command - uses SERVICE build arg to select which service runs
CMD ["sh", "-c", "node services/${SERVICE}/dist/index.js"]