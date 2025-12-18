export type MetricType = 'percentage' | 'ratio' | 'count' | 'sum' | 'average' | 'currency';

export type AggregationType = 'sum' | 'avg' | 'min' | 'max' | 'count';

export interface SemanticFilters {
  product_ids?: string[];
  customer_ids?: string[];
  location_ids?: string[];
  date_from?: string;
  date_to?: string;
  [key: string]: any;
}

export interface QueryDefinition {
  table: string;
  select: string;
  joins?: Array<{
    table: string;
    on: string;
    type: 'LEFT' | 'RIGHT' | 'INNER';
  }>;
  where?: string;
  groupBy?: string[];
  orderBy?: string[];
  limit?: number;
  timeColumn?: string;
}

export interface RealtimeConfig {
  enabled: boolean;
  subscribeTable: string;
  refreshInterval?: number; // milliseconds
  filter?: string;
}

export interface MetricDefinition {
  id: string;
  name: string;
  description: string;
  category: string;
  type: MetricType;

  // Query builder function
  query: (filters: SemanticFilters) => QueryDefinition;

  // Display formatting
  format: (value: number) => string;

  // Applicable dimensions
  dimensions: string[];

  // Real-time configuration
  realtime?: RealtimeConfig;

  // Optional metadata
  unit?: string;
  decimals?: number;
  prefix?: string;
  suffix?: string;
}

export interface MetricResult {
  value: number;
  formattedValue: string;
  dimensions?: Record<string, any>;
  timestamp?: string;
}
