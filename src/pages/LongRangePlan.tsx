import { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { CalendarRange, Settings, Maximize2, MoreVertical } from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from 'recharts';
import { AgGridReact } from 'ag-grid-react';
import { ColDef, ICellRendererParams } from 'ag-grid-community';
import { commonAgGridConfig, agGridContainerStyles } from '@/lib/ag-grid-config';
import { myTheme } from '@/styles/ag-grid-theme-m8.js';

/**
 * Long Range Plan Component
 * 
 * Component for long-range planning and forecasting over extended time horizons.
 * Features market share visualization and detailed data table.
 */
export default function LongRangePlan() {
  const [timePeriod, setTimePeriod] = useState<'M' | 'Q' | 'Y'>('Q');
  const [isCumulative, setIsCumulative] = useState(false);

  // Sample data for the chart (similar to image)
  const chartData = useMemo(() => {
    const baseData = [
      { period: 'Q1-20', PSR: 0.03, LTR: 0.08 },
      { period: 'Q2-20', PSR: 0.02, LTR: 0.07 },
      { period: 'Q3-20', PSR: 0.02, LTR: 0.06 },
      { period: 'Q4-20', PSR: 0.03, LTR: 0.08 },
      { period: 'Q1-21', PSR: 0.03, LTR: 0.08 },
      { period: 'Q2-21', PSR: 0.02, LTR: 0.05 },
      { period: 'Q3-21', PSR: 0.01, LTR: 0.05 },
      { period: 'Q4-21', PSR: 0.01, LTR: 0.07 },
    ];

    if (isCumulative) {
      let cumulativePSR = 0;
      let cumulativeLTR = 0;
      return baseData.map(item => {
        cumulativePSR += item.PSR;
        cumulativeLTR += item.LTR;
        return {
          ...item,
          PSR: cumulativePSR,
          LTR: cumulativeLTR
        };
      });
    }

    return baseData;
  }, [isCumulative]);

  // Sample data for the table
  const tableData = useMemo(() => [
    {
      id: 'ltr',
      marketCategory: 'LTR',
      geo: 'NA',
      data: 'Market Size',
      'Q1-20': 636414,
      'Q2-20': 636504,
      'Q3-20': 636513,
      'Q4-20': 636522,
      'Q1-21': 636531,
      'Q2-21': 636540,
      'Q3-21': 636549,
      'Q4-21': 636558,
    },
    {
      id: 'ltr-share',
      marketCategory: 'LTR',
      geo: 'NA',
      data: 'Participación en el mercado',
      'Q1-20': 5,
      'Q2-20': 5,
      'Q3-20': 4,
      'Q4-20': 5,
      'Q1-21': 6,
      'Q2-21': 6,
      'Q3-21': 4,
      'Q4-21': 6,
    },
    {
      id: 'ltr-fcst',
      marketCategory: 'LTR',
      geo: 'NA',
      data: 'Forecast de Marketing',
      'Q1-20': 35002,
      'Q2-20': 31825,
      'Q3-20': 25461,
      'Q4-20': 31626,
      'Q1-21': 38192,
      'Q2-21': 27318,
      'Q3-21': 24883,
      'Q4-21': 35923,
    },
    {
      id: 'psr',
      marketCategory: 'PSR',
      geo: 'NA',
      data: 'Tamaño del mercado',
      'Q1-20': 658803,
      'Q2-20': 636576,
      'Q3-20': 636585,
      'Q4-20': 636594,
      'Q1-21': 636603,
      'Q2-21': 636612,
      'Q3-21': 636621,
      'Q4-21': 636630,
    },
    {
      id: 'psr-share',
      marketCategory: 'PSR',
      geo: 'NA',
      data: 'Participación en el mercado',
      'Q1-20': 3,
      'Q2-20': 2,
      'Q3-20': 2,
      'Q4-20': 3,
      'Q1-21': 2,
      'Q2-21': 2,
      'Q3-21': 1,
      'Q4-21': 1,
    },
    {
      id: 'psr-fcst',
      marketCategory: 'PSR',
      geo: 'NA',
      data: 'Forecast de Marketing',
      'Q1-20': 19906,
      'Q2-20': 12689,
      'Q3-20': 15158,
      'Q4-20': 17584,
      'Q1-21': 15181,
      'Q2-21': 5940,
      'Q3-21': 6366,
      'Q4-21': 6366,
    },
  ], []);

  // AG Grid column definitions
  const columnDefs: ColDef[] = useMemo(() => [
    {
      headerName: 'Actions',
      field: 'actions',
      width: 80,
      pinned: 'left',
      cellRenderer: () => (
        <div className="flex items-center justify-center h-full">
          <MoreVertical className="h-4 w-4 text-gray-400" />
        </div>
      ),
      cellStyle: { display: 'flex', alignItems: 'center', justifyContent: 'center' }
    },
    {
      headerName: 'Geo',
      field: 'geo',
      width: 100,
      pinned: 'left',
    },
    {
      headerName: 'Data',
      field: 'data',
      width: 120,
      pinned: 'left',
    },
    // Year 2020 group
    {
      headerName: '2020',
      children: [
        { headerName: 'Q1-20', field: 'Q1-20', width: 100, type: 'numericColumn', valueFormatter: (params: any) => {
          if (params.value == null) return '';
          return params.data?.data === 'Participación en el mercado'
            ? `${params.value}%` 
            : params.value.toLocaleString();
        }},
        { headerName: 'Q2-20', field: 'Q2-20', width: 100, type: 'numericColumn', valueFormatter: (params: any) => {
          if (params.value == null) return '';
          return params.data?.data === 'Participación en el mercado' 
            ? `${params.value}%` 
            : params.value.toLocaleString();
        }},
        { headerName: 'Q3-20', field: 'Q3-20', width: 100, type: 'numericColumn', valueFormatter: (params: any) => {
          if (params.value == null) return '';
          return params.data?.data === 'Participación en el mercado' 
            ? `${params.value}%` 
            : params.value.toLocaleString();
        }},
        { headerName: 'Q4-20', field: 'Q4-20', width: 100, type: 'numericColumn', valueFormatter: (params: any) => {
          if (params.value == null) return '';
          return params.data?.data === 'Participación en el mercado' 
            ? `${params.value}%` 
            : params.value.toLocaleString();
        }},
      ]
    },
    // Year 2021 group
    {
      headerName: '2021',
      children: [
        { headerName: 'Q1-21', field: 'Q1-21', width: 100, type: 'numericColumn', valueFormatter: (params: any) => {
          if (params.value == null) return '';
          return params.data?.data === 'Participación en el mercado' 
            ? `${params.value}%` 
            : params.value.toLocaleString();
        }},
        { headerName: 'Q2-21', field: 'Q2-21', width: 100, type: 'numericColumn', valueFormatter: (params: any) => {
          if (params.value == null) return '';
          return params.data?.data === 'Participación en el mercado' 
            ? `${params.value}%` 
            : params.value.toLocaleString();
        }},
        { headerName: 'Q3-21', field: 'Q3-21', width: 100, type: 'numericColumn', valueFormatter: (params: any) => {
          if (params.value == null) return '';
          return params.data?.data === 'Participación en el mercado' 
            ? `${params.value}%` 
            : params.value.toLocaleString();
        }},
        { headerName: 'Q4-21', field: 'Q4-21', width: 100, type: 'numericColumn', valueFormatter: (params: any) => {
          if (params.value == null) return '';
          return params.data?.data === 'Participación en el mercado' 
            ? `${params.value}%` 
            : params.value.toLocaleString();
        }},
      ]
    },
  ], []);

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <CalendarRange className="h-8 w-8" />
            Long Range Plan
          </h1>
          <p className="text-gray-500 mt-1">
            Planificación estratégica de largo plazo y forecasting multi-año
          </p>
        </div>
      </div>

      {/* Market Share Chart */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Market Share Chart</CardTitle>
            </div>
            <div className="flex items-center gap-4">
              {/* Time Selector */}
              <div className="flex items-center gap-2">
                <Label className="text-sm text-gray-600">Time</Label>
                <div className="flex gap-1">
                  <Button
                    variant={timePeriod === 'M' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setTimePeriod('M')}
                    className="h-8 px-3"
                  >
                    M
                  </Button>
                  <Button
                    variant={timePeriod === 'Q' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setTimePeriod('Q')}
                    className="h-8 px-3"
                  >
                    Q
                  </Button>
                  <Button
                    variant={timePeriod === 'Y' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setTimePeriod('Y')}
                    className="h-8 px-3"
                  >
                    Y
                  </Button>
                </div>
              </div>

              {/* Cumulative Checkbox */}
              <div className="flex items-center gap-2">
                <Checkbox
                  id="cumulative"
                  checked={isCumulative}
                  onCheckedChange={(checked) => setIsCumulative(checked === true)}
                />
                <Label htmlFor="cumulative" className="text-sm cursor-pointer">
                  Cumulative
                </Label>
              </div>

              {/* Action Icons */}
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                  <Settings className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                  <Maximize2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div style={{ height: '400px', width: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="period" />
                <YAxis domain={[0, isCumulative ? 0.5 : 0.15]} />
                <Tooltip />
                <Legend />
                <Bar dataKey="PSR" stackId="a" fill="#8B4513" name="PSR" />
                <Bar dataKey="LTR" stackId="a" fill="#DDA0DD" name="LTR" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Status Message */}
      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm">
          Participación en el mercado
        </Button>
        <div className="flex items-center gap-2 text-green-600">
          <span className="text-lg">✓</span>
          <span className="text-sm">Data successfully saved.</span>
        </div>
      </div>

      {/* Data Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Participación en el mercado Data</CardTitle>
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm">
                Filters
              </Button>
              <Button variant="ghost" size="sm">
                Layout
              </Button>
              <Button variant="ghost" size="sm">
                Local Edit
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className={agGridContainerStyles} style={{ height: '500px' }}>
            <AgGridReact
              rowData={tableData}
              columnDefs={columnDefs}
              defaultColDef={{
                resizable: true,
                sortable: true,
                filter: true,
              }}
              {...commonAgGridConfig}
              theme={myTheme}
              getRowStyle={(params: any) => {
                if (params.data?.data === 'Participación en el mercado') {
                  return { backgroundColor: '#fff7ed' };
                }
                return null;
              }}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
