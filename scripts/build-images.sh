#!/bin/bash

# Build script for Docker images
set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"

cd "$ROOT_DIR"

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}Building Docker images...${NC}"

# Build map-view
echo -e "${GREEN}Building map-view image...${NC}"
docker build -f apps/map-view/Dockerfile -t map-view:latest .

# Build table-view
echo -e "${GREEN}Building table-view image...${NC}"
docker build -f apps/table-view/Dockerfile -t table-view:latest .

echo -e "${GREEN}Build complete!${NC}"
echo ""
echo "Images built:"
docker images | grep -E "(map-view|table-view)" | head -2

