import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { TableView, type TableRow } from './components/TableView';
// import type { GeometryData, GeometryType } from '@multi-tab-comm/message-bus';

// Sample data - in production, this would come from your FastAPI backend
const sampleData: TableRow[] = [
  {
    id: '1',
    name: 'London Point 1',
    description: 'A point in London',
    geometry: { lat: 51.505, lon: -0.09 },
    geometryType: 'point',
  },
  {
    id: '2',
    name: 'London Point 2',
    description: 'Another point in London',
    geometry: { lat: 51.51, lon: -0.1 },
    geometryType: 'point',
  },
  {
    id: '3',
    name: 'London Polygon 1',
    description: 'A polygon in London',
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
  },
];

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <div className="App">
        <TableView data={sampleData} />
      </div>
    </QueryClientProvider>
  );
}

export default App;

