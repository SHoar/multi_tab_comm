# Multi-Tab Communication System

A lightweight message bus system using the Broadcast Channel API for browser-native multi-tab communication between map and table views with bidirectional selection synchronization.

## Architecture

This monorepo contains:

1. **Shared Message Bus Library** (`packages/message-bus/`) - A reusable TypeScript library for cross-tab communication
2. **Map View** (`apps/map-view/`) - React Leaflet map with selection synchronization
3. **Table View** (`apps/table-view/`) - TanStack Table with selection synchronization

## Features

- Browser-native multi-tab communication using Broadcast Channel API
- Bidirectional selection synchronization between map and table views
- Geometry-based matching (lat/lon for points, GeoJSON for polygons)
- React 19 with TypeScript
- Jotai for state management
- TanStack Query for data fetching
- Vite Module Federation support
- Kubernetes/Helm deployment ready

## Getting Started

### Prerequisites

- Node.js 20+
- npm or yarn

### Installation

```bash
# Install all dependencies from the root (recommended for npm workspaces)
npm install

# This will install dependencies for all workspaces including:
# - packages/message-bus
# - apps/map-view
# - apps/table-view
```

**Note:** For npm workspaces, you should install from the root directory. If you need to install individually, you can use `npm install` in each directory, but the root installation is recommended.

### Development

#### Option 1: Unified Dev Server (Recommended - Same Origin)

Run both apps from the same origin using the dev proxy server:

```bash
# From the root directory
npm run dev
```

This will:
- Start map-view on port 3001
- Start table-view on port 3002  
- Start a proxy server on port 3000 that serves both from the same origin

Access:
- Map View: http://localhost:3000/map-view
- Table View: http://localhost:3000/table-view

**Open both URLs in separate tabs to test cross-tab communication!** Since they're on the same origin (localhost:3000), BroadcastChannel will work.

#### Option 2: Individual Dev Servers (Different Origins)

Run each app separately (note: cross-tab communication won't work between different ports):

```bash
# Terminal 1: Map view
npm run dev:map-view
# Access at http://localhost:3001

# Terminal 2: Table view  
npm run dev:table-view
# Access at http://localhost:3002
```

**Note:** BroadcastChannel only works between tabs of the same origin. To test cross-tab communication, use Option 1.

#### Option 3: Test BroadcastChannel API

A test page is included to verify BroadcastChannel works:

```bash
# Open test-broadcast-channel.html in multiple browser tabs
# This will verify that BroadcastChannel is working in your browser
```

### Production Deployment

In production, both microservices should be served from the same origin via a reverse proxy (e.g., `/map-view` and `/table-view` paths on the same domain). This allows BroadcastChannel to work natively between the different views.

## Message Bus Protocol

The message bus uses the following protocol:

```typescript
{
  type: 'SELECTION_CHANGED' | 'HIGHLIGHT_CHANGED',
  payload: {
    geometry: GeoJSON | { lat: number, lon: number },
    geometryType: 'point' | 'polygon' | 'linestring',
    source: 'map' | 'table',
    timestamp: number,
    metadata?: Record<string, unknown>
  }
}
```

## Selection Synchronization

- **Table → Map**: Selecting a row in the table highlights the corresponding geometry on the map
- **Map → Table**: Clicking a feature on the map highlights the corresponding row in the table
- Geometry matching uses tolerance-based comparison for points and coordinate matching for polygons

## Deployment

See [DEPLOYMENT.md](DEPLOYMENT.md) for detailed deployment instructions.

### Quick Start with Docker Compose

```bash
# Build and run both services
docker-compose up --build

# Access:
# - Map View: http://localhost:3001
# - Table View: http://localhost:3002
```

### Quick Start with Kubernetes/Helm

```bash
# Build images (from monorepo root)
./scripts/build-images.sh

# Deploy to Kubernetes
./scripts/deploy.sh

# Or deploy manually
helm install map-view ./apps/map-view/helm --namespace multi-tab-comm --create-namespace
helm install table-view ./apps/table-view/helm --namespace multi-tab-comm
```

For production deployment considerations (same-origin requirement, ingress configuration, etc.), see [DEPLOYMENT.md](DEPLOYMENT.md).

## Project Structure

```
multi_tab_comm/
├── packages/
│   └── message-bus/          # Shared message bus library
├── apps/
│   ├── map-view/              # Map view application
│   └── table-view/            # Table view application
└── services/                   # Backend services (to be implemented)
    ├── map-service/
    └── table-service/
```

## Browser Support

The Broadcast Channel API is supported in:
- Chrome 54+
- Edge 79+
- Firefox 38+
- Safari 15.4+
- Opera 41+

## License

MIT

