import React, { useState, useEffect, useCallback } from 'react';
import { AgGridReact } from 'ag-grid-react';
import { ColDef, GridReadyEvent, ICellRendererParams, ValueFormatterParams } from 'ag-grid-community';
import { myTheme } from '../styles/ag-grid-theme-m8.js';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import {
  ShoppingCart,
  DollarSign,
  Package,
  Building2,
  Download,
  RefreshCw,
  Filter
} from 'lucide-react';
import { PlannedOrdersService, PlannedOrder } from '@/services/plannedOrdersService';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export const POAdministration: React.FC = () => {
  const [rowData, setRowData] = useState<PlannedOrder[]>([]);
  const [loading, setLoading] = useState(false);
  const [gridApi, setGridApi] = useState<any>(null);
  const [summary, setSummary] = useState({
    totalOrders: 0,
    totalValue: 0,
    uniqueProducts: 0,
    uniqueSuppliers: 0
  });

  // Column definitions
  const columnDefs: ColDef[] = [
    {
      field: 'product_id',
      headerName: 'SKU',
      pinned: 'left',
      width: 150,
      cellClass: 'font-medium',
      filter: 'agTextColumnFilter'
    },
    {
      field: 'product_name',
      headerName: 'Descripción',
      width: 250,
      filter: 'agTextColumnFilter'
    },
    {
      field: 'node_name',
      headerName: 'Destino',
      width: 120,
      filter: 'agTextColumnFilter'
    },
    {
      field: 'vendor_name',
      headerName: 'Proveedor',
      width: 200,
      filter: 'agTextColumnFilter',
      cellRenderer: (params: ICellRendererParams) => {
        const supplier = params.value || 'No asignado';
        return (
          <div className="flex items-center space-x-2">
            <span>{supplier}</span>
            {!params.value && (
              <Badge variant="outline" className="text-xs bg-yellow-50">
                Sin proveedor
              </Badge>
            )}
          </div>
        );
      }
    },
    {
      field: 'recommended_order_date',
      headerName: 'Fecha Pedido',
      width: 130,
      filter: 'agDateColumnFilter',
      valueFormatter: (params: ValueFormatterParams) => {
        if (!params.value) return '-';
        try {
          return format(new Date(params.value), 'dd/MM/yyyy', { locale: es });
        } catch {
          return params.value;
        }
      }
    },
    {
      field: 'required_delivery_date',
      headerName: 'Fecha Entrega',
      width: 130,
      filter: 'agDateColumnFilter',
      valueFormatter: (params: ValueFormatterParams) => {
        if (!params.value) return '-';
        try {
          return format(new Date(params.value), 'dd/MM/yyyy', { locale: es });
        } catch {
          return params.value;
        }
      }
    },
    {
      field: 'lead_time_days',
      headerName: 'Lead Time (días)',
      width: 130,
      filter: 'agNumberColumnFilter',
      valueFormatter: (params: ValueFormatterParams) =>
        params.value ? `${params.value} días` : '-'
    },
    {
      field: 'recommended_quantity',
      headerName: 'Cantidad',
      width: 120,
      filter: 'agNumberColumnFilter',
      valueFormatter: (params: ValueFormatterParams) =>
        params.value ? params.value.toLocaleString('es-MX') : '0',
      cellClass: 'font-medium text-right'
    },
    
    {
      field: 'unit_cost',
      headerName: 'Costo Unit.',
      width: 120,
      filter: 'agNumberColumnFilter',
      valueFormatter: (params: ValueFormatterParams) =>
        params.value ? `$${params.value.toLocaleString('es-MX', { minimumFractionDigits: 2 })}` : '-',
      cellClass: 'text-right'
    },
    {
      field: 'total_value',
      headerName: 'Valor Total',
      width: 140,
      filter: 'agNumberColumnFilter',
      valueFormatter: (params: ValueFormatterParams) =>
        params.value ? `$${params.value.toLocaleString('es-MX', { minimumFractionDigits: 2 })}` : '-',
      cellClass: (params: any) => {
        const value = params.value || 0;
        let className = 'font-semibold text-right ';
        if (value > 100000) className += 'text-purple-700';
        else if (value > 50000) className += 'text-blue-700';
        else if (value > 10000) className += 'text-green-700';
        return className;
      }
    },
    {
      field: 'status',
      headerName: 'Estado',
      width: 140,
      filter: 'agNumberColumnFilter',
      valueFormatter: (params: ValueFormatterParams) =>
        params.value !== null && params.value !== undefined ? params.value.toLocaleString('es-MX') : '-',
      cellClass: 'text-right'
    },
    {
      field: 'order_multiple',
      headerName: 'Múltiplo de pedido',
      width: 140,
      filter: 'agNumberColumnFilter',
      valueFormatter: (params: ValueFormatterParams) =>
        params.value !== null && params.value !== undefined ? params.value.toLocaleString('es-MX') : '-',
      cellClass: 'text-right'
    },
    {
      field: 'minimum_order_quantity',
      headerName: 'MOQ',
      width: 130,
      filter: 'agNumberColumnFilter',
      valueFormatter: (params: ValueFormatterParams) =>
        params.value !== null && params.value !== undefined ? params.value.toLocaleString('es-MX') : '-',
      cellClass: 'text-right'
    },
    {
      field: 'node_lead_time',
      headerName: 'Lead time',
      width: 160,
      filter: 'agNumberColumnFilter',
      valueFormatter: (params: ValueFormatterParams) =>
        params.value !== null && params.value !== undefined ? params.value.toLocaleString('es-MX') : '-',
      cellClass: 'text-right'
    },
    {
      field: 'status',
      headerName: 'Estado',
      width: 120,
      filter: 'agTextColumnFilter',
      cellRenderer: (params: ICellRendererParams) => {
        const status = params.value || 'pending';
        const colors: Record<string, string> = {
          pending: 'bg-yellow-100 text-yellow-800',
          active: 'bg-green-100 text-green-800',
          completed: 'bg-blue-100 text-blue-800',
          cancelled: 'bg-red-100 text-red-800'
        };
        const labels: Record<string, string> = {
          pending: 'Pendiente',
          active: 'Activo',
          completed: 'Completado',
          cancelled: 'Cancelado'
        };
        return (
          <Badge className={colors[status] || colors.pending}>
            {labels[status] || status}
          </Badge>
        );
      }
    },
    {
      field: 'urgency',
      headerName: 'Prioridad',
      width: 110,
      filter: 'agTextColumnFilter',
      cellRenderer: (params: ICellRendererParams) => {
        const priority = params.value || 'medium';
        const colors: Record<string, string> = {
          low: 'bg-green-100 text-green-800',
          medium: 'bg-yellow-100 text-yellow-800',
          high: 'bg-orange-100 text-orange-800',
          critical: 'bg-red-100 text-red-800'
        };
        const labels: Record<string, string> = {
          normal: 'normal',
          medium: 'Media',
          high: 'Alta',
          critical: 'Crítica'
        };
        return (
          <Badge className={colors[priority] || colors.medium}>
            {labels[priority] || priority}
          </Badge>
        );
      }
    },
    {
      field: 'reasoning',
      headerName: 'Notas',
      width: 200,
      filter: 'agTextColumnFilter'
    }
  ];

  // Load planned orders
  const loadPlannedOrders = useCallback(async () => {
    setLoading(true);
    try {
      const [orders, summaryData] = await Promise.all([
        PlannedOrdersService.getActivePlannedOrders(),
        PlannedOrdersService.getPlannedOrdersSummary()
      ]);

      setRowData(orders);
      setSummary(summaryData);
      toast.success('Órdenes planificadas cargadas exitosamente');
    } catch (error) {
      console.error('Error loading planned orders:', error);
      toast.error('Error al cargar órdenes planificadas');
    } finally {
      setLoading(false);
    }
  }, []);

  // Handle grid ready
  const onGridReady = (params: GridReadyEvent) => {
    setGridApi(params.api);
  };

  // Export to Excel
  const exportToExcel = () => {
    if (gridApi) {
      gridApi.exportDataAsExcel({
        fileName: `Planned_Orders_${format(new Date(), 'yyyyMMdd_HHmmss')}.xlsx`,
        sheetName: 'Planned Orders'
      });
      toast.success('Exportando a Excel...');
    }
  };

  useEffect(() => {
    loadPlannedOrders();
  }, [loadPlannedOrders]);

  return (
    <div className="space-y-4 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Administración de PO</h1>
          <p className="text-sm text-gray-500 mt-1">
            Gestión de órdenes de compra planificadas activas
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={loadPlannedOrders}
            disabled={loading}
          >
            <RefreshCw className={`h-4 w-4 mr-1 ${loading ? 'animate-spin' : ''}`} />
            Actualizar
          </Button>
          <Button variant="outline" size="sm" onClick={exportToExcel}>
            <Download className="h-4 w-4 mr-1" />
            Exportar
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="border-blue-200 bg-blue-50">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <ShoppingCart className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm font-medium text-blue-600">Total Órdenes</p>
                <p className="text-2xl font-bold text-blue-900">{summary.totalOrders}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-purple-200 bg-purple-50">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <DollarSign className="h-5 w-5 text-purple-600" />
              <div>
                <p className="text-sm font-medium text-purple-600">Valor Total</p>
                <p className="text-2xl font-bold text-purple-900">
                  ${summary.totalValue.toLocaleString('es-MX', { maximumFractionDigits: 0 })}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-green-200 bg-green-50">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Package className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm font-medium text-green-600">Productos Únicos</p>
                <p className="text-2xl font-bold text-green-900">{summary.uniqueProducts}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-orange-200 bg-orange-50">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Building2 className="h-5 w-5 text-orange-600" />
              <div>
                <p className="text-sm font-medium text-orange-600">Proveedores</p>
                <p className="text-2xl font-bold text-orange-900">{summary.uniqueSuppliers}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Data Grid */}
      <div style={{ height: 'calc(100vh - 400px)', width: '100%' }}>
        <AgGridReact
          theme={myTheme}
          rowData={rowData}
          columnDefs={columnDefs}
          defaultColDef={{
            resizable: true,
            sortable: true,
            filter: true
          }}
          onGridReady={onGridReady}
          rowSelection="multiple"
          animateRows={true}
          enableRangeSelection={true}
          statusBar={{
            statusPanels: [
              { statusPanel: 'agTotalRowCountComponent', align: 'left' },
              { statusPanel: 'agSelectedRowCountComponent' },
              { statusPanel: 'agAggregationComponent' }
            ]
          }}
          loading={loading}
          overlayLoadingTemplate={'<span class="ag-overlay-loading-center">Cargando órdenes planificadas...</span>'}
          overlayNoRowsTemplate={'<span class="ag-overlay-no-rows-center">No hay órdenes planificadas para mostrar</span>'}
        />
      </div>
    </div>
  );
};

export default POAdministration;
