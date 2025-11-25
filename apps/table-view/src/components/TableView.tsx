import {
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  flexRender,
  type ColumnDef,
} from '@tanstack/react-table';
import { useTableSelection, geometriesMatch } from '../hooks/useTableSelection';
import type { GeometryData, GeometryType } from '@multi-tab-comm/message-bus';

export interface TableRow {
  id: string;
  name: string;
  description: string;
  geometry: GeometryData;
  geometryType: GeometryType;
  [key: string]: unknown;
}

interface TableViewProps {
  data?: TableRow[];
  columns?: ColumnDef<TableRow>[];
}

/**
 * TableView component using TanStack Table
 * Integrates with the message bus for cross-tab selection synchronization
 */
export function TableView({ data = [], columns: customColumns }: TableViewProps) {
  const {
    selectedGeometry,
    highlightedGeometry,
    selectRow,
    highlightRow,
    clearSelection,
    isSupported,
  } = useTableSelection();

  // Default columns if not provided
  const defaultColumns: ColumnDef<TableRow>[] = [
    {
      accessorKey: 'id',
      header: 'ID',
      cell: (info) => info.getValue(),
    },
    {
      accessorKey: 'name',
      header: 'Name',
      cell: (info) => info.getValue(),
    },
    {
      accessorKey: 'description',
      header: 'Description',
      cell: (info) => info.getValue(),
    },
    {
      accessorKey: 'geometryType',
      header: 'Type',
      cell: (info) => info.getValue(),
    },
  ];

  const columns = customColumns || defaultColumns;

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  // Check if a row matches the selected/highlighted geometry
  const isRowSelected = (row: TableRow) => {
    if (!selectedGeometry?.geometry) return false;
    const matches = geometriesMatch(selectedGeometry.geometry, row.geometry);
    if (matches) {
      console.log('[TableView] Row selected:', row.id, 'geometry:', row.geometry);
    }
    return matches;
  };

  const isRowHighlighted = (row: TableRow) => {
    if (!highlightedGeometry?.geometry) return false;
    const matches = geometriesMatch(highlightedGeometry.geometry, row.geometry);
    if (matches) {
      console.log('[TableView] Row highlighted:', row.id, 'geometry:', row.geometry);
    }
    return matches;
  };

  if (!isSupported) {
    return (
      <div style={{ padding: '20px', textAlign: 'center' }}>
        <p>BroadcastChannel API is not supported in this browser.</p>
        <p>Multi-tab synchronization will not work.</p>
      </div>
    );
  }

  return (
    <div style={{ width: '100%', height: '100vh', overflow: 'auto' }}>
      <div style={{ padding: '20px' }}>
        <h1>Table View</h1>
        {selectedGeometry && (
          <div
            style={{
              marginBottom: '10px',
              padding: '10px',
              background: '#e3f2fd',
              borderRadius: '4px',
            }}
          >
            <p>
              <strong>Selected:</strong> {selectedGeometry.geometryType}
            </p>
            <button onClick={clearSelection}>Clear Selection</button>
          </div>
        )}
        <table
          style={{
            width: '100%',
            borderCollapse: 'collapse',
            border: '1px solid #ddd',
          }}
        >
          <thead>
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    style={{
                      padding: '12px',
                      textAlign: 'left',
                      backgroundColor: '#f5f5f5',
                      borderBottom: '2px solid #ddd',
                      cursor: header.column.getCanSort() ? 'pointer' : 'default',
                    }}
                    onClick={header.column.getToggleSortingHandler()}
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(header.column.columnDef.header, header.getContext())}
                    {{
                      asc: ' ↑',
                      desc: ' ↓',
                    }[header.column.getIsSorted() as string] ?? null}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row) => {
              const isSelected = isRowSelected(row.original);
              const isHighlighted = isRowHighlighted(row.original);

              return (
                <tr
                  key={row.id}
                  onClick={() => {
                    selectRow(
                      row.original.geometry,
                      row.original.geometryType,
                      row.original.id,
                      row.original
                    );
                  }}
                  onMouseEnter={() => {
                    highlightRow(
                      row.original.geometry,
                      row.original.geometryType,
                      row.original.id,
                      row.original
                    );
                  }}
                  onMouseLeave={() => {
                    // Optionally clear highlight on mouse leave
                  }}
                  style={{
                    backgroundColor: isSelected
                      ? '#2196f3'
                      : isHighlighted
                        ? '#ffeb3b'
                        : 'white',
                    color: isSelected ? 'white' : 'black',
                    cursor: 'pointer',
                    borderBottom: '1px solid #ddd',
                  }}
                >
                  {row.getVisibleCells().map((cell) => (
                    <td
                      key={cell.id}
                      style={{
                        padding: '12px',
                      }}
                    >
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

