import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { 
  Warehouse, 
  Plus, 
  Edit, 
  Trash2, 
  Info,
  Search
} from 'lucide-react';
import { toast } from 'sonner';
import { AgGridReact } from 'ag-grid-react';
import { ColDef, GridReadyEvent, ICellRendererParams } from 'ag-grid-community';
import { commonAgGridConfig, agGridContainerStyles } from '../lib/ag-grid-config';
import { supabase } from '@/integrations/supabase/client';
import { myTheme } from '@/styles/ag-grid-theme-m8.js';

interface InventoryData {
  id: number;
  series_id: number;
  period_date: string;
  time_period: string;
  value: number;
  original_value: number | null;
  avg_value: number | null;
  min_value: number | null;
  max_value: number | null;
  std_value: number | null;
  reorder_point: number | null;
  ss_stock: number | null;
  is_adjusted: boolean | null;
  is_holiday: boolean | null;
  is_imputed: boolean | null;
  is_outlier: boolean | null;
  is_promotion: boolean | null;
  source: string | null;
  version: string | null;
  transaction_count: number | null;
  unique_customers: number | null;
  unique_products: number | null;
  created_at: string;
  updated_at: string;
}

interface InventoryForm {
  series_id: number;
  period_date: string;
  time_period: string;
  value: number;
  original_value?: number | null;
  avg_value?: number | null;
  min_value?: number | null;
  max_value?: number | null;
  std_value?: number | null;
  reorder_point?: number | null;
  ss_stock?: number | null;
  is_adjusted?: boolean | null;
  is_holiday?: boolean | null;
  is_imputed?: boolean | null;
  is_outlier?: boolean | null;
  is_promotion?: boolean | null;
  source?: string | null;
  version?: string | null;
  transaction_count?: number | null;
  unique_customers?: number | null;
  unique_products?: number | null;
}

const Inventarios: React.FC = () => {
  const [inventoryData, setInventoryData] = useState<InventoryData[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingInventory, setEditingInventory] = useState<InventoryData | null>(null);
  const [formData, setFormData] = useState<InventoryForm>({
    series_id: 0,
    period_date: '',
    time_period: '',
    value: 0,
  });

  useEffect(() => {
    fetchInventoryData();
  }, []);

  const fetchInventoryData = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .schema('m8_schema')
        .from('inventory_series_data')
        .select('*')
        .order('period_date', { ascending: false })
        .order('id', { ascending: false });

      if (error) throw error;

      setInventoryData(data || []);
    } catch (error) {
      console.error('Error fetching inventory data:', error);
      toast.error('Error al cargar datos de inventario');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (editingInventory) {
        // Update existing inventory record
        const { error } = await supabase
          .schema('m8_schema')
          .from('inventory_series_data')
          .update({
            ...formData,
            updated_at: new Date().toISOString(),
          })
          .eq('id', editingInventory.id);

        if (error) throw error;
        toast.success('Registro de inventario actualizado exitosamente');
      } else {
        // Create new inventory record
        const { error } = await supabase
          .schema('m8_schema')
          .from('inventory_series_data')
          .insert([formData]);

        if (error) throw error;
        toast.success('Registro de inventario creado exitosamente');
      }

      setIsDialogOpen(false);
      setEditingInventory(null);
      resetForm();
      fetchInventoryData();
    } catch (error: any) {
      console.error('Error saving inventory data:', error);
      toast.error(error.message || 'Error al guardar registro de inventario');
    }
  };

  const handleEdit = (inventory: InventoryData) => {
    setEditingInventory(inventory);
    setFormData({
      series_id: inventory.series_id,
      period_date: inventory.period_date,
      time_period: inventory.time_period,
      value: inventory.value,
      original_value: inventory.original_value ?? undefined,
      avg_value: inventory.avg_value ?? undefined,
      min_value: inventory.min_value ?? undefined,
      max_value: inventory.max_value ?? undefined,
      std_value: inventory.std_value ?? undefined,
      reorder_point: inventory.reorder_point ?? undefined,
      ss_stock: inventory.ss_stock ?? undefined,
      is_adjusted: inventory.is_adjusted ?? undefined,
      is_holiday: inventory.is_holiday ?? undefined,
      is_imputed: inventory.is_imputed ?? undefined,
      is_outlier: inventory.is_outlier ?? undefined,
      is_promotion: inventory.is_promotion ?? undefined,
      source: inventory.source ?? undefined,
      version: inventory.version ?? undefined,
      transaction_count: inventory.transaction_count ?? undefined,
      unique_customers: inventory.unique_customers ?? undefined,
      unique_products: inventory.unique_products ?? undefined,
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('¿Está seguro de que desea eliminar este registro de inventario?')) return;

    try {
      const { error } = await supabase
        .schema('m8_schema')
        .from('inventory_series_data')
        .delete()
        .eq('id', id);

      if (error) throw error;
      toast.success('Registro de inventario eliminado exitosamente');
      fetchInventoryData();
    } catch (error: any) {
      console.error('Error deleting inventory data:', error);
      toast.error(error.message || 'Error al eliminar registro de inventario');
    }
  };

  const resetForm = () => {
    setFormData({
      series_id: 0,
      period_date: '',
      time_period: '',
      value: 0,
    });
  };

  const handleNewInventory = () => {
    setEditingInventory(null);
    resetForm();
    setIsDialogOpen(true);
  };

  const onGridReady = (params: GridReadyEvent) => {
    // Grid listo
  };

  // Filter inventory data based on search term
  const filteredInventoryData = useMemo(() => {
    if (!searchTerm) return inventoryData;
    const term = searchTerm.toLowerCase();
    return inventoryData.filter(
      (item) =>
        item.id.toString().includes(term) ||
        item.series_id.toString().includes(term) ||
        item.period_date?.toLowerCase().includes(term) ||
        item.time_period?.toLowerCase().includes(term) ||
        item.source?.toLowerCase().includes(term) ||
        item.version?.toLowerCase().includes(term)
    );
  }, [inventoryData, searchTerm]);

  // Column definitions for ag-grid
  const columnDefs: ColDef[] = useMemo(() => [
    {
      headerName: 'Acciones',
      field: 'actions',
      width: 120,
      pinned: 'left',
      sortable: false,
      filter: false,
      cellRenderer: (params: ICellRendererParams) => {
        const inventory = params.data as InventoryData;
        return (
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0"
              onClick={(e) => {
                e.stopPropagation();
                handleEdit(inventory);
              }}
            >
              <Edit className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0 text-red-600 hover:text-red-700"
              onClick={(e) => {
                e.stopPropagation();
                handleDelete(inventory.id);
              }}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        );
      },
    },
    {
      headerName: 'ID',
      field: 'id',
      width: 100,
      sortable: true,
      filter: 'agNumberColumnFilter',
      type: 'numericColumn',
      cellStyle: { fontWeight: 500 },
    },
    {
      headerName: 'Series ID',
      field: 'series_id',
      width: 120,
      sortable: true,
      filter: 'agNumberColumnFilter',
      type: 'numericColumn',
    },
    {
      headerName: 'Fecha Período',
      field: 'period_date',
      width: 150,
      sortable: true,
      filter: true,
      cellRenderer: (params: ICellRendererParams) => {
        if (!params.value) return '';
        try {
          const date = new Date(params.value);
          return date.toLocaleDateString('es-ES');
        } catch {
          return params.value;
        }
      },
    },
    {
      headerName: 'Período',
      field: 'time_period',
      width: 120,
      sortable: true,
      filter: true,
    },
    {
      headerName: 'Valor',
      field: 'value',
      width: 120,
      sortable: true,
      filter: 'agNumberColumnFilter',
      type: 'numericColumn',
      cellRenderer: (params: ICellRendererParams) => {
        return params.value !== null && params.value !== undefined 
          ? params.value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) 
          : '';
      },
    },
    {
      headerName: 'Valor Original',
      field: 'original_value',
      width: 130,
      sortable: true,
      filter: 'agNumberColumnFilter',
      type: 'numericColumn',
      cellRenderer: (params: ICellRendererParams) => {
        return params.value !== null && params.value !== undefined 
          ? params.value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) 
          : '';
      },
    },
    {
      headerName: 'Punto de Reorden',
      field: 'reorder_point',
      width: 140,
      sortable: true,
      filter: 'agNumberColumnFilter',
      type: 'numericColumn',
      cellRenderer: (params: ICellRendererParams) => {
        return params.value !== null && params.value !== undefined 
          ? params.value.toLocaleString() 
          : '';
      },
    },
    {
      headerName: 'Stock SS',
      field: 'ss_stock',
      width: 120,
      sortable: true,
      filter: 'agNumberColumnFilter',
      type: 'numericColumn',
      cellRenderer: (params: ICellRendererParams) => {
        return params.value !== null && params.value !== undefined 
          ? params.value.toLocaleString() 
          : '';
      },
    },
    {
      headerName: 'Ajustado',
      field: 'is_adjusted',
      width: 100,
      sortable: true,
      filter: true,
      cellRenderer: (params: ICellRendererParams) => {
        return params.value ? 'Sí' : 'No';
      },
    },
    {
      headerName: 'Outlier',
      field: 'is_outlier',
      width: 100,
      sortable: true,
      filter: true,
      cellRenderer: (params: ICellRendererParams) => {
        return params.value ? 'Sí' : 'No';
      },
    },
    {
      headerName: 'Promoción',
      field: 'is_promotion',
      width: 100,
      sortable: true,
      filter: true,
      cellRenderer: (params: ICellRendererParams) => {
        return params.value ? 'Sí' : 'No';
      },
    },
    {
      headerName: 'Fuente',
      field: 'source',
      width: 120,
      sortable: true,
      filter: true,
    },
    {
      headerName: 'Versión',
      field: 'version',
      width: 120,
      sortable: true,
      filter: true,
    },
    {
      headerName: 'Creado',
      field: 'created_at',
      width: 150,
      sortable: true,
      filter: true,
      cellRenderer: (params: ICellRendererParams) => {
        if (!params.value) return '';
        try {
          const date = new Date(params.value);
          return date.toLocaleDateString('es-ES') + ' ' + date.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
        } catch {
          return params.value;
        }
      },
    },
  ], []);

  const defaultColDef = useMemo(() => ({
    resizable: true,
    sortable: true,
    filter: true,
  }), []);

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Inventarios</h1>
              <p className="text-muted-foreground">
                Gestión de datos de inventario
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Info className="h-4 w-4 text-blue-500" />
                <span>Mostrando {filteredInventoryData.length} registros.</span>
              </div>
              <div className="relative">
                <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Buscar inventarios..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8 w-64"
                />
              </div>
              <Button onClick={handleNewInventory} className="gap-2">
                <Plus className="h-4 w-4" />
                Nuevo Registro
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
              <p>Cargando datos...</p>
            </div>
          ) : filteredInventoryData.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-600">No hay registros de inventario disponibles</p>
            </div>
          ) : (
            <div style={{ height: '800px', width: '100%' }}>
              <AgGridReact
                theme={myTheme}
                rowData={filteredInventoryData}
                columnDefs={columnDefs}
                defaultColDef={defaultColDef}
                onGridReady={onGridReady}
                animateRows={true}
                pagination={true}
                paginationPageSize={100}
                paginationPageSizeSelector={[10, 20, 50, 100]}
                enableRangeSelection={true}
                suppressRowClickSelection={true}
                enableCellTextSelection={true}
                ensureDomOrder={true}
                getRowClass={(params) => {
                  const classes = [];
                  if (params.node.rowIndex % 2 === 0) {
                    classes.push('ag-row-even');
                  } else {
                    classes.push('ag-row-odd');
                  }
                  return classes;
                }}
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dialog for Create/Edit */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingInventory ? 'Editar Registro de Inventario' : 'Nuevo Registro de Inventario'}
            </DialogTitle>
            <DialogDescription>
              {editingInventory 
                ? 'Modifica la información del registro de inventario' 
                : 'Completa la información para crear un nuevo registro de inventario'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="series_id">Series ID *</Label>
                <Input
                  id="series_id"
                  type="number"
                  value={formData.series_id}
                  onChange={(e) => setFormData({ ...formData, series_id: parseInt(e.target.value) || 0 })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="period_date">Fecha Período *</Label>
                <Input
                  id="period_date"
                  type="date"
                  value={formData.period_date}
                  onChange={(e) => setFormData({ ...formData, period_date: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="time_period">Período *</Label>
                <Input
                  id="time_period"
                  value={formData.time_period}
                  onChange={(e) => setFormData({ ...formData, time_period: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="value">Valor *</Label>
                <Input
                  id="value"
                  type="number"
                  step="0.01"
                  value={formData.value}
                  onChange={(e) => setFormData({ ...formData, value: parseFloat(e.target.value) || 0 })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="original_value">Valor Original</Label>
                <Input
                  id="original_value"
                  type="number"
                  step="0.01"
                  value={formData.original_value || ''}
                  onChange={(e) => setFormData({ ...formData, original_value: e.target.value ? parseFloat(e.target.value) : null })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="reorder_point">Punto de Reorden</Label>
                <Input
                  id="reorder_point"
                  type="number"
                  value={formData.reorder_point || ''}
                  onChange={(e) => setFormData({ ...formData, reorder_point: e.target.value ? parseFloat(e.target.value) : null })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ss_stock">Stock SS</Label>
                <Input
                  id="ss_stock"
                  type="number"
                  value={formData.ss_stock || ''}
                  onChange={(e) => setFormData({ ...formData, ss_stock: e.target.value ? parseFloat(e.target.value) : null })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="source">Fuente</Label>
                <Input
                  id="source"
                  value={formData.source || ''}
                  onChange={(e) => setFormData({ ...formData, source: e.target.value || null })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="version">Versión</Label>
                <Input
                  id="version"
                  value={formData.version || ''}
                  onChange={(e) => setFormData({ ...formData, version: e.target.value || null })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="is_adjusted">Ajustado</Label>
                <Input
                  id="is_adjusted"
                  type="checkbox"
                  checked={formData.is_adjusted || false}
                  onChange={(e) => setFormData({ ...formData, is_adjusted: e.target.checked })}
                  className="w-4 h-4"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="is_outlier">Outlier</Label>
                <Input
                  id="is_outlier"
                  type="checkbox"
                  checked={formData.is_outlier || false}
                  onChange={(e) => setFormData({ ...formData, is_outlier: e.target.checked })}
                  className="w-4 h-4"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="is_promotion">Promoción</Label>
                <Input
                  id="is_promotion"
                  type="checkbox"
                  checked={formData.is_promotion || false}
                  onChange={(e) => setFormData({ ...formData, is_promotion: e.target.checked })}
                  className="w-4 h-4"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-4">
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit">
                {editingInventory ? 'Actualizar' : 'Crear'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Inventarios;


