import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Server, 
  Info,
  Filter,
  LayoutGrid,
  MoreVertical
} from 'lucide-react';
import { toast } from 'sonner';
import { AgGridReact } from 'ag-grid-react';
import { ColDef, GridReadyEvent, ICellRendererParams, ValueFormatterParams } from 'ag-grid-community';
import { commonAgGridConfig, agGridContainerStyles } from '../lib/ag-grid-config';
import { Checkbox } from '@/components/ui/checkbox';
import { myTheme } from '@/styles/ag-grid-theme-m8.js';

interface DataStatusRow {
  id: string;
  dataSegment: string;
  dataStreamType: string;
  dataStream: string;
  outputFilename: string;
  lastRefreshDate: string;
  timeHorizon: string;
  inputVolumeLC: number | null;
  inputVolume: number | null;
  duplicateVolume: number | null;
  outputVolume: number | null;
  o9Volume: number | null;
  errorVolume: number | null;
  match: boolean;
  matchIncludingErrorVolume: boolean;
}

const InterfaceStatusPage: React.FC = () => {
  const [dataRows, setDataRows] = useState<DataStatusRow[]>([]);
  const [loading, setLoading] = useState(true);
  

  useEffect(() => {
    fetchDataStatus();
  }, []);

  const fetchDataStatus = async () => {
    setLoading(true);
    try {
      // Datos mock que coinciden exactamente con la imagen
      const mockData: DataStatusRow[] = [
        // Filas de datos maestros (1-8)
        {
          id: '1',
          dataSegment: 'ALL',
          dataStreamType: 'Master',
          dataStream: 'Class',
          outputFilename: 'Dimension.DimClass',
          lastRefreshDate: '04-04-2020',
          timeHorizon: '',
          inputVolumeLC: null,
          inputVolume: null,
          duplicateVolume: null,
          outputVolume: null,
          o9Volume: null,
          errorVolume: null,
          match: false,
          matchIncludingErrorVolume: false,
        },
        {
          id: '2',
          dataSegment: 'ALL',
          dataStreamType: 'Master',
          dataStream: 'Item',
          outputFilename: 'Dimension.DimItem',
          lastRefreshDate: '04-04-2020',
          timeHorizon: '',
          inputVolumeLC: null,
          inputVolume: null,
          duplicateVolume: null,
          outputVolume: null,
          o9Volume: null,
          errorVolume: null,
          match: false,
          matchIncludingErrorVolume: false,
        },
        {
          id: '3',
          dataSegment: 'ALL',
          dataStreamType: 'Master',
          dataStream: 'Location',
          outputFilename: 'Dimension.DimLocation',
          lastRefreshDate: '04-04-2020',
          timeHorizon: '',
          inputVolumeLC: null,
          inputVolume: null,
          duplicateVolume: null,
          outputVolume: null,
          o9Volume: null,
          errorVolume: null,
          match: false,
          matchIncludingErrorVolume: false,
        },
        {
          id: '4',
          dataSegment: 'ALL',
          dataStreamType: 'Master',
          dataStream: 'Sales Domain',
          outputFilename: 'Dimension.DimSalesDomain',
          lastRefreshDate: '04-04-2020',
          timeHorizon: '',
          inputVolumeLC: null,
          inputVolume: null,
          duplicateVolume: null,
          outputVolume: null,
          o9Volume: null,
          errorVolume: null,
          match: false,
          matchIncludingErrorVolume: false,
        },
        {
          id: '5',
          dataSegment: 'ALL',
          dataStreamType: 'Master',
          dataStream: 'Stat Algorithm',
          outputFilename: 'Dimension.DimStatAlgorithm',
          lastRefreshDate: '04-04-2020',
          timeHorizon: '',
          inputVolumeLC: null,
          inputVolume: null,
          duplicateVolume: null,
          outputVolume: null,
          o9Volume: null,
          errorVolume: null,
          match: false,
          matchIncludingErrorVolume: false,
        },
        {
          id: '6',
          dataSegment: 'ALL',
          dataStreamType: 'Master',
          dataStream: 'Stat Model',
          outputFilename: 'Dimension.DimStatModel',
          lastRefreshDate: '04-04-2020',
          timeHorizon: '',
          inputVolumeLC: null,
          inputVolume: null,
          duplicateVolume: null,
          outputVolume: null,
          o9Volume: null,
          errorVolume: null,
          match: false,
          matchIncludingErrorVolume: false,
        },
        {
          id: '7',
          dataSegment: 'ALL',
          dataStreamType: 'Master',
          dataStream: 'Stat Parameter',
          outputFilename: 'Dimension.DimStatParameter',
          lastRefreshDate: '04-04-2020',
          timeHorizon: '',
          inputVolumeLC: null,
          inputVolume: null,
          duplicateVolume: null,
          outputVolume: null,
          o9Volume: null,
          errorVolume: null,
          match: false,
          matchIncludingErrorVolume: false,
        },
        {
          id: '8',
          dataSegment: 'ALL',
          dataStreamType: 'Master',
          dataStream: 'Time',
          outputFilename: 'Dimension.DimTime',
          lastRefreshDate: '04-04-2020',
          timeHorizon: '',
          inputVolumeLC: null,
          inputVolume: null,
          duplicateVolume: null,
          outputVolume: null,
          o9Volume: null,
          errorVolume: null,
          match: false,
          matchIncludingErrorVolume: false,
        },
        // Filas de datos transaccionales (9-14)
        {
          id: '9',
          dataSegment: 'NATIONAL R...',
          dataStreamType: 'Sell Out',
          dataStream: 'Ch INV',
          outputFilename: 'Fact.ChINVInput',
          lastRefreshDate: '04-04-2020',
          timeHorizon: 'M03-19 to M04-20',
          inputVolumeLC: null,
          inputVolume: 66960,
          duplicateVolume: null,
          outputVolume: 21014,
          o9Volume: 21014,
          errorVolume: null,
          match: true,
          matchIncludingErrorVolume: true,
        },
        {
          id: '10',
          dataSegment: '',
          dataStreamType: 'Sell Out',
          dataStream: 'Sell Out',
          outputFilename: 'Fact.SellOutInput',
          lastRefreshDate: '04-04-2020',
          timeHorizon: 'M01-18 to M04-20',
          inputVolumeLC: null,
          inputVolume: 66960,
          duplicateVolume: null,
          outputVolume: 66960,
          o9Volume: 66960,
          errorVolume: null,
          match: true,
          matchIncludingErrorVolume: true,
        },
        {
          id: '11',
          dataSegment: 'OEM',
          dataStreamType: 'Sales',
          dataStream: 'Actual',
          outputFilename: 'Fact.ActualInput',
          lastRefreshDate: '04-04-2020',
          timeHorizon: 'M01-17 to M04-20',
          inputVolumeLC: null,
          inputVolume: 312323,
          duplicateVolume: null,
          outputVolume: 312323,
          o9Volume: 312323,
          errorVolume: null,
          match: true,
          matchIncludingErrorVolume: true,
        },
        {
          id: '12',
          dataSegment: '',
          dataStreamType: 'Sales',
          dataStream: 'Billing',
          outputFilename: 'Fact.BillingInput',
          lastRefreshDate: '04-04-2020',
          timeHorizon: 'M01-17 to M04-20',
          inputVolumeLC: null,
          inputVolume: 312323,
          duplicateVolume: null,
          outputVolume: 312323,
          o9Volume: 312323,
          errorVolume: null,
          match: true,
          matchIncludingErrorVolume: true,
        },
        {
          id: '13',
          dataSegment: 'REPLACEME...',
          dataStreamType: 'Sales',
          dataStream: 'Actual',
          outputFilename: 'Fact.ActualInput',
          lastRefreshDate: '04-04-2020',
          timeHorizon: 'M01-17 to M04-20',
          inputVolumeLC: null,
          inputVolume: 144105,
          duplicateVolume: null,
          outputVolume: 144105,
          o9Volume: 144105,
          errorVolume: null,
          match: true,
          matchIncludingErrorVolume: true,
        },
        {
          id: '14',
          dataSegment: '',
          dataStreamType: 'Sales',
          dataStream: 'Billing',
          outputFilename: 'Fact.BillingInput',
          lastRefreshDate: '04-04-2020',
          timeHorizon: 'M01-17 to M04-20',
          inputVolumeLC: null,
          inputVolume: 144105,
          duplicateVolume: null,
          outputVolume: 144105,
          o9Volume: 144105,
          errorVolume: null,
          match: true,
          matchIncludingErrorVolume: true,
        },
      ];

      setDataRows(mockData);
    } catch (error) {
      console.error('Error fetching data status:', error);
      toast.error('Error al cargar el estatus de datos');
    } finally {
      setLoading(false);
    }
  };

  const onGridReady = (params: GridReadyEvent) => {
    // Grid listo
  };

  // Definiciones de columnas para ag-grid que coinciden con la imagen
  const columnDefs: ColDef[] = useMemo(() => [
    
    {
      headerName: 'Segmento de datos',
      field: 'dataSegment',
      width: 150,
      sortable: true,
      filter: true,
    },
    {
      headerName: 'Tipo de flujo de datos',
      field: 'dataStreamType',
      width: 160,
      sortable: true,
      filter: true,
    },
    {
      headerName: 'Flujo de datos',
      field: 'dataStream',
      width: 150,
      sortable: true,
      filter: true,
    },
    {
      headerName: 'Nombre de archivo de salida',
      field: 'outputFilename',
      width: 200,
      sortable: true,
      filter: true,
    },
    {
      headerName: 'Fecha de última actualización (UTC)',
      field: 'lastRefreshDate',
      width: 180,
      sortable: true,
      filter: true,
    },
    {
      headerName: 'Horizonte de tiempo',
      field: 'timeHorizon',
      width: 180,
      sortable: true,
      filter: true,
    },
    {
      headerName: 'Volumen de entrada LC',
      field: 'inputVolumeLC',
      width: 150,
      sortable: true,
      filter: 'agNumberColumnFilter',
      type: 'numericColumn',
      cellRenderer: (params: ICellRendererParams) => {
        return params.value !== null && params.value !== undefined ? params.value.toLocaleString() : '';
      },
    },
    {
      headerName: 'Volumen de entrada',
      field: 'inputVolume',
      width: 140,
      sortable: true,
      filter: 'agNumberColumnFilter',
      type: 'numericColumn',
      cellRenderer: (params: ICellRendererParams) => {
        return params.value !== null && params.value !== undefined ? params.value.toLocaleString() : '';
      },
    },
    {
      headerName: 'Volumen de duplicados',
      field: 'duplicateVolume',
      width: 160,
      sortable: true,
      filter: 'agNumberColumnFilter',
      type: 'numericColumn',
      cellRenderer: (params: ICellRendererParams) => {
        return params.value !== null && params.value !== undefined ? params.value.toLocaleString() : '';
      },
    },
    {
      headerName: 'Volumen de salida',
      field: 'outputVolume',
      width: 140,
      sortable: true,
      filter: 'agNumberColumnFilter',
      type: 'numericColumn',
      cellRenderer: (params: ICellRendererParams) => {
        return params.value !== null && params.value !== undefined ? params.value.toLocaleString() : '';
      },
    },
    {
      headerName: 'Volumen M8',
      field: 'o9Volume',
      width: 130,
      sortable: true,
      filter: 'agNumberColumnFilter',
      type: 'numericColumn',
      cellRenderer: (params: ICellRendererParams) => {
        return params.value !== null && params.value !== undefined ? params.value.toLocaleString() : '';
      },
    },
      {
        headerName: 'Volumen de error',
        field: 'errorVolume',
      width: 140,
      sortable: true,
      filter: 'agNumberColumnFilter',
      type: 'numericColumn',
      cellRenderer: (params: ICellRendererParams) => {
        return params.value !== null && params.value !== undefined ? params.value.toLocaleString() : '';
      },
    },
    {
      headerName: 'Coincidencia',
      field: 'match',
      width: 100,
      sortable: true,
      filter: true,
      cellRenderer: (params: ICellRendererParams) => {
        const checked = params.value === true;
        return (
          <div className="flex items-center justify-center h-full">
            <Checkbox checked={checked} disabled />
          </div>
        );
      },
    },
    {
      headerName: 'Coincidencia incluyendo volumen de error',
      field: 'matchIncludingErrorVolume',
      width: 220,
      sortable: true,
      filter: true,
      cellRenderer: (params: ICellRendererParams) => {
        const checked = params.value === true;
        return (
          <div className="flex items-center justify-center h-full">
            <Checkbox checked={checked} disabled />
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

  return (
    <div className="p-6 space-y-6">
      {/* Data Status Table */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Estatus de Interfaces</h1>
              <p className="text-muted-foreground">
                Monitoreo del estatus de interfaces de datos
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Info className="h-4 w-4 text-blue-500" />
                <span>Mostrando {dataRows.length} filas de datos.</span>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
              <p>Cargando datos...</p>
            </div>
          ) : dataRows.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-600">No hay datos disponibles</p>
            </div>
          ) : (
            <div style={{ height: '800px', width: '100%' }}>
              <AgGridReact
                theme={myTheme}
                rowData={dataRows}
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
    </div>
  );
};

export default InterfaceStatusPage;

