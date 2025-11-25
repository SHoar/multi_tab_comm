# Build stage
# Note: This Dockerfile should be built from the monorepo root
# Example: docker build -f apps/table-view/Dockerfile .
FROM node:20-alpine AS builder

WORKDIR /app

# Copy root package.json for workspace configuration
COPY package.json ./

# Copy message bus package
COPY packages/message-bus ./packages/message-bus

# Copy table-view package files
COPY apps/table-view/package*.json ./apps/table-view/
COPY apps/table-view/tsconfig*.json ./apps/table-view/

# Copy table-view source
COPY apps/table-view/src ./apps/table-view/src
COPY apps/table-view/index.html ./apps/table-view/
COPY apps/table-view/vite.config.ts ./apps/table-view/

# Install dependencies (workspace-aware)
RUN npm install

# Build message bus first
WORKDIR /app/packages/message-bus
RUN npm run build

# Build table view
WORKDIR /app/apps/table-view
ENV NODE_ENV=production
RUN npm run build

# Production stage
FROM nginx:alpine

# Copy built files to nginx
COPY --from=builder /app/apps/table-view/dist /usr/share/nginx/html

# Copy nginx configuration
COPY apps/table-view/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]

