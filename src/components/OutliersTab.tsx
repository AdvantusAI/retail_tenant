import React, { useMemo, useState } from 'react';
import { useOutliersData } from '@/hooks/useOutliersData';
import { useForecastHistoryData } from '@/hooks/useForecastHistoryData';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Info, AlertCircle } from 'lucide-react';
import { ForecastChart } from '@/components/ForecastChart';
import { AgGridReact } from 'ag-grid-react';
import { ColDef, GridReadyEvent, ICellRendererParams, CellValueChangedEvent } from 'ag-grid-community';
import { myTheme } from '@/styles/ag-grid-theme-m8.js';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';


interface OutliersTabProps {
  selectedProductId?: string;
  selectedLocationId?: string;
}

export const OutliersTab: React.FC<OutliersTabProps> = ({
  selectedProductId,
    selectedLocationId
}) => {
  // Debug logging
  console.log('OutliersTab - selectedProductId:', selectedProductId);
  console.log('OutliersTab - selectedLocationId:', selectedLocationId);
  
  const { data: outliers, isLoading, error } = useOutliersData(
    selectedProductId,
    undefined, // selectedCustomerId - not used in this component
    selectedLocationId
  );
  
  const { data: forecastHistory, isLoading: isLoadingForecast, error: forecastError } = useForecastHistoryData(
    selectedProductId,
    selectedLocationId
  );

  // Helper function for severity color
  const getSeverityColor = (severity: string) => {
    switch (severity?.toLowerCase()) {
      case 'high':
      case 'alto':
        return 'destructive';
      case 'medium':
      case 'medio':
        return 'secondary';
      case 'low':
      case 'bajo':
        return 'outline';
      default:
        return 'outline';
    }
  };

  // AG Grid column definitions - MUST be before any early returns
  const columnDefs: ColDef[] = useMemo(() => [
    {
      headerName: 'Fecha',
      field: 'postdate',
      width: 150,
      sortable: true,
      filter: true,
      cellRenderer: (params: ICellRendererParams) => {
        if (!params.value) return '';
        const date = new Date(params.value);
        return date.toLocaleDateString('es-ES');
      },
    },
    {
      headerName: 'Severidad',
      field: 'severity',
      width: 130,
      sortable: true,
      filter: true,
      cellRenderer: (params: ICellRendererParams) => {
        const severity = params.value || '';
        return (
          <Badge variant={getSeverityColor(severity)}>
            {severity}
          </Badge>
        );
      },
    },
    {
      headerName: 'Valor Original',
      field: 'original_value',
      width: 150,
      sortable: true,
      filter: 'agNumberColumnFilter',
      type: 'numericColumn',
      cellRenderer: (params: ICellRendererParams) => {
        return params.value !== null && params.value !== undefined 
          ? params.value.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 }) 
          : '';
      },
    },
    {
      headerName: 'Valor Esperado',
      field: 'expected_value',
      width: 150,
      sortable: true,
      filter: 'agNumberColumnFilter',
      type: 'numericColumn',
      cellRenderer: (params: ICellRendererParams) => {
        return params.value !== null && params.value !== undefined 
          ? params.value.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 }) 
          : '';
      },
    },
    {
      headerName: 'Valor Ajustado',
      field: 'capped_value',
      width: 150,
      sortable: true,
      filter: 'agNumberColumnFilter',
      type: 'numericColumn',
      cellRenderer: (params: ICellRendererParams) => {
        return params.value !== null && params.value !== undefined 
          ? params.value.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 }) 
          : '';
      },
    },
    {
      headerName: 'Desviación',
      field: 'percentage_deviation',
      width: 130,
      sortable: true,
      filter: 'agNumberColumnFilter',
      type: 'numericColumn',
      cellRenderer: (params: ICellRendererParams) => {
        return params.value !== null && params.value !== undefined 
          ? `${params.value.toFixed(2)}%`
          : '';
      },
    },
    {
      headerName: 'Método',
      field: 'detection_method',
      width: 150,
      sortable: true,
      filter: true,
      cellRenderer: (params: ICellRendererParams) => {
        return (
          <Badge variant="outline">
            {params.value || ''}
          </Badge>
        );
      },
    },
    {
      headerName: 'Es Outlier',
      field: 'is_outlier',
      width: 120,
      sortable: true,
      filter: true,
      editable: true,
      cellEditor: 'agCheckboxCellEditor',
      cellRenderer: (params: ICellRendererParams) => {
        const checked = params.value === true;
        return (
          <div className="flex items-center justify-center h-full">
            <Checkbox 
              checked={checked} 
              disabled
            />
          </div>
        );
      },
    },
    {
      headerName: 'Explicación',
      field: 'explanation',
      width: 300,
      sortable: true,
      filter: true,
      editable: true,
      cellEditor: 'agTextCellEditor',
      cellEditorParams: {
        maxLength: 1000,
      },
      cellRenderer: (params: ICellRendererParams) => {
        return (
          <div className="truncate" title={params.value || ''}>
            {params.value || ''}
          </div>
        );
      },
    },
  ], []);

  const defaultColDef = useMemo(() => ({
    resizable: true,
    sortable: true,
    filter: true,
  }), []);

  const [gridApi, setGridApi] = useState<any>(null);
  const [selectedOutlierDate, setSelectedOutlierDate] = useState<string | null>(null);

  const onGridReady = (params: GridReadyEvent) => {
    setGridApi(params.api);
  };

  // Handle chart point click to highlight corresponding outlier row
  const handleChartPointClick = (date: string) => {
    setSelectedOutlierDate(date);
    
    if (!gridApi || !outliers) return;

    // Find the outlier row that matches the clicked date
    const matchingOutlier = outliers.find(outlier => {
      const outlierDate = new Date(outlier.postdate).toISOString().split('T')[0];
      return outlierDate === date;
    });

    if (matchingOutlier) {
      // Clear previous selection
      gridApi.deselectAll();
      
      // Find and select the row
      let selectedNode: any = null;
      gridApi.forEachNode((node: any) => {
        if (node.data && node.data.id === matchingOutlier.id) {
          node.setSelected(true);
          selectedNode = node;
        }
      });

      if (selectedNode) {
        // Scroll to the selected row
        gridApi.ensureNodeVisible(selectedNode, 'middle');
        // Refresh cells to apply row classes
        gridApi.refreshCells({ force: true });
      }
    }
  };

  // Handle cell value changes
  const onCellValueChanged = async (event: CellValueChangedEvent) => {
    const { data, colDef, newValue, oldValue } = event;
    
    if (!data || !data.id) {
      return;
    }

    try {
      const field = colDef.field;
      
      if (field === 'explanation' || field === 'is_outlier') {
        const updateData: any = {};
        
        if (field === 'explanation') {
          updateData.explanation = newValue || '';
        } else if (field === 'is_outlier') {
          updateData.is_outlier = newValue ?? null;
        }

        const { error } = await (supabase as any)
          .schema('m8_schema')
          .from('demand_outliers')
          .update(updateData)
          .eq('id', data.id);

        if (error) {
          throw error;
        }

        toast.success('Cambios guardados exitosamente');
      }
    } catch (error: any) {
      console.error('Error updating outlier:', error);
      toast.error('Error al guardar cambios');
      
      // Revert the change
      if (event.node && event.colDef.field) {
        event.node.setDataValue(event.colDef.field, oldValue);
      }
    }
  };

  // Prepare chart data from forecast history for ForecastChart component
  const chartData = useMemo(() => {
    if (!forecastHistory || forecastHistory.length === 0) {
      return [];
    }
    return forecastHistory.map((item) => ({
      postdate: item.postdate,
      forecast: null, // Hidden series
      actual: item.actual,
      sales_plan: item.sales_plan,
      demand_planner: item.demand_planner,
      forecast_ly: item.forecast_ly,
      upper_bound: item.upper_bound,
      lower_bound: item.lower_bound,
      fitted_history: item.fitted_history,
      commercial_input: item.commercial_input,
    }));
  }, [forecastHistory]);
  
  console.log('OutliersTab - outliers data:', outliers);
  console.log('OutliersTab - isLoading:', isLoading);
  console.log('OutliersTab - error:', error);
  console.log('OutliersTab - forecastHistory data:', forecastHistory);

  // Show message when required filters aren't selected
  if (!selectedProductId || !selectedLocationId) {
    return (
      <div className="p-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-center text-center py-8">
              <div className="space-y-2">
                <Info className="h-12 w-12 mx-auto text-muted-foreground" />
                <h3 className="text-lg font-medium">Selecciona Filtros</h3>
                <p className="text-sm text-muted-foreground">
                  Para ver el análisis de outliers, selecciona un producto y una ubicación.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="p-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-center py-8">
              <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
                <p className="text-sm text-muted-foreground">Cargando análisis de outliers...</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    console.error('OutliersTab error:', error);
    return (
      <div className="p-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-center text-center py-8">
              <div className="space-y-2">
                <AlertCircle className="h-6 w-6 mx-auto text-destructive" />
                <h3 className="text-lg font-medium">Error al cargar datos</h3>
                <p className="text-sm text-muted-foreground">
                  No se pudieron cargar los datos de outliers. Intenta de nuevo.
                </p>
                {error instanceof Error && (
                  <p className="text-xs text-muted-foreground mt-2">
                    {error.message}
                  </p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Forecast History Chart */}
      {selectedProductId && selectedLocationId && (
        <Card>
          <CardHeader>
            <CardTitle>Historial de Pronóstico</CardTitle>
            <p className="text-sm text-muted-foreground">
              Datos de pronóstico y demanda histórica ajustada
            </p>
          </CardHeader>
          <CardContent>
            {isLoadingForecast ? (
              <div className="flex items-center justify-center h-64">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
                  <p className="text-sm text-muted-foreground">Cargando datos del gráfico...</p>
                </div>
              </div>
            ) : forecastError ? (
              <div className="flex items-center justify-center h-64">
                <div className="text-center space-y-2">
                  <AlertCircle className="h-6 w-6 mx-auto text-destructive" />
                  <p className="text-sm text-muted-foreground">
                    Error al cargar los datos del gráfico
                  </p>
                </div>
              </div>
            ) : chartData.length === 0 ? (
              <div className="flex items-center justify-center h-64">
                <div className="text-center space-y-2">
                  <Info className="h-12 w-12 mx-auto text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">
                    No hay datos disponibles para el gráfico
                  </p>
                </div>
              </div>
            ) : (
              <ForecastChart 
                data={chartData} 
                hiddenSeries={['Forecast', 'Demand Planner', 'Plan Comercial', 'Tendencia']}
                onPointClick={handleChartPointClick}
              />
            )}
          </CardContent>
        </Card>
      )}

      {/* Outliers Table */}
      <Card>
        <CardHeader>
          <CardTitle>Análisis de Outliers de Demanda</CardTitle>
          <p className="text-sm text-muted-foreground">
            {outliers && outliers.length > 0 
              ? `Se encontraron ${outliers.length} outliers en los datos de demanda`
              : 'No se encontraron outliers en los datos de demanda'}
          </p>
        </CardHeader>
        <CardContent>
          {!outliers || outliers.length === 0 ? (
            <div className="flex items-center justify-center text-center py-8">
              <div className="space-y-2">
                <Info className="h-12 w-12 mx-auto text-[#ff5252]" />
                <h3 className="text-lg font-medium">No hay outliers disponibles</h3>
                <p className="text-sm text-muted-foreground">
                  No se encontraron outliers para el producto seleccionado
                  {selectedLocationId && ` en la ubicación ${selectedLocationId}`}
                </p>
              </div>
            </div>
          ) : (
            <div style={{ height: '800px', width: '100%' }}>
              <AgGridReact
                theme={myTheme}
                rowData={outliers}
                columnDefs={columnDefs}
                defaultColDef={defaultColDef}
                onGridReady={onGridReady}
                onCellValueChanged={onCellValueChanged}
                rowSelection="single"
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
                  // Highlight row if it matches the selected date from chart
                  if (selectedOutlierDate && params.data) {
                    const rowDate = new Date(params.data.postdate).toISOString().split('T')[0];
                    if (rowDate === selectedOutlierDate) {
                      classes.push('ag-row-selected');
                    }
                  }
                  return classes;
                }}
              />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default OutliersTab;