#!/bin/bash

# Deployment script for Kubernetes/Helm
set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"

NAMESPACE="${NAMESPACE:-multi-tab-comm}"
IMAGE_REGISTRY="${IMAGE_REGISTRY:-}"
MAP_VIEW_TAG="${MAP_VIEW_TAG:-latest}"
TABLE_VIEW_TAG="${TABLE_VIEW_TAG:-latest}"

cd "$ROOT_DIR"

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${BLUE}Deploying to Kubernetes...${NC}"
echo -e "Namespace: ${YELLOW}${NAMESPACE}${NC}"
echo -e "Image Registry: ${YELLOW}${IMAGE_REGISTRY:-local}${NC}"
echo ""

# Create namespace if it doesn't exist
kubectl create namespace "$NAMESPACE" --dry-run=client -o yaml | kubectl apply -f -

# Determine image repository
MAP_VIEW_REPO="${IMAGE_REGISTRY:+${IMAGE_REGISTRY}/}map-view"
TABLE_VIEW_REPO="${IMAGE_REGISTRY:+${IMAGE_REGISTRY}/}table-view"

# Deploy map-view
echo -e "${GREEN}Deploying map-view...${NC}"
helm upgrade --install map-view ./apps/map-view/helm \
  --namespace "$NAMESPACE" \
  --set image.repository="$MAP_VIEW_REPO" \
  --set image.tag="$MAP_VIEW_TAG" \
  --wait

# Deploy table-view
echo -e "${GREEN}Deploying table-view...${NC}"
helm upgrade --install table-view ./apps/table-view/helm \
  --namespace "$NAMESPACE" \
  --set image.repository="$TABLE_VIEW_REPO" \
  --set image.tag="$TABLE_VIEW_TAG" \
  --wait

echo ""
echo -e "${GREEN}Deployment complete!${NC}"
echo ""
echo "Status:"
kubectl get pods -n "$NAMESPACE"
echo ""
echo "Services:"
kubectl get svc -n "$NAMESPACE"

