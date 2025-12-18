import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useMetric } from '@/semantic-layer/hooks';
import { WidgetConfig } from '@/semantic-layer/types';
import { DrillDownModal, DrillDownData } from '@/components/drill-down';
import { LineChart, Line, BarChart, Bar, AreaChart, Area, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Activity, MousePointer2 } from 'lucide-react';

interface LiveWidgetProps {
  widget: WidgetConfig;
  realtime?: boolean;
  globalFilters?: Record<string, any>;
}

export function LiveWidget({ widget, realtime = false, globalFilters }: LiveWidgetProps) {
  const [drillDownData, setDrillDownData] = useState<DrillDownData | null>(null);
  const [showDrillDown, setShowDrillDown] = useState(false);

  // Merge widget filters with global filters
  const mergedFilters = {
    ...widget.filters,
    ...(globalFilters?.dateRange && {
      date_from: globalFilters.dateRange.from,
      date_to: globalFilters.dateRange.to
    }),
    ...(globalFilters?.productIds?.length > 0 && {
      product_ids: globalFilters.productIds
    }),
    ...(globalFilters?.locationIds?.length > 0 && {
      location_ids: globalFilters.locationIds
    }),
    ...(globalFilters?.customerIds?.length > 0 && {
      customer_ids: globalFilters.customerIds
    })
  };

  const { data, isLoading, metadata } = useMetric(
    widget.metricId,
    mergedFilters,
    { realtime }
  );

  // Handle drill-down click
  const handleDrillDown = (dataPoint: any) => {
    console.log('[LiveWidget] Drill-down clicked:', dataPoint);

    setDrillDownData({
      dataPoint,
      allData: data || [],
      metricName: metadata?.name || '',
      metricValue: dataPoint.formattedValue || dataPoint.value,
      dimension: dataPoint.product_id ? 'product' : dataPoint.location_node_id ? 'location' : undefined,
      dimensionValue: dataPoint.product_id || dataPoint.location_node_id || dataPoint.date
    });

    setShowDrillDown(true);
  };

  if (isLoading) {
    return (
      <Card className="h-full">
        <CardHeader>
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-4 w-48 mt-2" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-64 w-full" />
        </CardContent>
      </Card>
    );
  }

  if (!data || data.length === 0) {
    return (
      <Card className="h-full">
        <CardHeader>
          <CardTitle>{widget.title || metadata?.name}</CardTitle>
          <CardDescription>{metadata?.description}</CardDescription>
        </CardHeader>
        <CardContent className="flex items-center justify-center h-48 text-gray-400">
          No hay datos disponibles
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card className="h-full">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                {widget.title || metadata?.name}
                {realtime && (
                  <span className="flex items-center gap-1 text-xs text-green-600 font-normal">
                    <Activity className="h-3 w-3 animate-pulse" />
                    Live
                  </span>
                )}
              </CardTitle>
              <CardDescription>{metadata?.description}</CardDescription>
            </div>
            {widget.chartType !== 'kpi' && (
              <MousePointer2 className="h-4 w-4 text-gray-400" title="Click en el gráfico para ver detalles" />
            )}
          </div>
        </CardHeader>
        <CardContent>
          {renderChart(widget.chartType, data, widget.chartConfig, handleDrillDown)}
        </CardContent>
      </Card>

      {/* Drill-Down Modal */}
      <DrillDownModal
        open={showDrillDown}
        onOpenChange={setShowDrillDown}
        data={drillDownData}
        onNavigateBack={() => setShowDrillDown(false)}
      />
    </>
  );
}

function renderChart(
  chartType: WidgetConfig['chartType'],
  data: any[],
  config?: WidgetConfig['chartConfig'],
  onDrillDown?: (dataPoint: any) => void
) {
  const colors = config?.colors || ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  switch (chartType) {
    case 'line':
      return <LineChartWidget data={data} config={config} colors={colors} onDrillDown={onDrillDown} />;

    case 'bar':
      return <BarChartWidget data={data} config={config} colors={colors} onDrillDown={onDrillDown} />;

    case 'area':
      return <AreaChartWidget data={data} config={config} colors={colors} onDrillDown={onDrillDown} />;

    case 'pie':
      return <PieChartWidget data={data} config={config} colors={colors} onDrillDown={onDrillDown} />;

    case 'kpi':
      return <KPIWidget data={data} config={config} />;

    case 'table':
      return <TableWidget data={data} config={config} onDrillDown={onDrillDown} />;

    default:
      return <div className="text-gray-400">Tipo de gráfico no soportado: {chartType}</div>;
  }
}

// Line Chart Component
function LineChartWidget({ data, config, colors, onDrillDown }: any) {
  return (
    <ResponsiveContainer width="100%" height={config?.height || 300}>
      <LineChart data={data} onClick={(e: any) => e?.activePayload?.[0] && onDrillDown?.(e.activePayload[0].payload)}>
        {config?.showGrid !== false && <CartesianGrid strokeDasharray="3 3" />}
        <XAxis
          dataKey="date"
          label={config?.xAxisLabel ? { value: config.xAxisLabel, position: 'insideBottom', offset: -5 } : undefined}
        />
        <YAxis
          label={config?.yAxisLabel ? { value: config.yAxisLabel, angle: -90, position: 'insideLeft' } : undefined}
        />
        <Tooltip cursor={{ fill: 'rgba(59, 130, 246, 0.1)' }} />
        {config?.showLegend !== false && <Legend />}
        <Line
          type="monotone"
          dataKey="value"
          stroke={colors[0]}
          strokeWidth={2}
          dot={{ r: 4, cursor: 'pointer' }}
          activeDot={{ r: 8, cursor: 'pointer' }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

// Bar Chart Component
function BarChartWidget({ data, config, colors, onDrillDown }: any) {
  return (
    <ResponsiveContainer width="100%" height={config?.height || 300}>
      <BarChart data={data} onClick={(e: any) => e?.activePayload?.[0] && onDrillDown?.(e.activePayload[0].payload)}>
        {config?.showGrid !== false && <CartesianGrid strokeDasharray="3 3" />}
        <XAxis
          dataKey="date"
          label={config?.xAxisLabel ? { value: config.xAxisLabel, position: 'insideBottom', offset: -5 } : undefined}
        />
        <YAxis
          label={config?.yAxisLabel ? { value: config.yAxisLabel, angle: -90, position: 'insideLeft' } : undefined}
        />
        <Tooltip cursor={{ fill: 'rgba(59, 130, 246, 0.1)' }} />
        {config?.showLegend !== false && <Legend />}
        <Bar
          dataKey="value"
          fill={colors[0]}
          radius={[4, 4, 0, 0]}
          cursor="pointer"
        />
      </BarChart>
    </ResponsiveContainer>
  );
}

// Area Chart Component
function AreaChartWidget({ data, config, colors, onDrillDown }: any) {
  return (
    <ResponsiveContainer width="100%" height={config?.height || 300}>
      <AreaChart data={data} onClick={(e: any) => e?.activePayload?.[0] && onDrillDown?.(e.activePayload[0].payload)}>
        {config?.showGrid !== false && <CartesianGrid strokeDasharray="3 3" />}
        <XAxis
          dataKey="date"
          label={config?.xAxisLabel ? { value: config.xAxisLabel, position: 'insideBottom', offset: -5 } : undefined}
        />
        <YAxis
          label={config?.yAxisLabel ? { value: config.yAxisLabel, angle: -90, position: 'insideLeft' } : undefined}
        />
        <Tooltip cursor={{ fill: 'rgba(59, 130, 246, 0.1)' }} />
        {config?.showLegend !== false && <Legend />}
        <Area
          type="monotone"
          dataKey="value"
          stroke={colors[0]}
          fill={colors[0]}
          fillOpacity={0.6}
          cursor="pointer"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

// Pie Chart Component
function PieChartWidget({ data, config, colors, onDrillDown }: any) {
  // Take top 5 items for pie chart
  const topData = data.slice(0, 5);

  return (
    <ResponsiveContainer width="100%" height={config?.height || 300}>
      <PieChart>
        <Pie
          data={topData}
          dataKey="value"
          nameKey="date"
          cx="50%"
          cy="50%"
          outerRadius={100}
          label
          onClick={(entry: any) => onDrillDown?.(entry)}
          cursor="pointer"
        >
          {topData.map((entry: any, index: number) => (
            <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
          ))}
        </Pie>
        <Tooltip />
        {config?.showLegend !== false && <Legend />}
      </PieChart>
    </ResponsiveContainer>
  );
}

// KPI Widget Component
function KPIWidget({ data, config }: any) {
  // Calculate aggregate value (avg, sum, latest, etc.)
  const aggregateValue = data.length > 0 ? data[data.length - 1].value : 0;
  const formattedValue = data.length > 0 ? data[data.length - 1].formattedValue : '0';

  // Calculate trend (compare with previous value)
  const previousValue = data.length > 1 ? data[data.length - 2].value : aggregateValue;
  const trend = aggregateValue - previousValue;
  const trendPercentage = previousValue !== 0 ? ((trend / previousValue) * 100).toFixed(1) : '0';
  const isPositive = trend >= 0;

  return (
    <div className="flex flex-col items-center justify-center h-full space-y-4">
      <div className="text-5xl font-bold text-gray-900">
        {formattedValue}
      </div>

      {data.length > 1 && (
        <div className={`text-sm font-medium ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
          {isPositive ? '↑' : '↓'} {Math.abs(parseFloat(trendPercentage))}%
          <span className="text-gray-500 ml-2">vs anterior</span>
        </div>
      )}

      {/* Mini sparkline */}
      <div className="w-full" style={{ height: '60px' }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <Area
              type="monotone"
              dataKey="value"
              stroke="#3b82f6"
              fill="#3b82f6"
              fillOpacity={0.3}
              strokeWidth={2}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

// Table Widget Component
function TableWidget({ data, config, onDrillDown }: any) {
  if (data.length === 0) {
    return <div className="text-gray-400">No hay datos</div>;
  }

  // Get all unique keys from data, excluding objects and internal fields
  const columns = Object.keys(data[0]).filter(key => {
    const value = data[0][key];
    return (
      key !== 'timestamp' &&
      key !== 'dimensions' &&
      key !== 'formattedValue' &&
      typeof value !== 'object'
    );
  });

  // Helper to render cell value
  const renderCellValue = (value: any) => {
    if (value === null || value === undefined) return '-';
    if (typeof value === 'object') return JSON.stringify(value);
    if (typeof value === 'boolean') return value ? 'Sí' : 'No';
    if (typeof value === 'number') return value.toLocaleString('es-MX');
    return String(value);
  };

  return (
    <div className="overflow-auto max-h-96">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 border-b">
          <tr>
            {columns.map(column => (
              <th key={column} className="px-4 py-2 text-left font-semibold text-gray-700">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row: any, index: number) => (
            <tr
              key={index}
              className="border-b hover:bg-blue-50 cursor-pointer transition-colors"
              onClick={() => onDrillDown?.(row)}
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
  );
}
