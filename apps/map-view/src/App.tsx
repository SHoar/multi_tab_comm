import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MapView } from './components/MapView';
import type { GeometryData, GeometryType } from '@multi-tab-comm/message-bus';

// Sample data - in production, this would come from your FastAPI backend
const sampleFeatures: Array<{
  id: string;
  geometry: GeometryData;
  geometryType: GeometryType;
  properties?: Record<string, unknown>;
}> = [
  {
    id: '1',
    geometry: { lat: 51.505, lon: -0.09 },
    geometryType: 'point',
    properties: { name: 'London Point 1' },
  },
  {
    id: '2',
    geometry: { lat: 51.51, lon: -0.1 },
    geometryType: 'point',
    properties: { name: 'London Point 2' },
  },
  {
    id: '3',
    geometry: {
      type: 'Polygon',
      coordinates: [
        [
          [-0.1, 51.5],
          [-0.08, 51.5],
          [-0.08, 51.52],
          [-0.1, 51.52],
          [-0.1, 51.5],
        ],
      ],
    },
    geometryType: 'polygon',
    properties: { name: 'London Polygon 1' },
  },
];

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <div className="App">
        <MapView features={sampleFeatures} />
      </div>
    </QueryClientProvider>
  );
}

export default App;

