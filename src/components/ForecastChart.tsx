
import React, { useState, useMemo } from 'react';
import Highcharts from 'highcharts';
import HighchartsReact from 'highcharts-react-official';
import { Button } from '@/components/ui/button';
import { Palette, X } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

interface ForecastData {
  postdate: string;
  forecast: number | null;
  actual: number | null;
  sales_plan: number | null;
  demand_planner: number | null;
  forecast_ly: number | null;
  upper_bound: number | null;
  lower_bound: number | null;
  fitted_history: number | null;
  commercial_input: number | null;
}

interface ForecastChartProps {
  data: ForecastData[];
  hiddenSeries?: string[];
  onPointClick?: (date: string) => void;
}

// Default colors for each series
const defaultColors = {
  'Historia de ventas': '#3B82F6',
  'Forecast': '#EF4444',
  'Objetivo de ventas': '#10B981',
  'Demand Planner': '#F59E0B',
  'Historia Ajustada': '#8B5CF6',
  'Tendencia': '#DC2626',
  'Plan Comercial': '#FF6B6B'
};

export function ForecastChart({ data, hiddenSeries = [], onPointClick }: ForecastChartProps) {
  const [customColors, setCustomColors] = useState<Record<string, string>>(defaultColors);
  const [showColorPicker, setShowColorPicker] = useState(false);

  // Calculate trend line using linear regression on actual data
  const calculateTrendLine = (sortedData: ForecastData[]) => {
    const actualData = sortedData
      .map((item, index) => ({ x: index, y: item.actual, date: item.postdate }))
      .filter(point => point.y !== null && point.y !== 0);

    if (actualData.length < 2) return [];

    // Linear regression calculation
    const n = actualData.length;
    const sumX = actualData.reduce((sum, point) => sum + point.x, 0);
    const sumY = actualData.reduce((sum, point) => sum + point.y!, 0);
    const sumXY = actualData.reduce((sum, point) => sum + point.x * point.y!, 0);
    const sumXX = actualData.reduce((sum, point) => sum + point.x * point.x, 0);

    const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;

    // Generate trend line points across all dates
    return sortedData.map((item, index) => [
      new Date(item.postdate).getTime(),
      slope * index + intercept
    ]);
  };

  // Prepare Highcharts options
  const chartOptions = useMemo(() => {
    if (!data.length) {
      return {
        chart: {
          height: 350,
          backgroundColor: '#ffffff'
        },
        title: {
          text: ''
        },
        series: []
      };
    }

    // Prepare data for the chart
    const sortedData = [...data].sort((a, b) => new Date(a.postdate).getTime() - new Date(b.postdate).getTime());

    // Find the transition point between history and forecast
    // This is the last date with actual data
    let lastHistoryIndex = -1;
    for (let i = sortedData.length - 1; i >= 0; i--) {
      if (sortedData[i].actual !== null && sortedData[i].actual !== 0) {
        lastHistoryIndex = i;
        break;
      }
    }

    // Filter data to show 6 months of history and 6 months of forecast
    let filteredData: ForecastData[] = [];
    
    if (lastHistoryIndex >= 0) {
      // Get the last history date
      const lastHistoryDate = new Date(sortedData[lastHistoryIndex].postdate);
      
      // Calculate 6 months before the last history date
      const sixMonthsAgo = new Date(lastHistoryDate);
      sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
      
      // Get history data (last 6 months)
      const historyData = sortedData.filter(item => {
        const itemDate = new Date(item.postdate);
        return itemDate >= sixMonthsAgo && itemDate <= lastHistoryDate;
      });
      
      // Calculate 6 months after the last history date
      const sixMonthsAfter = new Date(lastHistoryDate);
      sixMonthsAfter.setMonth(sixMonthsAfter.getMonth() + 6);
      
      // Get forecast data (next 6 months)
      const forecastData = sortedData.filter(item => {
        const itemDate = new Date(item.postdate);
        return itemDate > lastHistoryDate && itemDate <= sixMonthsAfter;
      });
      
      // Combine history and forecast data and ensure they're sorted
      filteredData = [...historyData, ...forecastData].sort((a, b) => 
        new Date(a.postdate).getTime() - new Date(b.postdate).getTime()
      );
    } else {
      // If no history data, find the most recent date with any data
      // and show 6 months of forecast from that point
      let mostRecentDate: Date | null = null;
      
      // Find the most recent date in the dataset
      for (let i = sortedData.length - 1; i >= 0; i--) {
        const item = sortedData[i];
        // Check if there's any data (forecast, sales_plan, etc.)
        if (item.forecast !== null || item.sales_plan !== null || 
            item.demand_planner !== null || item.commercial_input !== null) {
          mostRecentDate = new Date(item.postdate);
          break;
        }
      }
      
      // If still no date found, use the last date in sorted data
      if (!mostRecentDate && sortedData.length > 0) {
        mostRecentDate = new Date(sortedData[sortedData.length - 1].postdate);
      }
      
      // If we have a date, filter 6 months from that point
      if (mostRecentDate) {
        const sixMonthsAfter = new Date(mostRecentDate);
        sixMonthsAfter.setMonth(sixMonthsAfter.getMonth() + 6);
        
        // Also get 6 months before for context (even if no actual data)
        const sixMonthsBefore = new Date(mostRecentDate);
        sixMonthsBefore.setMonth(sixMonthsBefore.getMonth() - 6);
        
        filteredData = sortedData.filter(item => {
          const itemDate = new Date(item.postdate);
          return itemDate >= sixMonthsBefore && itemDate <= sixMonthsAfter;
        });
      } else {
        // Fallback: use all data if we can't determine a date
        filteredData = sortedData;
      }
    }

    // Use filtered data instead of all data (already sorted)
    const sortedDataToUse = filteredData.length > 0 ? filteredData : sortedData;

    // Calculate min and max dates for xAxis range
    let xAxisMin: number | undefined;
    let xAxisMax: number | undefined;
    if (sortedDataToUse.length > 0) {
      const dates = sortedDataToUse.map(item => new Date(item.postdate).getTime());
      xAxisMin = Math.min(...dates);
      xAxisMax = Math.max(...dates);
      // Add some padding (1 week before and after)
      const padding = 7 * 24 * 60 * 60 * 1000; // 7 days in milliseconds
      xAxisMin = xAxisMin - padding;
      xAxisMax = xAxisMax + padding;
    }

    // Helper function to prepare data for Highcharts (filter null and zero values)
    const prepareSeriesData = (values: (number | null)[]) => {
      return sortedDataToUse.map((item, index) => {
        const value = values[index];
        if (value === null || value === 0) {
          return null;
        }
        return [new Date(item.postdate).getTime(), value] as [number, number | null];
      });
    };

    // Prepare series data
    const actualData = prepareSeriesData(sortedDataToUse.map(item => item.actual));
    const forecastData = prepareSeriesData(sortedDataToUse.map(item => item.forecast));
    const salesPlanData = prepareSeriesData(sortedDataToUse.map(item => item.sales_plan));
    const demandPlannerData = prepareSeriesData(sortedDataToUse.map(item => item.demand_planner));
    const fittedHistoryData = prepareSeriesData(sortedDataToUse.map(item => item.fitted_history));
    const commercialInputData = prepareSeriesData(sortedDataToUse.map(item => item.commercial_input));
    const trendData = calculateTrendLine(sortedDataToUse);

    // Define series with custom colors
    const allSeries = [
      {
        type: 'line' as const,
        name: 'Historia de ventas',
        data: actualData,
        color: customColors['Historia de ventas'] || defaultColors['Historia de ventas'],
        lineWidth: 3,
        dashStyle: 'Solid' as const,
        marker: { radius: 4 }
      },
      {
        type: 'line' as const,
        name: 'Forecast',
        data: forecastData,
        color: customColors['Forecast'] || defaultColors['Forecast'],
        lineWidth: 3,
        dashStyle: 'Solid' as const,
        marker: { radius: 4 }
      },
      {
        type: 'line' as const,
        name: 'Objetivo de ventas',
        data: salesPlanData,
        color: customColors['Objetivo de ventas'] || defaultColors['Objetivo de ventas'],
        lineWidth: 2,
        dashStyle: 'Solid' as const,
        marker: { radius: 3 }
      },
      {
        type: 'line' as const,
        name: 'Demand Planner',
        data: demandPlannerData,
        color: customColors['Demand Planner'] || defaultColors['Demand Planner'],
        lineWidth: 2,
        dashStyle: 'Solid' as const,
        marker: { radius: 3 }
      },
      {
        type: 'line' as const,
        name: 'Historia Ajustada',
        data: fittedHistoryData,
        color: customColors['Historia Ajustada'] || defaultColors['Historia Ajustada'],
        lineWidth: 2,
        dashStyle: 'Dash' as const,
        marker: { radius: 3 }
      },
      {
        type: 'line' as const,
        name: 'Plan Comercial',
        data: commercialInputData,
        color: customColors['Plan Comercial'] || defaultColors['Plan Comercial'],
        lineWidth: 2,
        dashStyle: 'Solid' as const,
        marker: { radius: 3 }
      },
      {
        type: 'line' as const,
        name: 'Tendencia',
        data: trendData,
        color: customColors['Tendencia'] || defaultColors['Tendencia'],
        lineWidth: 2,
        dashStyle: 'Dash' as const,
        marker: { enabled: false },
        opacity: 0.8
      }
    ];

    // Filter out hidden series
    const seriesConfig: Highcharts.SeriesLineOptions[] = allSeries.filter(
      series => !hiddenSeries.includes(series.name)
    );

    return {
      chart: {
        type: 'line',
        height: 350,
        backgroundColor: '#ffffff',
        style: {
          fontFamily: 'Inter, system-ui, sans-serif'
        },
        zooming: {
          type: 'x'
        }
      },
      title: {
        text: ''
      },
      xAxis: {
        type: 'datetime',
        min: xAxisMin,
        max: xAxisMax,
        labels: {
          format: '{value:%Y-%m-%d}',
          style: {
            color: '#374151',
            fontSize: '11px'
          }
        },
        lineColor: '#E5E7EB',
        tickColor: '#E5E7EB',
        gridLineColor: 'transparent'
      },
      yAxis: {
        title: {
          text: 'Cantidad',
          style: {
            color: '#374151',
            fontSize: '12px',
            fontWeight: '600'
          }
        },
        labels: {
          formatter: function() {
            const value = typeof this.value === 'number' ? this.value : Number(this.value);
            return new Intl.NumberFormat('en-US').format(value);
          },
          style: {
            color: '#374151',
            fontSize: '11px'
          }
        },
        lineColor: '#E5E7EB',
        gridLineColor: '#E5E7EB',
        gridLineDashStyle: 'Dash' as const
      },
      tooltip: {
        shared: true,
        crosshairs: true,
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        borderColor: '#E5E7EB',
        borderRadius: 8,
        shadow: {
          color: 'rgba(0, 0, 0, 0.1)',
          offsetX: 0,
          offsetY: 2,
          opacity: 0.1,
          width: 3
        },
        style: {
          fontSize: '12px',
          color: '#374151'
        },
        formatter: function() {
          const date = new Date(this.x).toLocaleDateString('es-ES', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
          });
          
          let tooltip = `<b>${date}</b><br/>`;
          
          this.points?.forEach((point: any) => {
            if (point.y !== null && point.y !== undefined) {
              const numValue = typeof point.y === 'number' ? point.y : Number(point.y);
              if (!isNaN(numValue)) {
                const value = new Intl.NumberFormat('en-US').format(numValue);
                tooltip += `<span style="color:${point.color}">●</span> ${point.series.name}: <b>${value}</b><br/>`;
              }
            }
          });
          
          return tooltip;
        }
      },
      legend: {
        layout: 'horizontal',
        align: 'center',
        verticalAlign: 'bottom',
        itemStyle: {
          fontSize: '12px',
          color: '#374151',
          fontWeight: '500'
        },
        itemHoverStyle: {
          color: '#1f2937'
        },
        itemMarginBottom: 5,
        itemMarginTop: 5,
        symbolRadius: 0,
        symbolWidth: 12,
        symbolHeight: 12
      },
      plotOptions: {
        line: {
          marker: {
            lineWidth: 2,
            lineColor: '#ffffff'
          },
          connectNulls: false,
          animation: false,
          point: {
            events: {
              click: function(this: any) {
                if (onPointClick && this.x) {
                  // Convert timestamp to date string (YYYY-MM-DD)
                  const date = new Date(this.x);
                  const dateString = date.toISOString().split('T')[0];
                  onPointClick(dateString);
                }
              }
            }
          }
        },
        series: {
          connectNulls: false
        }
      },
      series: seriesConfig,
      credits: {
        enabled: false
      },
      responsive: {
        rules: [{
          condition: {
            maxWidth: 500
          },
          chartOptions: {
            legend: {
              layout: 'horizontal',
              align: 'center',
              verticalAlign: 'bottom'
            }
          }
        }]
      }
    } as Highcharts.Options;
      }, [data, customColors, hiddenSeries, onPointClick]);

  const handleColorChange = (seriesName: string, color: string) => {
    setCustomColors(prev => ({
      ...prev,
      [seriesName]: color
    }));
  };

  const resetColors = () => {
    setCustomColors(defaultColors);
  };

  if (!data.length) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="text-lg font-medium text-muted-foreground">
            No hay datos para mostrar en el gráfico
          </div>
        </div>
      </div>
    );
  }

  // Series names for color picker (only show visible series)
  const allSeriesNames = [
    'Historia de ventas',
    'Forecast',
    'Objetivo de ventas',
    'Demand Planner',
    'Historia Ajustada',
    'Plan Comercial',
    'Tendencia'
  ];
  const seriesNames = allSeriesNames.filter(name => !hiddenSeries.includes(name));

  return (
    <div className="w-full">
      {/* Color Customization Controls */}
      <div className="flex justify-end mb-4">
        <Popover open={showColorPicker} onOpenChange={setShowColorPicker}>
          <PopoverTrigger asChild>
            <Button variant="outline" size="sm" className="flex items-center gap-2">
              <Palette className="h-4 w-4" />
              Personalizar Colores
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-80" align="end">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-medium">Personalizar Colores de Series</h4>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={resetColors}
                  className="h-6 px-2 text-xs"
                >
                  Restablecer
                </Button>
              </div>
              <div className="space-y-3">
                {seriesNames.map((seriesName) => (
                  <div key={seriesName} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-4 h-4 rounded border"
                        style={{ backgroundColor: customColors[seriesName] || defaultColors[seriesName] }}
                      />
                      <span className="text-sm">{seriesName}</span>
                    </div>
                    <input
                      type="color"
                      value={customColors[seriesName] || defaultColors[seriesName]}
                      onChange={(e) => handleColorChange(seriesName, e.target.value)}
                      className="w-8 h-8 rounded border cursor-pointer"
                    />
                  </div>
                ))}
              </div>
            </div>
          </PopoverContent>
        </Popover>
      </div>

      <HighchartsReact
        highcharts={Highcharts}
        options={chartOptions}
      />
    </div>
  );
}
