# Build stage
# Note: This Dockerfile should be built from the monorepo root
# Example: docker build -f apps/map-view/Dockerfile .
FROM node:20-alpine AS builder

WORKDIR /app

# Copy root package.json for workspace configuration
COPY package.json ./

# Copy message bus package
COPY packages/message-bus ./packages/message-bus

# Copy map-view package files
COPY apps/map-view/package*.json ./apps/map-view/
COPY apps/map-view/tsconfig*.json ./apps/map-view/

# Copy map-view source
COPY apps/map-view/src ./apps/map-view/src
COPY apps/map-view/index.html ./apps/map-view/
COPY apps/map-view/vite.config.ts ./apps/map-view/

# Install dependencies (workspace-aware)
RUN npm install

# Build message bus first
WORKDIR /app/packages/message-bus
RUN npm run build

# Build map view
WORKDIR /app/apps/map-view
ENV NODE_ENV=production
RUN npm run build

# Production stage
FROM nginx:alpine

# Copy built files to nginx
COPY --from=builder /app/apps/map-view/dist /usr/share/nginx/html

# Copy nginx configuration
COPY apps/map-view/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]

