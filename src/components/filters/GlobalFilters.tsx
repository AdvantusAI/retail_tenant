import { DateRangePicker } from './DateRangePicker';
import { DimensionFilter } from './DimensionFilter';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { RotateCcw, Filter } from 'lucide-react';

export interface GlobalFiltersValue {
  dateRange?: { from: string; to: string } | null;
  productIds?: string[];
  locationIds?: string[];
  customerIds?: string[];
}

interface GlobalFiltersProps {
  value: GlobalFiltersValue;
  onChange: (filters: GlobalFiltersValue) => void;
  onApply?: () => void;
}

export function GlobalFilters({ value, onChange, onApply }: GlobalFiltersProps) {
  const hasFilters =
    value.dateRange ||
    (value.productIds && value.productIds.length > 0) ||
    (value.locationIds && value.locationIds.length > 0) ||
    (value.customerIds && value.customerIds.length > 0);

  const filterCount =
    (value.dateRange ? 1 : 0) +
    (value.productIds?.length || 0) +
    (value.locationIds?.length || 0) +
    (value.customerIds?.length || 0);

  const resetFilters = () => {
    onChange({
      dateRange: null,
      productIds: [],
      locationIds: [],
      customerIds: []
    });
    onApply?.();
  };

  return (
    <Card className="p-4">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Filter className="h-5 w-5 text-gray-600" />
          <h3 className="font-semibold">Filtros Globales</h3>
          {hasFilters && (
            <Badge variant="secondary">{filterCount} activos</Badge>
          )}
        </div>

        {hasFilters && (
          <Button
            variant="outline"
            size="sm"
            onClick={resetFilters}
            className="gap-2"
          >
            <RotateCcw className="h-4 w-4" />
            Limpiar
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Date Range */}
        <div>
          <label className="text-xs font-medium text-gray-600 mb-1 block">
            Rango de Fechas
          </label>
          <DateRangePicker
            value={value.dateRange || null}
            onChange={(range) => {
              onChange({ ...value, dateRange: range });
              onApply?.();
            }}
          />
        </div>

        {/* Products */}
        <div>
          <label className="text-xs font-medium text-gray-600 mb-1 block">
            Productos
          </label>
          <DimensionFilter
            dimension="product"
            value={value.productIds || []}
            onChange={(ids) => {
              onChange({ ...value, productIds: ids });
              onApply?.();
            }}
          />
        </div>

        {/* Locations */}
        <div>
          <label className="text-xs font-medium text-gray-600 mb-1 block">
            Ubicaciones
          </label>
          <DimensionFilter
            dimension="location"
            value={value.locationIds || []}
            onChange={(ids) => {
              onChange({ ...value, locationIds: ids });
              onApply?.();
            }}
          />
        </div>

        {/* Customers */}
        <div>
          <label className="text-xs font-medium text-gray-600 mb-1 block">
            Clientes
          </label>
          <DimensionFilter
            dimension="customer"
            value={value.customerIds || []}
            onChange={(ids) => {
              onChange({ ...value, customerIds: ids });
              onApply?.();
            }}
          />
        </div>
      </div>

      {hasFilters && (
        <div className="mt-3 pt-3 border-t">
          <div className="text-xs text-gray-500">
            Los filtros se aplican a todos los widgets del dashboard
          </div>
        </div>
      )}
    </Card>
  );
}
