import { useState, memo, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useMetric } from '@/semantic-layer/hooks';
import { WidgetConfig, MetricSeries } from '@/semantic-layer/types';
import { DrillDownModal, DrillDownData } from '@/components/drill-down';
import { LineChart, Line, BarChart, Bar, AreaChart, Area, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ComposedChart } from 'recharts';
import { Activity, MousePointer2 } from 'lucide-react';
import { getAllMetrics } from '@/semantic-layer/registry';

// Helper function to get series name consistently
function getSeriesName(series: MetricSeries, allMetrics: any[]): string {
  const metricDef = allMetrics.find(m => m.id === series.metricId);
  return series.name || metricDef?.name || series.metricId;
}

interface LiveWidgetProps {
  widget: WidgetConfig;
  realtime?: boolean;
  globalFilters?: Record<string, any>;
}

export const LiveWidget = memo(function LiveWidget({ widget, realtime = false, globalFilters }: LiveWidgetProps) {
  const [drillDownData, setDrillDownData] = useState<DrillDownData | null>(null);
  const [showDrillDown, setShowDrillDown] = useState(false);

  // Merge widget filters with global filters (memoized to prevent unnecessary re-renders)
  const mergedFilters = useMemo(() => ({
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
  }), [widget.filters, globalFilters?.dateRange, globalFilters?.productIds, globalFilters?.locationIds, globalFilters?.customerIds]);

  // Determine if we're using multiple metrics or single metric
  // Filter out any undefined/null entries in metricIds
  const validMetricIds = widget.metricIds?.filter((s): s is MetricSeries => 
    s != null && typeof s === 'object' && 'metricId' in s && !!s.metricId
  );
  const hasMultipleSeries = validMetricIds && validMetricIds.length > 0;

  // Debug: Log series detection
  console.log('[LiveWidget] Series detection:', {
    hasMultipleSeries,
    validMetricIdsCount: validMetricIds?.length || 0,
    validMetricIds: validMetricIds?.map(s => ({ metricId: s.metricId, name: s.name, chartType: s.chartType })),
    widgetMetricId: widget.metricId,
    widgetMetricIds: widget.metricIds
  });

  
  // When using multiple series, always include the primary metric (widget.metricId) as first series
  // Then add additional series from metricIds array
  
  // Always load primary metric
  const primaryQuery = useMetric(
    widget.metricId,
    mergedFilters,
    { realtime, enabled: true }
  );

  // Load first series from metricIds (if different from primary)
  const firstSeriesMetricId = hasMultipleSeries && validMetricIds!.length > 0 && validMetricIds![0]?.metricId
    ? (validMetricIds![0].metricId !== widget.metricId ? validMetricIds![0].metricId : null)
    : null;
  const firstSeriesQuery = useMetric(
    firstSeriesMetricId || widget.metricId,
    mergedFilters,
    { realtime, enabled: !!firstSeriesMetricId }
  );

  // Load second series from metricIds
  const secondSeriesMetricId = hasMultipleSeries && validMetricIds!.length > 1 && validMetricIds![1]?.metricId
    ? validMetricIds![1].metricId 
    : null;
  const secondQuery = useMetric(
    secondSeriesMetricId || widget.metricId,
    mergedFilters,
    { realtime, enabled: !!secondSeriesMetricId }
  );

  // Load third series from metricIds
  const thirdSeriesMetricId = hasMultipleSeries && validMetricIds!.length > 2 && validMetricIds![2]?.metricId
    ? validMetricIds![2].metricId 
    : null;
  const thirdQuery = useMetric(
    thirdSeriesMetricId || widget.metricId,
    mergedFilters,
    { realtime, enabled: !!thirdSeriesMetricId }
  );

  // Check if any query is loading
  const isLoading = primaryQuery.isLoading || 
    (firstSeriesQuery?.isLoading ?? false) ||
    (secondQuery?.isLoading ?? false) || 
    (thirdQuery?.isLoading ?? false);
  
  // Get primary metric metadata (for backward compatibility)
  const metadata = primaryQuery.metadata;

  // Combine data from all metrics
  const combinedData = useMemo(() => {
    if (!hasMultipleSeries) {
      // Single metric mode - use existing logic
      return primaryQuery.data;
    }

    // Multiple metrics mode - combine data
    const allMetrics = getAllMetrics();
    const dateMap = new Map<string, Record<string, any>>();
    
    // Build queries array with proper validation
    const queries: Array<{ series: MetricSeries; query: any }> = [];
    
    // Always add primary metric as first series (from widget.metricId)
    if (widget.metricId) {
      const primaryMetricDef = allMetrics.find(m => m.id === widget.metricId);
      queries.push({ 
        series: { 
          metricId: widget.metricId, 
          name: primaryMetricDef?.name,
          chartType: widget.chartType || 'line'
        }, 
        query: primaryQuery 
      });
    }
    
    // Add series from metricIds array (only if different from primary)
    if (validMetricIds![0] && validMetricIds![0].metricId && validMetricIds![0].metricId !== widget.metricId) {
      queries.push({ series: validMetricIds![0], query: firstSeriesQuery || primaryQuery });
    }
    
    // Add second series if it exists and query is enabled
    if (secondQuery && validMetricIds!.length > 1 && validMetricIds![1] && validMetricIds![1].metricId) {
      queries.push({ series: validMetricIds![1], query: secondQuery });
    }
    
    // Add third series if it exists and query is enabled
    if (thirdQuery && validMetricIds!.length > 2 && validMetricIds![2] && validMetricIds![2].metricId) {
      queries.push({ series: validMetricIds![2], query: thirdQuery });
    }

    console.log('[LiveWidget] Building queries for multiple series:', {
      widgetMetricId: widget.metricId,
      validMetricIdsCount: validMetricIds!.length,
      queriesBuilt: queries.length,
      queries: queries.map(q => ({
        metricId: q.series.metricId,
        name: q.series.name,
        hasData: !!q.query?.data,
        dataLength: q.query?.data?.length || 0
      })),
      primaryQueryHasData: !!primaryQuery.data,
      primaryQueryDataLength: primaryQuery.data?.length || 0,
      firstSeriesQueryHasData: !!firstSeriesQuery?.data,
      firstSeriesQueryDataLength: firstSeriesQuery?.data?.length || 0,
      secondQueryHasData: !!secondQuery?.data,
      secondQueryDataLength: secondQuery?.data?.length || 0
    });


    queries.forEach(({ series, query }) => {
      // Validate series exists and has metricId
      if (!series || !series.metricId) {
        console.warn('[LiveWidget] Skipping invalid series:', series);
        return;
      }
      
      const seriesName = getSeriesName(series, allMetrics);
      
      if (!query || !query.data) {
        console.warn('[LiveWidget] No data for series:', seriesName, query);
        return;
      }


      // First pass: aggregate values by date for this series
      const seriesDateMap = new Map<string, number>();
      
      query.data.forEach((row: any) => {
        const dateKey = row.date || row.time_bucket || row.timestamp || row.postdate;
        if (!dateKey) return;

        const dateStr = typeof dateKey === 'string' ? dateKey : dateKey.toString();
        const value = row.value || 0;
        
        // Sum values for the same date (in case there are multiple rows per date)
        if (seriesDateMap.has(dateStr)) {
          seriesDateMap.set(dateStr, seriesDateMap.get(dateStr)! + value);
        } else {
          seriesDateMap.set(dateStr, value);
        }
      });


      // Second pass: add aggregated values to the main dateMap
      seriesDateMap.forEach((aggregatedValue, dateStr) => {
        if (!dateMap.has(dateStr)) {
          dateMap.set(dateStr, { date: dateStr });
        }

        const dataPoint = dateMap.get(dateStr)!;
        dataPoint[seriesName] = aggregatedValue;
        dataPoint[`${seriesName}_formatted`] = query.metadata?.format 
          ? query.metadata.format(aggregatedValue) 
          : aggregatedValue.toString();
      });
    });

    // Convert to array and sort by date
    const result = Array.from(dateMap.values()).sort((a, b) => {
      const dateA = new Date(a.date).getTime();
      const dateB = new Date(b.date).getTime();
      return dateA - dateB;
    });

    console.log('[LiveWidget] Combined data result:', {
      totalRows: result.length,
      sampleRow: result[0],
      allKeys: result.length > 0 ? Object.keys(result[0]) : [],
      queriesProcessed: queries.length,
      seriesNames: queries.map(q => {
        const metricDef = allMetrics.find(m => m.id === q.series.metricId);
        return q.series.name || metricDef?.name || q.series.metricId;
      })
    });

    return result;
  }, [hasMultipleSeries, primaryQuery.data, firstSeriesQuery?.data, secondQuery?.data, thirdQuery?.data, validMetricIds, widget.metricId, widget.chartType]);

  // For backward compatibility, use primaryQuery data if no multiple series
  const data = hasMultipleSeries ? combinedData : primaryQuery.data;

  // Aggregate data by date for time-series charts to prevent duplicate dates
  // Only needed for single metric mode (multiple series already handles aggregation)
  const aggregatedData = useMemo(() => {
    if (!data || data.length === 0) return data;
    
    // Skip aggregation if we already have multiple series (already aggregated)
    if (hasMultipleSeries) return data;
    
    // Only aggregate for time-series charts (line, bar, area)
    const isTimeSeriesChart = ['line', 'bar', 'area'].includes(widget.chartType);
    if (!isTimeSeriesChart) return data;

    // Group by date and sum values
    const dateMap = new Map<string, { date: string; value: number; count: number }>();
    
    data.forEach((row: any) => {
      const dateKey = row.date || row.time_bucket || row.timestamp || row.postdate;
      if (!dateKey) {
        console.warn('[LiveWidget] Row without date key:', row);
        return;
      }

      const dateStr = typeof dateKey === 'string' ? dateKey : dateKey.toString();
      const rowValue = row.value || 0;
      
      if (dateMap.has(dateStr)) {
        const existing = dateMap.get(dateStr)!;
        existing.value += rowValue;
        existing.count += 1;
      } else {
        dateMap.set(dateStr, {
          date: dateStr,
          value: rowValue,
          count: 1
        });
      }
    });

    // Convert map to array and sort by date
    const result = Array.from(dateMap.values())
      .map(item => ({
        ...item,
        formattedValue: metadata?.format ? metadata.format(item.value) : item.value.toString(),
        timestamp: item.date,
        // Keep original fields for compatibility
        product_id: undefined,
        location_node_id: undefined
      }))
      .sort((a, b) => {
        const dateA = new Date(a.date).getTime();
        const dateB = new Date(b.date).getTime();
        return dateA - dateB;
      });

    return result;
  }, [data, widget.chartType, metadata, hasMultipleSeries]);

  // Handle drill-down click
  const handleDrillDown = (dataPoint: any) => {
    console.log('[LiveWidget] Drill-down clicked:', dataPoint);

    setDrillDownData({
      dataPoint,
      allData: data || [], // Use original data for drill-down, not aggregated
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

  const chartData = aggregatedData || data;

  if (!chartData || chartData.length === 0) {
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
              <div title="Click en el gráfico para ver detalles">
                <MousePointer2 className="h-4 w-4 text-gray-400" />
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {renderChart(
            widget.chartType,
            chartData,
            widget.chartConfig,
            handleDrillDown,
            hasMultipleSeries ? [
              // Always include primary metric as first series
              { metricId: widget.metricId, name: undefined, chartType: widget.chartType },
              // Then include series from metricIds (only if different from primary)
              ...(validMetricIds || []).filter(s => s.metricId !== widget.metricId)
            ] : undefined
          )}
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
}, (prevProps, nextProps) => {
  // Custom comparison function for memo
  // Return true if props are equal (skip re-render), false if different (re-render)
  return (
    prevProps.widget.id === nextProps.widget.id &&
    prevProps.widget.metricId === nextProps.widget.metricId &&
    JSON.stringify(prevProps.widget.metricIds) === JSON.stringify(nextProps.widget.metricIds) &&
    prevProps.widget.chartType === nextProps.widget.chartType &&
    prevProps.realtime === nextProps.realtime &&
    JSON.stringify(prevProps.widget.filters) === JSON.stringify(nextProps.widget.filters) &&
    JSON.stringify(prevProps.widget.chartConfig) === JSON.stringify(nextProps.widget.chartConfig) &&
    JSON.stringify(prevProps.globalFilters) === JSON.stringify(nextProps.globalFilters)
  );
});

function renderChart(
  chartType: WidgetConfig['chartType'],
  data: any[],
  config?: WidgetConfig['chartConfig'],
  onDrillDown?: (dataPoint: any) => void,
  metricSeries?: MetricSeries[]
) {
  const colors = config?.colors || ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  switch (chartType) {
    case 'line':
      return <LineChartWidget data={data} config={config} colors={colors} onDrillDown={onDrillDown} metricSeries={metricSeries} />;

    case 'bar':
      return <BarChartWidget data={data} config={config} colors={colors} onDrillDown={onDrillDown} metricSeries={metricSeries} />;

    case 'area':
      return <AreaChartWidget data={data} config={config} colors={colors} onDrillDown={onDrillDown} metricSeries={metricSeries} />;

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
function LineChartWidget({ data, config, colors, onDrillDown, metricSeries }: any) {
  // Get series names from metricSeries if available, otherwise use 'value' for single metric
  const allMetrics = getAllMetrics();
  const seriesNames = metricSeries && metricSeries.length > 0
    ? metricSeries.map(s => getSeriesName(s, allMetrics))
    : ['value']; // Single metric mode: always use 'value'

  const dataKeys = seriesNames;

  // Debug: Log series configuration
  if (data && data.length > 0 && metricSeries && metricSeries.length > 0) {
    const availableKeys = Object.keys(data[0]);
    const missingKeys = dataKeys.filter(key => !availableKeys.includes(key));
    
    console.log('[LineChartWidget] Series configuration:', {
      metricSeriesCount: metricSeries.length,
      seriesNames,
      dataKeys,
      availableKeysInData: availableKeys,
      missingKeys,
      sampleData: data[0],
      sampleDataValues: dataKeys.reduce((acc, key) => {
        acc[key] = data[0][key];
        return acc;
      }, {} as Record<string, any>)
    });
  }

  // Check if we need to use ComposedChart (different chart types per series)
  const hasMixedTypes = metricSeries && metricSeries.length > 1 && 
    metricSeries.some(s => s.chartType && s.chartType !== 'line');
  
  // If mixed types, use ComposedChart
  if (hasMixedTypes) {
    return (
      <ResponsiveContainer width="100%" height={config?.height || 300}>
        <ComposedChart data={data} onClick={(e: any) => e?.activePayload?.[0] && onDrillDown?.(e.activePayload[0].payload)}>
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
          {dataKeys.map((key, index) => {
            const seriesType = metricSeries?.[index]?.chartType || 'line';
            const seriesColor = metricSeries?.[index]?.color || colors[index % colors.length];
            
            if (seriesType === 'bar') {
              return (
                <Bar
                  key={key}
                  dataKey={key}
                  name={key}
                  fill={seriesColor}
                  radius={[4, 4, 0, 0]}
                  stackId={config?.stacked ? 'stack' : undefined}
                />
              );
            } else if (seriesType === 'area') {
              return (
                <Area
                  key={key}
                  type="monotone"
                  dataKey={key}
                  name={key}
                  stroke={seriesColor}
                  fill={seriesColor}
                  fillOpacity={0.6}
                  stackId={config?.stacked ? 'stack' : undefined}
                />
              );
            } else {
              return (
                <Line
                  key={key}
                  type="monotone"
                  dataKey={key}
                  name={key}
                  stroke={seriesColor}
                  strokeWidth={2}
                  dot={{ r: 4, cursor: 'pointer' }}
                  activeDot={{ r: 8, cursor: 'pointer' }}
                />
              );
            }
          })}
        </ComposedChart>
      </ResponsiveContainer>
    );
  }

  // All same type (line), use LineChart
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
        {dataKeys.map((key, index) => (
          <Line
            key={key}
            type="monotone"
            dataKey={key}
            name={key}
            stroke={metricSeries?.[index]?.color || colors[index % colors.length]}
            strokeWidth={2}
            dot={{ r: 4, cursor: 'pointer' }}
            activeDot={{ r: 8, cursor: 'pointer' }}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}

// Bar Chart Component
function BarChartWidget({ data, config, colors, onDrillDown, metricSeries }: any) {
  // Get series names from metricSeries if available, otherwise use 'value' for single metric
  const allMetrics = getAllMetrics();
  const seriesNames = metricSeries && metricSeries.length > 0
    ? metricSeries.map(s => getSeriesName(s, allMetrics))
    : ['value']; // Single metric mode: always use 'value'

  const dataKeys = seriesNames;

  // Check if we need to use ComposedChart (different chart types per series)
  const hasMixedTypes = metricSeries && metricSeries.length > 1 && 
    metricSeries.some(s => s.chartType && s.chartType !== 'bar');
  
  // If mixed types, use ComposedChart
  if (hasMixedTypes) {
    return (
      <ResponsiveContainer width="100%" height={config?.height || 300}>
        <ComposedChart data={data} onClick={(e: any) => e?.activePayload?.[0] && onDrillDown?.(e.activePayload[0].payload)}>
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
          {dataKeys.map((key, index) => {
            const seriesType = metricSeries?.[index]?.chartType || 'bar';
            const seriesColor = metricSeries?.[index]?.color || colors[index % colors.length];
            
            if (seriesType === 'line') {
              return (
                <Line
                  key={key}
                  type="monotone"
                  dataKey={key}
                  name={key}
                  stroke={seriesColor}
                  strokeWidth={2}
                  dot={{ r: 4, cursor: 'pointer' }}
                  activeDot={{ r: 8, cursor: 'pointer' }}
                />
              );
            } else if (seriesType === 'area') {
              return (
                <Area
                  key={key}
                  type="monotone"
                  dataKey={key}
                  name={key}
                  stroke={seriesColor}
                  fill={seriesColor}
                  fillOpacity={0.6}
                  stackId={config?.stacked ? 'stack' : undefined}
                />
              );
            } else {
              return (
                <Bar
                  key={key}
                  dataKey={key}
                  name={key}
                  fill={seriesColor}
                  radius={[4, 4, 0, 0]}
                  cursor="pointer"
                  stackId={config?.stacked ? 'stack' : undefined}
                />
              );
            }
          })}
        </ComposedChart>
      </ResponsiveContainer>
    );
  }

  // All same type (bar), use BarChart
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
        {dataKeys.map((key, index) => (
          <Bar
            key={key}
            dataKey={key}
            name={key}
            fill={metricSeries?.[index]?.color || colors[index % colors.length]}
            radius={[4, 4, 0, 0]}
            cursor="pointer"
            stackId={config?.stacked ? 'stack' : undefined}
          />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}

// Area Chart Component
function AreaChartWidget({ data, config, colors, onDrillDown, metricSeries }: any) {
  // Get series names from metricSeries if available, otherwise use 'value' for single metric
  const allMetrics = getAllMetrics();
  const seriesNames = metricSeries && metricSeries.length > 0
    ? metricSeries.map(s => getSeriesName(s, allMetrics))
    : ['value']; // Single metric mode: always use 'value'

  const dataKeys = seriesNames;

  // Check if we need to use ComposedChart (different chart types per series)
  const hasMixedTypes = metricSeries && metricSeries.length > 1 && 
    metricSeries.some(s => s.chartType && s.chartType !== 'area');
  
  // If mixed types, use ComposedChart
  if (hasMixedTypes) {
    return (
      <ResponsiveContainer width="100%" height={config?.height || 300}>
        <ComposedChart data={data} onClick={(e: any) => e?.activePayload?.[0] && onDrillDown?.(e.activePayload[0].payload)}>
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
          {dataKeys.map((key, index) => {
            const seriesType = metricSeries?.[index]?.chartType || 'area';
            const seriesColor = metricSeries?.[index]?.color || colors[index % colors.length];
            
            if (seriesType === 'line') {
              return (
                <Line
                  key={key}
                  type="monotone"
                  dataKey={key}
                  name={key}
                  stroke={seriesColor}
                  strokeWidth={2}
                  dot={{ r: 4, cursor: 'pointer' }}
                  activeDot={{ r: 8, cursor: 'pointer' }}
                />
              );
            } else if (seriesType === 'bar') {
              return (
                <Bar
                  key={key}
                  dataKey={key}
                  name={key}
                  fill={seriesColor}
                  radius={[4, 4, 0, 0]}
                  cursor="pointer"
                  stackId={config?.stacked ? 'stack' : undefined}
                />
              );
            } else {
              return (
                <Area
                  key={key}
                  type="monotone"
                  dataKey={key}
                  name={key}
                  stroke={seriesColor}
                  fill={seriesColor}
                  fillOpacity={0.6}
                  cursor="pointer"
                  stackId={config?.stacked ? 'stack' : undefined}
                />
              );
            }
          })}
        </ComposedChart>
      </ResponsiveContainer>
    );
  }

  // All same type (area), use AreaChart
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
        {dataKeys.map((key, index) => (
          <Area
            key={key}
            type="monotone"
            dataKey={key}
            name={key}
            stroke={metricSeries?.[index]?.color || colors[index % colors.length]}
            fill={metricSeries?.[index]?.color || colors[index % colors.length]}
            fillOpacity={0.6}
            cursor="pointer"
            stackId={config?.stacked ? 'stack' : undefined}
          />
        ))}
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
