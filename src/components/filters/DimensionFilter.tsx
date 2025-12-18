import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Checkbox } from '@/components/ui/checkbox';
import { Filter, X, Search } from 'lucide-react';

interface DimensionFilterProps {
  dimension: 'product' | 'location' | 'customer';
  value: string[];
  onChange: (value: string[]) => void;
  label?: string;
}

const dimensionConfig = {
  product: {
    table: 'products',
    idColumn: 'product_id',
    displayColumn: 'product_name',
    label: 'Productos'
  },
  location: {
    table: 'supply_network_nodes',
    idColumn: 'id',
    displayColumn: 'display_name',
    label: 'Ubicaciones'
  },
  customer: {
    table: 'customers',
    idColumn: 'customer_id',
    displayColumn: 'customer_name',
    label: 'Clientes'
  }
};

export function DimensionFilter({ dimension, value, onChange, label }: DimensionFilterProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const config = dimensionConfig[dimension];

  // Fetch dimension values
  const { data: items, isLoading } = useQuery({
    queryKey: ['dimension-values', dimension],
    queryFn: async () => {
      // Special case for locations - use custom query
      if (dimension === 'location') {
        const sql = `
          SELECT
            node.id,
            node.description,
            node.node_code,
            node.node_code || ' - ' || node.description as display_name
          FROM m8_schema.supply_network_nodes node
          JOIN m8_schema.supply_network_node_types type ON node.node_type_id = type.id
          WHERE type.type_code = 'Warehouse'
          ORDER BY node.node_code
          LIMIT 100
        `;

        const { data, error } = await (supabase as any).schema('m8_schema').rpc('execute_semantic_query' as any, {
          query_sql: sql
        });

        if (error) {
          console.error('Error loading locations:', error);
          return [];
        }

        // Parse RPC results
        return (data || []).map((row: any) => ({
          [config.idColumn]: row.result?.id || row.id,
          [config.displayColumn]: row.result?.display_name || row.display_name,
          node_code: row.result?.node_code || row.node_code,
          description: row.result?.description || row.description
        }));
      }

      // Default query for other dimensions
      const { data, error } = await supabase
        .schema('m8_schema' as any)
        .from(config.table as any)
        .select(`${config.idColumn}, ${config.displayColumn}`)
        .order(config.displayColumn)
        .limit(100);

      if (error) {
        console.error(`Error loading ${dimension}:`, error);
        return [];
      }

      return data || [];
    }
  });

  // Filter items by search
  const filteredItems = items?.filter((item: any) =>
    item[config.displayColumn]?.toLowerCase().includes(search.toLowerCase())
  ) || [];

  const toggleItem = (id: string) => {
    if (value.includes(id)) {
      onChange(value.filter(v => v !== id));
    } else {
      onChange([...value, id]);
    }
  };

  const selectAll = () => {
    onChange(filteredItems.map((item: any) => item[config.idColumn]));
  };

  const clearAll = () => {
    onChange([]);
  };

  return (
    <div className="flex gap-2 items-center">
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <Button variant="outline" className="justify-start">
            <Filter className="mr-2 h-4 w-4" />
            {label || config.label}
            {value.length > 0 && (
              <Badge variant="secondary" className="ml-2">
                {value.length}
              </Badge>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-80" align="start">
          <div className="space-y-3">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Buscar..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-8"
              />
            </div>

            {/* Actions */}
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={selectAll}
                className="flex-1 text-xs"
              >
                Seleccionar todos
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={clearAll}
                className="flex-1 text-xs"
              >
                Limpiar
              </Button>
            </div>

            {/* Items List */}
            <ScrollArea className="h-64">
              {isLoading ? (
                <div className="text-center py-8 text-sm text-gray-400">
                  Cargando...
                </div>
              ) : filteredItems.length === 0 ? (
                <div className="text-center py-8 text-sm text-gray-400">
                  No se encontraron resultados
                </div>
              ) : (
                <div className="space-y-1">
                  {filteredItems.map((item: any) => {
                    const id = item[config.idColumn];
                    const name = item[config.displayColumn];
                    const isChecked = value.includes(id);

                    return (
                      <div
                        key={id}
                        className="flex items-center space-x-2 p-2 hover:bg-gray-50 rounded cursor-pointer"
                        onClick={() => toggleItem(id)}
                      >
                        <Checkbox checked={isChecked} />
                        <label className="text-sm flex-1 cursor-pointer">
                          {name || id}
                        </label>
                      </div>
                    );
                  })}
                </div>
              )}
            </ScrollArea>

            {/* Selected count */}
            <div className="text-xs text-gray-500 border-t pt-2">
              {value.length} de {items?.length || 0} seleccionados
            </div>
          </div>
        </PopoverContent>
      </Popover>

      {value.length > 0 && (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onChange([])}
          className="h-8 px-2"
        >
          <X className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
}
