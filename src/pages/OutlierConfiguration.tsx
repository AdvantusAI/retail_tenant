import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Filter, 
  Layout, 
  Edit3, 
  MoreVertical, 
  ArrowRight,
  Info
} from 'lucide-react';
import { toast } from 'sonner';
import { AgGridReact } from 'ag-grid-react';
import { ColDef, GridReadyEvent, ICellRendererParams, ICellEditorParams } from 'ag-grid-community';
import { commonAgGridConfig, agGridContainerStyles } from '../lib/ag-grid-config';
import { supabase } from '@/integrations/supabase/client';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { myTheme } from '@/styles/ag-grid-theme-m8.js';

interface OutlierParameter {
  id: string;
  version_name: string;
  market: string;
  brand: string;
  sku: string;
  banner: string;
  outlier_method: 'Seasonal IQR' | 'Fixed Sigma' | 'Rolling Sigma';
  outlier_correction_level: string;
  outlier_detection_threshold: number;
}

const OUTLIER_METHODS = [
  { value: 'Seasonal IQR', label: 'IQR Estacional' },
  { value: 'Fixed Sigma', label: 'Sigma Fijo' },
  { value: 'Rolling Sigma', label: 'Sigma Móvil' },
];

interface OutlierReviewData {
  month: string;
  actual: number;
  sellInCleansed: number;
  lowerThreshold: number;
  median: number;
  upperThreshold: number;
}

interface OutlierTableRow {
  id: string;
  version_name: string;
  brand: string;
  sku: string;
  banner: string;
  data_type: 'Real' | 'Sell In Limpio' | 'Ajuste Sell In Limpio' | 'Sell In Limpiado' | 'Umbral Inferior' | 'Umbral Superior';
  'May-2024': number | null;
  'Jun-2024': number | null;
  'Jul-2024': number | null;
  'Aug-2024': number | null;
  'Sep-2024': number | null;
  'Oct-2024': number | null;
  'Nov-2024': number | null;
  'Dec-2024': number | null;
  'Jan-2025': number | null;
  'Feb-2025': number | null;
  'Mar-2025': number | null;
  'Apr-2025': number | null;
  'May-2025': number | null;
  'Jun-2025': number | null;
  'Jul-2025': number | null;
  'Aug-2025': number | null;
  'Sep-2025': number | null;
  'Oct-2025': number | null;
  'Nov-2025': number | null;
  'Dec-2025': number | null;
}

const OutlierConfiguration: React.FC = () => {
  const [activeTab, setActiveTab] = useState('outlier-review');
  const [data, setData] = useState<OutlierParameter[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedBanners, setSelectedBanners] = useState<string[]>([]);
  const [selectedSKU, setSelectedSKU] = useState<string>('');
  const [selectedVersion, setSelectedVersion] = useState<string>('CurrentWorkingView');
  const [timeView, setTimeView] = useState<'M' | 'Q'>('M');
  const [cumulative, setCumulative] = useState(false);
  const [outlierChartData, setOutlierChartData] = useState<OutlierReviewData[]>([]);
  const [outlierTableData, setOutlierTableData] = useState<OutlierTableRow[]>([]);
  const gridRef = useRef<AgGridReact>(null);
  const reviewGridRef = useRef<AgGridReact>(null);

  useEffect(() => {
    fetchData();
    fetchOutlierReviewData();
  }, []);

  const fetchOutlierReviewData = () => {
    // Mock chart data based on the image
    const chartData: OutlierReviewData[] = [
      { month: 'May-2024', actual: 2270, sellInCleansed: 2270, lowerThreshold: 0, median: 2397, upperThreshold: 4794 },
      { month: 'Jun-2024', actual: 10070, sellInCleansed: 5351, lowerThreshold: 538, median: 2944, upperThreshold: 5351 },
      { month: 'Jul-2024', actual: 1200, sellInCleansed: 1200, lowerThreshold: 290, median: 2696, upperThreshold: 5103 },
      { month: 'Aug-2024', actual: 5950, sellInCleansed: 4776, lowerThreshold: 0, median: 2388, upperThreshold: 4776 },
      { month: 'Sep-2024', actual: 730, sellInCleansed: 730, lowerThreshold: 0, median: 2005, upperThreshold: 4011 },
      { month: 'Oct-2024', actual: 240, sellInCleansed: 240, lowerThreshold: 0, median: 1620, upperThreshold: 3241 },
      { month: 'Nov-2024', actual: 30, sellInCleansed: 30, lowerThreshold: 0, median: 1281, upperThreshold: 2563 },
      { month: 'Dec-2024', actual: 150, sellInCleansed: 150, lowerThreshold: 0, median: 1013, upperThreshold: 2026 },
      { month: 'Jan-2025', actual: 800, sellInCleansed: 800, lowerThreshold: 0, median: 801, upperThreshold: 1602 },
      { month: 'Feb-2025', actual: 1200, sellInCleansed: 1200, lowerThreshold: 0, median: 633, upperThreshold: 1266 },
      { month: 'Mar-2024', actual: 1800, sellInCleansed: 1800, lowerThreshold: 0, median: 500, upperThreshold: 1000 },
      { month: 'Apr-2025', actual: 2500, sellInCleansed: 2500, lowerThreshold: 0, median: 395, upperThreshold: 790 },
      { month: 'May-2025', actual: 3200, sellInCleansed: 3200, lowerThreshold: 0, median: 312, upperThreshold: 624 },
      { month: 'Jun-2025', actual: 4500, sellInCleansed: 4500, lowerThreshold: 0, median: 247, upperThreshold: 494 },
      { month: 'Jul-2025', actual: 110000, sellInCleansed: 90000, lowerThreshold: 0, median: 195, upperThreshold: 390 },
      { month: 'Aug-2025', actual: 8500, sellInCleansed: 8500, lowerThreshold: 0, median: 154, upperThreshold: 308 },
      { month: 'Sep-2025', actual: 6200, sellInCleansed: 6200, lowerThreshold: 0, median: 122, upperThreshold: 244 },
      { month: 'Oct-2025', actual: 4800, sellInCleansed: 4800, lowerThreshold: 0, median: 96, upperThreshold: 192 },
      { month: 'Nov-2025', actual: 3500, sellInCleansed: 3500, lowerThreshold: 0, median: 76, upperThreshold: 152 },
      { month: 'Dec-2025', actual: 2800, sellInCleansed: 2800, lowerThreshold: 0, median: 60, upperThreshold: 120 },
    ];
    setOutlierChartData(chartData);

    // Mock table data
    const tableData: OutlierTableRow[] = [
      {
        id: '1',
        version_name: 'CurrentWorkingView',
        brand: 'BRAND 9',
        sku: '522617-Roll-on 8 ml',
        banner: '8300000160',
        data_type: 'Real',
        'May-2024': 2270,
        'Jun-2024': 10070,
        'Jul-2024': 1200,
        'Aug-2024': 5950,
        'Sep-2024': 730,
        'Oct-2024': 240,
        'Nov-2024': 30,
        'Dec-2024': null,
        'Jan-2025': null,
        'Feb-2025': null,
        'Mar-2025': null,
        'Apr-2025': null,
        'May-2025': null,
        'Jun-2025': null,
        'Jul-2025': null,
        'Aug-2025': null,
        'Sep-2025': null,
        'Oct-2025': null,
        'Nov-2025': null,
        'Dec-2025': null,
      },
      {
        id: '2',
        version_name: 'CurrentWorkingView',
        brand: 'BRAND 9',
        sku: '522617-Roll-on 8 ml',
        banner: '8300000160',
        data_type: 'Sell In Limpio',
        'May-2024': 2270,
        'Jun-2024': 5351,
        'Jul-2024': 1200,
        'Aug-2024': 4776,
        'Sep-2024': 730,
        'Oct-2024': 240,
        'Nov-2024': 30,
        'Dec-2024': null,
        'Jan-2025': null,
        'Feb-2025': null,
        'Mar-2025': null,
        'Apr-2025': null,
        'May-2025': null,
        'Jun-2025': null,
        'Jul-2025': null,
        'Aug-2025': null,
        'Sep-2025': null,
        'Oct-2025': null,
        'Nov-2025': null,
        'Dec-2025': null,
      },
      {
        id: '3',
        version_name: 'CurrentWorkingView',
        brand: 'BRAND 9',
        sku: '522617-Roll-on 8 ml',
        banner: '8300000160',
        data_type: 'Ajuste Sell In Limpio',
        'May-2024': null,
        'Jun-2024': null,
        'Jul-2024': null,
        'Aug-2024': null,
        'Sep-2024': null,
        'Oct-2024': null,
        'Nov-2024': null,
        'Dec-2024': null,
        'Jan-2025': null,
        'Feb-2025': null,
        'Mar-2025': null,
        'Apr-2025': null,
        'May-2025': null,
        'Jun-2025': null,
        'Jul-2025': null,
        'Aug-2025': null,
        'Sep-2025': null,
        'Oct-2025': null,
        'Nov-2025': null,
        'Dec-2025': null,
      },
      {
        id: '4',
        version_name: 'CurrentWorkingView',
        brand: 'BRAND 9',
        sku: '522617-Roll-on 8 ml',
        banner: '8300000160',
        data_type: 'Sell In Limpio',
        'May-2024': 2270,
        'Jun-2024': 5351,
        'Jul-2024': 1200,
        'Aug-2024': 4776,
        'Sep-2024': 730,
        'Oct-2024': 240,
        'Nov-2024': 30,
        'Dec-2024': null,
        'Jan-2025': null,
        'Feb-2025': null,
        'Mar-2025': null,
        'Apr-2025': null,
        'May-2025': null,
        'Jun-2025': null,
        'Jul-2025': null,
        'Aug-2025': null,
        'Sep-2025': null,
        'Oct-2025': null,
        'Nov-2025': null,
        'Dec-2025': null,
      },
      {
        id: '5',
        version_name: 'CurrentWorkingView',
        brand: 'BRAND 9',
        sku: '522617-Roll-on 8 ml',
        banner: '8300000160',
        data_type: 'Umbral Inferior',
        'May-2024': 0,
        'Jun-2024': 538,
        'Jul-2024': 290,
        'Aug-2024': 0,
        'Sep-2024': 0,
        'Oct-2024': 0,
        'Nov-2024': 0,
        'Dec-2024': null,
        'Jan-2025': null,
        'Feb-2025': null,
        'Mar-2025': null,
        'Apr-2025': null,
        'May-2025': null,
        'Jun-2025': null,
        'Jul-2025': null,
        'Aug-2025': null,
        'Sep-2025': null,
        'Oct-2025': null,
        'Nov-2025': null,
        'Dec-2025': null,
      },
      {
        id: '6',
        version_name: 'CurrentWorkingView',
        brand: 'BRAND 9',
        sku: '522617-Roll-on 8 ml',
        banner: '8300000160',
        data_type: 'Umbral Superior',
        'May-2024': 4794,
        'Jun-2024': 5351,
        'Jul-2024': 5103,
        'Aug-2024': 4776,
        'Sep-2024': 4011,
        'Oct-2024': 3241,
        'Nov-2024': 2563,
        'Dec-2024': null,
        'Jan-2025': null,
        'Feb-2025': null,
        'Mar-2025': null,
        'Apr-2025': null,
        'May-2025': null,
        'Jun-2025': null,
        'Jul-2025': null,
        'Aug-2025': null,
        'Sep-2025': null,
        'Oct-2025': null,
        'Nov-2025': null,
        'Dec-2025': null,
      },
      {
        id: '7',
        version_name: '',
        brand: '',
        sku: '',
        banner: '8300000162',
        data_type: 'Real',
        'May-2024': 2650,
        'Jun-2024': 7800,
        'Jul-2024': 1600,
        'Aug-2024': 7330,
        'Sep-2024': null,
        'Oct-2024': null,
        'Nov-2024': null,
        'Dec-2024': null,
        'Jan-2025': null,
        'Feb-2025': null,
        'Mar-2025': null,
        'Apr-2025': null,
        'May-2025': null,
        'Jun-2025': null,
        'Jul-2025': null,
        'Aug-2025': null,
        'Sep-2025': null,
        'Oct-2025': null,
        'Nov-2025': null,
        'Dec-2025': null,
      },
    ];
    setOutlierTableData(tableData);
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      // Simulated data - replace with actual query
      const mockData: OutlierParameter[] = [
        {
          id: '1',
          version_name: 'CurrentWorkingView',
          market: 'Germany',
          brand: 'BRAND 9',
          sku: '522617-Roll-on 8 ml',
          banner: '8300000160',
          outlier_method: 'Seasonal IQR',
          outlier_correction_level: 'Limit',
          outlier_detection_threshold: 1.5,
        },
        {
          id: '2',
          version_name: 'CurrentWorkingView',
          market: 'Germany',
          brand: 'BRAND 9',
          sku: '522617-Roll-on 8 ml',
          banner: '8300000162',
          outlier_method: 'Seasonal IQR',
          outlier_correction_level: 'Limit',
          outlier_detection_threshold: 1.5,
        },
        {
          id: '3',
          version_name: 'CurrentWorkingView',
          market: 'Germany',
          brand: 'BRAND 9',
          sku: '522617-Roll-on 8 ml',
          banner: '8300000164',
          outlier_method: 'Seasonal IQR',
          outlier_correction_level: 'Limit',
          outlier_detection_threshold: 1.5,
        },
      ];
      setData(mockData);
    } catch (error: any) {
      console.error('Error fetching data:', error);
      toast.error('Error al cargar datos');
    } finally {
      setLoading(false);
    }
  };

  const handleOutlierMethodChange = async (rowId: string, newMethod: string) => {
    try {
      setData(prev => prev.map(row => 
        row.id === rowId 
          ? { ...row, outlier_method: newMethod as OutlierParameter['outlier_method'] }
          : row
      ));
      
      // Here you would save to database
      // await supabase.from('outlier_parameters').update({ outlier_method: newMethod }).eq('id', rowId);
      
      toast.success('Método de outlier actualizado');
    } catch (error: any) {
      console.error('Error actualizando método de outlier:', error);
      toast.error('Error al actualizar método');
    }
  };

  const OutlierMethodCellRenderer = (params: ICellRendererParams) => {
    const [isOpen, setIsOpen] = useState(false);
    const rowData = params.data as OutlierParameter;

    return (
      <div className="relative w-full h-full flex items-center">
        <Select
          value={rowData.outlier_method}
          onValueChange={(value) => {
            handleOutlierMethodChange(rowData.id, value);
            setIsOpen(false);
          }}
          open={isOpen}
          onOpenChange={setIsOpen}
        >
          <SelectTrigger className="h-8 w-full border-none bg-transparent hover:bg-gray-100">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {OUTLIER_METHODS.map((method) => (
              <SelectItem key={method.value} value={method.value}>
                {method.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    );
  };

  const ActionsCellRenderer = (params: ICellRendererParams) => {
    const rowData = params.data as OutlierParameter;
    const [menuOpen, setMenuOpen] = useState(false);

    return (
      <div className="flex items-center gap-2 h-full">
        <Checkbox 
          checked={false}
          onCheckedChange={(checked) => {
            // Handle checkbox
          }}
        />
        <div className="relative">
          <Button
            variant="ghost"
            size="sm"
            className="h-6 w-6 p-0"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <MoreVertical className="h-4 w-4" />
          </Button>
          {menuOpen && (
            <div className="absolute left-0 top-8 z-10 bg-white border rounded-md shadow-lg p-1 min-w-[120px]">
              <Button
                variant="ghost"
                size="sm"
                className="w-full justify-start"
                onClick={() => {
                  setMenuOpen(false);
                  // Handle action
                }}
              >
                Editar
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="w-full justify-start"
                onClick={() => {
                  setMenuOpen(false);
                  // Handle action
                }}
              >
                Eliminar
              </Button>
            </div>
          )}
        </div>
      </div>
    );
  };

  const MarketCellRenderer = (params: ICellRendererParams) => {
    const market = params.value as string;
    const flagEmoji: Record<string, string> = {
      'Germany': '🇩🇪',
      'Poland': '🇵🇱',
      'France': '🇫🇷',
      'Spain': '🇪🇸',
    };

    return (
      <div className="flex items-center gap-2">
        <span>{flagEmoji[market] || '🌍'}</span>
        <span>{market}</span>
      </div>
    );
  };

  const BrandCellRenderer = (params: ICellRendererParams) => {
    return (
      <div className="flex items-center gap-2">
        <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center text-white text-xs font-bold">
          {params.value?.charAt(0) || 'B'}
        </div>
        <span>{params.value}</span>
      </div>
    );
  };

  const columnDefs: ColDef[] = useMemo(() => [
    {
      headerName: 'Acciones',
      field: 'actions',
      width: 100,
      pinned: 'left',
      sortable: false,
      filter: false,
      cellRenderer: ActionsCellRenderer,
      cellStyle: { display: 'flex', alignItems: 'center', padding: '4px' },
    },
   
    {
      headerName: 'Mercado',
      field: 'market',
      width: 150,
      sortable: true,
      filter: true,
      cellRenderer: MarketCellRenderer,
    },
    {
      headerName: 'Marca',
      field: 'brand',
      width: 150,
      sortable: true,
      filter: true,
      cellRenderer: BrandCellRenderer,
    },
    {
      headerName: 'SKU',
      field: 'sku',
      width: 200,
      sortable: true,
      filter: true,
    },
    {
      headerName: 'Banner',
      field: 'banner',
      width: 150,
      sortable: true,
      filter: true,
    },
    {
      headerName: 'Método de Outlier',
      field: 'outlier_method',
      width: 200,
      sortable: true,
      filter: true,
      editable: false,
      cellRenderer: OutlierMethodCellRenderer,
      cellStyle: { padding: '0' },
    },
    {
      headerName: 'Nivel de Corrección de Outlier',
      field: 'outlier_correction_level',
      width: 220,
      sortable: true,
      filter: true,
    },
    {
      headerName: 'Umbral de Detección de Outlier',
      field: 'outlier_detection_threshold',
      width: 250,
      sortable: true,
      filter: 'agNumberColumnFilter',
      type: 'numericColumn',
    },
  ], []);

  const defaultColDef = useMemo(() => ({
    resizable: true,
    sortable: true,
    filter: true,
  }), []);

  const generateReviewColumnDefs = (): ColDef[] => {
    const months = [
      'May-2024', 'Jun-2024', 'Jul-2024', 'Aug-2024', 'Sep-2024', 'Oct-2024', 'Nov-2024', 'Dec-2024',
      'Jan-2025', 'Feb-2025', 'Mar-2025', 'Apr-2025', 'May-2025', 'Jun-2025', 'Jul-2025', 'Aug-2025',
      'Sep-2025', 'Oct-2025', 'Nov-2025', 'Dec-2025'
    ];

    const baseColumns: ColDef[] = [
      
      {
        headerName: 'Marca',
        field: 'brand',
        width: 150,
        sortable: true,
        filter: true,
        cellRenderer: BrandCellRenderer,
      },
      {
        headerName: 'SKU',
        field: 'sku',
        width: 200,
        sortable: true,
        filter: true,
      },
      {
        headerName: 'Banner',
        field: 'banner',
        width: 150,
        sortable: true,
        filter: true,
      },
      {
        headerName: 'Datos',
        field: 'data_type',
        width: 200,
        sortable: true,
        filter: true,
        cellStyle: (params) => {
          if (params.value === 'Ajuste Sell In Limpiado') {
            return { backgroundColor: '#fef3c7' };
          } else if (params.value === 'Sell In Limpiado') {
            return { backgroundColor: '#dbeafe' };
          }
          return {};
        },
      },
    ];

    const monthColumns: ColDef[] = months.map(month => ({
      headerName: month,
      field: month,
      width: 120,
      sortable: true,
      filter: 'agNumberColumnFilter',
      type: 'numericColumn',
      cellRenderer: (params: ICellRendererParams) => {
        if (params.value === null || params.value === undefined) return '';
        return params.value.toLocaleString();
      },
    }));

    return [...baseColumns, ...monthColumns];
  };

  const onGridReady = (params: GridReadyEvent) => {
    // Grid ready
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-muted-foreground">
                Configuración y revisión de parámetros de outliers
              </p>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <div className="flex items-center justify-between">
            <TabsList>
              <TabsTrigger value="outlier-review">Revisión de Outliers</TabsTrigger>
              <TabsTrigger value="outlier-parameters">Parámetros de Outliers</TabsTrigger>
            </TabsList>
            
            
          </div>

          {/* Info line */}
          {activeTab === 'outlier-parameters' && (
            <div className="text-sm text-gray-600 flex items-center gap-2">
              <Info className="h-4 w-4" />
              <span>Método de Outlier: IQR Estacional</span>
            </div>
          )}

          <TabsContent value="outlier-parameters" className="space-y-4">
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Info className="h-4 w-4 text-blue-500" />
                    <span>Mostrando {data.length} filas de datos.</span>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                    <p>Cargando datos...</p>
                  </div>
                ) : data.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-gray-600">No hay datos disponibles</p>
                  </div>
                ) : (
                  <div style={{ height: '800px', width: '100%' }}>
                    <AgGridReact
                      ref={gridRef}
                      theme={myTheme}
                      rowData={data}
                      columnDefs={columnDefs}
                      defaultColDef={defaultColDef}
                      onGridReady={onGridReady}
                      animateRows={true}
                      pagination={false}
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
          </TabsContent>

          <TabsContent value="outlier-review" className="space-y-4">
            {/* Chart Section */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <Button variant="outline" size="sm">
                      Gráfico de Outliers
                    </Button>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">Tiempo:</span>
                      <Button
                        variant={timeView === 'M' ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setTimeView('M')}
                      >
                        M
                      </Button>
                      <Button
                        variant={timeView === 'Q' ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setTimeView('Q')}
                      >
                        Q
                      </Button>
                    </div>
                    <div className="flex items-center gap-2">
                      <Checkbox
                        id="cumulative"
                        checked={cumulative}
                        onCheckedChange={(checked) => setCumulative(checked as boolean)}
                      />
                      <label htmlFor="cumulative" className="text-sm font-medium cursor-pointer">
                        Acumulado
                      </label>
                    </div>
                  </div>
                  <Button variant="outline" size="sm">
                    Resumen del Gráfico de Outliers
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="h-[400px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={outlierChartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis 
                        dataKey="month" 
                        angle={-45}
                        textAnchor="end"
                        height={80}
                        interval={2}
                      />
                      <YAxis 
                        label={{ value: 'Valor (miles)', angle: -90, position: 'insideLeft' }}
                        tickFormatter={(value) => `${(value / 1000).toFixed(1)}k`}
                      />
                      <Tooltip 
                        formatter={(value: number) => value.toLocaleString()}
                        labelFormatter={(label) => `Mes: ${label}`}
                      />
                      <Legend />
                      <Line 
                        type="monotone" 
                        dataKey="actual" 
                        name="Real"
                        stroke="#ef4444" 
                        strokeWidth={2}
                        dot={{ r: 4 }}
                        activeDot={{ r: 6 }}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="sellInCleansed" 
                        name="Sell In Limpiado"
                        stroke="#991b1b" 
                        strokeWidth={2}
                        dot={{ r: 4 }}
                        activeDot={{ r: 6 }}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="lowerThreshold" 
                        name="Umbral Inferior"
                        stroke="#fca5a5" 
                        strokeWidth={2}
                        strokeDasharray="5 5"
                        dot={false}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="median" 
                        name="Mediana"
                        stroke="#fca5a5" 
                        strokeWidth={2}
                        strokeDasharray="3 3"
                        dot={false}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="upperThreshold" 
                        name="Umbral Superior"
                        stroke="#fca5a5" 
                        strokeWidth={2}
                        strokeDasharray="5 5"
                        dot={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-4 text-sm text-gray-600">
                  Mostrando {outlierTableData.length} filas de datos.
                </div>
              </CardContent>
            </Card>

            {/* Table Section */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Info className="h-4 w-4 text-blue-500" />
                    <span>Mostrando {outlierTableData.length} filas de datos.</span>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                    <p>Cargando datos...</p>
                  </div>
                ) : outlierTableData.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-gray-600">No hay datos disponibles</p>
                  </div>
                ) : (
                  <div style={{ height: '800px', width: '100%' }}>
                    <AgGridReact
                      ref={reviewGridRef}
                      theme={myTheme}
                      rowData={outlierTableData}
                      columnDefs={generateReviewColumnDefs()}
                      defaultColDef={defaultColDef}
                      onGridReady={onGridReady}
                      animateRows={true}
                      pagination={false}
                      enableRangeSelection={true}
                      suppressRowClickSelection={true}
                      enableCellTextSelection={true}
                      ensureDomOrder={true}
                      getRowClass={(params) => {
                        const classes = [];
                        const row = params.data as OutlierTableRow;
                        if (row.data_type === 'Ajuste Sell In Limpio') {
                          classes.push('bg-yellow-50');
                        } else if (row.data_type === 'Sell In Limpiado') {
                          classes.push('bg-blue-50');
                        }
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
          </TabsContent>

          <TabsContent value="outlier-list-track" className="space-y-4">
            <Card>
              <CardContent className="p-6">
                <p className="text-muted-foreground">Contenido de Lista de Seguimiento de Outliers próximamente...</p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
    </div>
  );
};

export default OutlierConfiguration;

