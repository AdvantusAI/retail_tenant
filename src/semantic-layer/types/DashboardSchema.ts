export type ChartType = 'line' | 'bar' | 'area' | 'pie' | 'treemap' | 'heatmap' | 'kpi' | 'table';

export type LayoutMode = 'grid' | 'flex' | 'masonry';

export interface ChartConfig {
  colors?: string[];
  showLegend?: boolean;
  showGrid?: boolean;
  stacked?: boolean;
  height?: number;
  xAxisLabel?: string;
  yAxisLabel?: string;
  [key: string]: any;
}

export interface GridPosition {
  x: number;
  y: number;
  w: number;
  h: number;
  minW?: number;
  minH?: number;
}

export interface MetricSeries {
  metricId: string;
  name?: string; // Display name for the series (defaults to metric name)
  color?: string; // Color for this series (overrides chartConfig.colors)
  yAxisId?: string; // For dual-axis charts ('left' | 'right')
  chartType?: ChartType; // Type of visualization for this series (line, bar, area)
}

export interface WidgetConfig {
  id: string;
  title?: string;
  metricId: string; // Legacy: single metric (for backward compatibility)
  metricIds?: MetricSeries[]; // New: multiple metrics/series support
  
  chartType: ChartType;

  // Data configuration
  dimensions?: string[];
  aggregation?: string;
  filters?: Record<string, any>;

  // Visualization configuration
  chartConfig?: ChartConfig;

  // Layout
  gridPosition?: GridPosition;

  // Real-time
  realtime?: boolean;
  refreshInterval?: number;
}

export interface DashboardConfig {
  id: string;
  name: string;
  description?: string;
  widgets: WidgetConfig[];

  // Global filters applied to all widgets
  globalFilters?: Record<string, any>;

  // Layout configuration
  layout?: LayoutMode;

  // Metadata
  createdAt?: string;
  updatedAt?: string;
  createdBy?: string;
}

export interface SavedDashboard extends DashboardConfig {
  userId: string;
  isPublic: boolean;
  sharedWith?: string[];
}
