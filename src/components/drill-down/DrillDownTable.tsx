import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Search, ArrowUpDown } from 'lucide-react';

interface DrillDownTableProps {
  data: any[];
}

export function DrillDownTable({ data }: DrillDownTableProps) {
  const [search, setSearch] = useState('');
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  if (!data || data.length === 0) {
    return (
      <div className="text-center py-12 text-gray-400">
        No hay datos para mostrar
      </div>
    );
  }

  // Get columns from first row
  const allColumns = Object.keys(data[0]);

  // Filter out internal columns
  const columns = allColumns.filter(
    col => !['dimensions', 'formattedValue', 'timestamp'].includes(col) && typeof data[0][col] !== 'object'
  );

  // Filter data by search
  const filteredData = data.filter(row => {
    if (!search) return true;
    return columns.some(col => {
      const value = row[col];
      return String(value).toLowerCase().includes(search.toLowerCase());
    });
  });

  // Sort data
  let sortedData = [...filteredData];
  if (sortColumn) {
    sortedData.sort((a, b) => {
      const aVal = a[sortColumn];
      const bVal = b[sortColumn];

      if (aVal === bVal) return 0;

      const comparison = aVal > bVal ? 1 : -1;
      return sortDirection === 'asc' ? comparison : -comparison;
    });
  }

  const handleSort = (column: string) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(column);
      setSortDirection('asc');
    }
  };

  const renderCellValue = (value: any) => {
    if (value === null || value === undefined) return <span className="text-gray-300">-</span>;
    if (typeof value === 'number') return value.toLocaleString('es-MX');
    if (typeof value === 'boolean') return value ? '✓' : '✗';
    return String(value);
  };

  return (
    <div className="space-y-4">
      {/* Search and Stats */}
      <div className="flex items-center justify-between gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Buscar en los datos..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex gap-2 text-sm text-gray-500">
          <Badge variant="outline">
            {filteredData.length} de {data.length} registros
          </Badge>
        </div>
      </div>

      {/* Table */}
      <div className="border rounded-lg overflow-hidden">
        <div className="overflow-auto max-h-[500px]">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 sticky top-0 border-b">
              <tr>
                {columns.map(column => (
                  <th
                    key={column}
                    className="px-4 py-3 text-left font-semibold text-gray-700 cursor-pointer hover:bg-gray-100"
                    onClick={() => handleSort(column)}
                  >
                    <div className="flex items-center gap-2">
                      <span>{formatColumnName(column)}</span>
                      <ArrowUpDown className="h-3 w-3 text-gray-400" />
                      {sortColumn === column && (
                        <span className="text-xs text-blue-600">
                          {sortDirection === 'asc' ? '↑' : '↓'}
                        </span>
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sortedData.map((row, index) => (
                <tr
                  key={index}
                  className="border-b hover:bg-gray-50 transition-colors"
                >
                  {columns.map(column => (
                    <td key={column} className="px-4 py-2">
                      {renderCellValue(row[column])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {filteredData.length === 0 && search && (
        <div className="text-center py-8 text-gray-400">
          No se encontraron resultados para "{search}"
        </div>
      )}
    </div>
  );
}

// Helper to format column names
function formatColumnName(column: string): string {
  return column
    .replace(/_/g, ' ')
    .replace(/\b\w/g, c => c.toUpperCase());
}
