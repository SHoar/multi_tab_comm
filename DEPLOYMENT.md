# Deployment Guide

This guide covers deploying the multi-tab communication system using Docker, Kubernetes, and Helm.

## Prerequisites

- Docker installed and running
- Kubernetes cluster (local with minikube/kind, or cloud provider)
- kubectl configured to access your cluster
- Helm 3.x installed

## Building Docker Images

### Build from Monorepo Root

Both Dockerfiles are designed to be built from the monorepo root:

```bash
# Build map-view image
docker build -f apps/map-view/Dockerfile -t map-view:latest .

# Build table-view image
docker build -f apps/table-view/Dockerfile -t table-view:latest .
```

### Tag for Registry (if using a container registry)

```bash
# Replace REGISTRY_URL with your registry (e.g., docker.io/yourusername, gcr.io/project-id, etc.)
REGISTRY_URL=your-registry-url

docker tag map-view:latest ${REGISTRY_URL}/map-view:latest
docker tag table-view:latest ${REGISTRY_URL}/table-view:latest

# Push to registry
docker push ${REGISTRY_URL}/map-view:latest
docker push ${REGISTRY_URL}/table-view:latest
```

### Local Testing with Docker

```bash
# Run map-view
docker run -d -p 3001:80 --name map-view map-view:latest

# Run table-view
docker run -d -p 3002:80 --name table-view table-view:latest
```

Access:
- Map View: http://localhost:3001
- Table View: http://localhost:3002

## Kubernetes Deployment

### 1. Load Images to Cluster (if using local cluster)

For local clusters (minikube/kind), load images directly:

```bash
# Minikube
minikube image load map-view:latest
minikube image load table-view:latest

# Kind
kind load docker-image map-view:latest
kind load docker-image table-view:latest
```

### 2. Update Helm Values

Edit the Helm values files to match your environment:

**apps/map-view/helm/values.yaml:**
```yaml
image:
  repository: map-view  # or ${REGISTRY_URL}/map-view if using registry
  tag: "latest"
  
ingress:
  enabled: true
  className: "nginx"  # or your ingress controller class
  hosts:
    - host: map-view.example.com
      paths:
        - path: /
          pathType: Prefix
```

**apps/table-view/helm/values.yaml:**
```yaml
image:
  repository: table-view  # or ${REGISTRY_URL}/table-view if using registry
  tag: "latest"
  
ingress:
  enabled: true
  className: "nginx"  # or your ingress controller class
  hosts:
    - host: table-view.example.com
      paths:
        - path: /
          pathType: Prefix
```

### 3. Deploy with Helm

```bash
# Create namespace (optional)
kubectl create namespace multi-tab-comm

# Deploy map-view
helm install map-view ./apps/map-view/helm \
  --namespace multi-tab-comm \
  --create-namespace \
  --set image.repository=map-view \
  --set image.tag=latest

# Deploy table-view
helm install table-view ./apps/table-view/helm \
  --namespace multi-tab-comm \
  --create-namespace \
  --set image.repository=table-view \
  --set image.tag=latest
```

### 4. Verify Deployment

```bash
# Check pods
kubectl get pods -n multi-tab-comm

# Check services
kubectl get svc -n multi-tab-comm

# Check ingress (if enabled)
kubectl get ingress -n multi-tab-comm

# View logs
kubectl logs -n multi-tab-comm -l app.kubernetes.io/name=map-view
kubectl logs -n multi-tab-comm -l app.kubernetes.io/name=table-view
```

## Production Deployment Considerations

### Same-Origin Requirement

**Important:** BroadcastChannel API only works between tabs/windows of the same origin. For production, both services should be served from the same domain using different paths.

### Recommended Architecture

Use an Ingress controller (nginx, Traefik, etc.) to serve both services from the same domain:

```
https://yourapp.com/map-view  -> map-view service
https://yourapp.com/table-view -> table-view service
```

### Example Ingress Configuration

Create a shared ingress or update individual ingresses:

```yaml
# shared-ingress.yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: multi-tab-comm-ingress
  annotations:
    cert-manager.io/cluster-issuer: letsencrypt-prod
spec:
  ingressClassName: nginx
  tls:
    - hosts:
        - yourapp.com
      secretName: yourapp-tls
  rules:
    - host: yourapp.com
      http:
        paths:
          - path: /map-view
            pathType: Prefix
            backend:
              service:
                name: map-view
                port:
                  number: 80
          - path: /table-view
            pathType: Prefix
            backend:
              service:
                name: table-view
                port:
                  number: 80
```

### Update Application Base Paths

If serving from subpaths, update Vite configs:

**apps/map-view/vite.config.ts:**
```typescript
export default defineConfig({
  base: '/map-view/',
  // ... rest of config
});
```

**apps/table-view/vite.config.ts:**
```typescript
export default defineConfig({
  base: '/table-view/',
  // ... rest of config
});
```

## Updating Deployments

```bash
# Update image
helm upgrade map-view ./apps/map-view/helm \
  --namespace multi-tab-comm \
  --set image.tag=v1.1.0

# Rollback if needed
helm rollback map-view -n multi-tab-comm
```

## Scaling

```bash
# Scale manually
kubectl scale deployment map-view -n multi-tab-comm --replicas=3

# Or enable autoscaling in values.yaml
autoscaling:
  enabled: true
  minReplicas: 2
  maxReplicas: 10
  targetCPUUtilizationPercentage: 70
```

## Monitoring

Consider adding:
- Prometheus metrics endpoints
- Health check endpoints (`/health`, `/ready`)
- Log aggregation (ELK, Loki, etc.)

## Troubleshooting

### Pods not starting
```bash
kubectl describe pod <pod-name> -n multi-tab-comm
kubectl logs <pod-name> -n multi-tab-comm
```

### Image pull errors
- Verify image exists: `docker images | grep map-view`
- Check image pull policy in values.yaml
- Ensure registry credentials are configured if using private registry

### Service not accessible
- Check service endpoints: `kubectl get endpoints -n multi-tab-comm`
- Verify ingress configuration
- Check ingress controller logs

### Cross-tab communication not working
- Verify both services are on the same origin (same domain)
- Check browser console for BroadcastChannel errors
- Ensure both tabs are from the same origin (protocol + domain + port)

## Cleanup

```bash
# Remove deployments
helm uninstall map-view -n multi-tab-comm
helm uninstall table-view -n multi-tab-comm

# Remove namespace
kubectl delete namespace multi-tab-comm
```

