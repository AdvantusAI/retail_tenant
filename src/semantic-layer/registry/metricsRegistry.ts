import { MetricDefinition, SemanticFilters, QueryDefinition } from '../types';

// Helper to build WHERE clause from filters
function buildWhereClause(filters: SemanticFilters, timeColumn: string = 'time_bucket', tableAlias: string = ''): string {
  const conditions: string[] = [];
  const prefix = tableAlias ? `${tableAlias}.` : '';

  console.log('[buildWhereClause] Building WHERE with filters:', filters);

  if (filters.product_ids && filters.product_ids.length > 0) {
    const productList = filters.product_ids.map(id => `'${id}'`).join(',');
    conditions.push(`${prefix}product_id IN (${productList})`);
    console.log('[buildWhereClause] Added product filter:', productList);
  }

  if (filters.customer_ids && filters.customer_ids.length > 0) {
    const customerList = filters.customer_ids.map(id => `'${id}'`).join(',');
    conditions.push(`${prefix}customer_node_id IN (${customerList})`);
    console.log('[buildWhereClause] Added customer filter');
  }

  if (filters.location_ids && filters.location_ids.length > 0) {
    const locationList = filters.location_ids.map(id => `'${id}'`).join(',');
    conditions.push(`${prefix}location_node_id IN (${locationList})`);
    console.log('[buildWhereClause] Added location filter');
  }

  if (filters.date_from) {
    conditions.push(`${prefix}${timeColumn} >= '${filters.date_from}'`);
    console.log('[buildWhereClause] Added date_from filter:', filters.date_from);
  }

  if (filters.date_to) {
    conditions.push(`${prefix}${timeColumn} <= '${filters.date_to}'`);
    console.log('[buildWhereClause] Added date_to filter:', filters.date_to);
  }

  const whereClause = conditions.length > 0 ? conditions.join(' AND ') : '';
  console.log('[buildWhereClause] Final WHERE clause:', whereClause);

  return whereClause;
}

export const metricsRegistry: Record<string, MetricDefinition> = {
  // 1. Forecast Accuracy (UPDATED: uses forecast_snapshots)
  forecast_accuracy: {
    id: 'forecast_accuracy',
    name: 'Forecast Value',
    description: 'Valor promedio del forecast',
    category: 'Demand Planning',
    type: 'average',

    query: (filters: SemanticFilters): QueryDefinition => ({
      table: 'forecast_snapshots',
      select: `
        product_id,
        location_node_id,
        time_bucket,
        AVG(COALESCE(forecast_value, 0)) as value
      `,
      groupBy: ['product_id', 'location_node_id', 'time_bucket'],
      where: buildWhereClause(filters, 'time_bucket'),
      orderBy: ['time_bucket DESC'],
      timeColumn: 'time_bucket',
      limit: 1000 // Limit to prevent excessive data retrieval
    }),

    format: (value: number) => {
      if (value === null || value === undefined || isNaN(value)) return '0';
      return value.toLocaleString('es-MX', { maximumFractionDigits: 1 });
    },
    dimensions: ['product', 'location', 'time'],

    realtime: {
      enabled: true,
      subscribeTable: 'forecast_snapshots',
      refreshInterval: 60000 // 1 minute
    },

    unit: 'units',
    decimals: 1
  },

  // 2. Inventory Turnover
  inventory_turnover: {
    id: 'inventory_turnover',
    name: 'Inventory Turnover',
    description: 'Rotación de inventario - veces que el inventario se vende en un período',
    category: 'Inventory Management',
    type: 'ratio',

    query: (filters: SemanticFilters): QueryDefinition => {
      const whereClause = buildWhereClause(filters);

      return {
        table: 'current_inventory ci',
        select: `
          ci.location_node_id,
          ci.product_id,
          CASE
            WHEN AVG(ci.quantity_on_hand) > 0
            THEN SUM(dh.demand_quantity) / NULLIF(AVG(ci.quantity_on_hand), 0)
            ELSE 0
          END as value
        `,
        joins: [
          {
            table: 'demand_history dh',
            on: 'dh.product_id = ci.product_id',
            type: 'LEFT'
          }
        ],
        groupBy: ['ci.location_node_id', 'ci.product_id'],
        where: whereClause,
        limit: 1000 // Limit to prevent excessive data retrieval
      };
    },

    format: (value: number) => {
      if (value === null || value === undefined || isNaN(value)) return '0.00';
      return value.toFixed(2);
    },
    dimensions: ['product', 'location', 'time'],

    realtime: {
      enabled: true,
      subscribeTable: 'current_inventory',
      refreshInterval: 120000 // 2 minutes
    },

    decimals: 2
  },

  // 3. Total Demand (UPDATED: uses forecast_snapshots with correct columns)
  total_demand: {
    id: 'total_demand',
    name: 'Total Forecast',
    description: 'Suma total de forecast en unidades',
    category: 'Demand Planning',
    type: 'sum',

    query: (filters: SemanticFilters): QueryDefinition => ({
      table: 'forecast_snapshots',
      select: `
        product_id,
        location_node_id,
        time_bucket,
        SUM(COALESCE(forecast_value, 0)) as value
      `,
      groupBy: ['product_id', 'location_node_id', 'time_bucket'],
      where: buildWhereClause(filters, 'time_bucket'),
      orderBy: ['time_bucket DESC'],
      timeColumn: 'time_bucket',
      limit: 1000 // Limit to prevent excessive data retrieval
    }),

    format: (value: number) => {
      if (value === null || value === undefined || isNaN(value)) return '0';
      return value.toLocaleString('es-MX', { maximumFractionDigits: 0 });
    },
    dimensions: ['product', 'location', 'time'],

    realtime: {
      enabled: true,
      subscribeTable: 'forecast_snapshots',
      refreshInterval: 300000 // 5 minutes
    },

    unit: 'units',
    decimals: 0
  },

  // 4. Fill Rate (UPDATED: uses forecast_snapshots with correct columns)
  fill_rate: {
    id: 'fill_rate',
    name: 'Fill Rate',
    description: 'Promedio de forecast por período',
    category: 'Demand Planning',
    type: 'average',

    query: (filters: SemanticFilters): QueryDefinition => ({
      table: 'forecast_snapshots fs',
      select: `
        fs.product_id,
        fs.location_node_id,
        fs.time_bucket,
        AVG(COALESCE(fs.forecast_value, 0)) as value
      `,
      groupBy: ['fs.product_id', 'fs.location_node_id', 'fs.time_bucket'],
      where: buildWhereClause(filters, 'time_bucket'),
      orderBy: ['fs.time_bucket DESC'],
      timeColumn: 'time_bucket',
      limit: 1000 // Limit to prevent excessive data retrieval
    }),

    format: (value: number) => {
      if (value === null || value === undefined || isNaN(value)) return '0';
      return value.toLocaleString('es-MX', { maximumFractionDigits: 1 });
    },
    dimensions: ['product', 'location', 'time'],

    realtime: {
      enabled: true,
      subscribeTable: 'forecast_snapshots',
      refreshInterval: 180000 // 3 minutes
    },

    unit: 'units',
    decimals: 1
  },

  // 5. Safety Stock Coverage
  safety_stock_coverage: {
    id: 'safety_stock_coverage',
    name: 'Safety Stock Coverage',
    description: 'Días de cobertura del stock de seguridad',
    category: 'Inventory Management',
    type: 'ratio',

    query: (filters: SemanticFilters): QueryDefinition => {
      const whereClause = buildWhereClause(filters);

      return {
        table: 'current_inventory ci',
        select: `
          ci.product_id,
          ci.location_node_id,
          CASE
            WHEN AVG(dh.demand_quantity) > 0
            THEN (ci.quantity_on_hand / NULLIF(AVG(dh.demand_quantity), 0))
            ELSE 0
          END as value
        `,
        joins: [
          {
            table: 'demand_history dh',
            on: 'dh.product_id = ci.product_id',
            type: 'LEFT'
          }
        ],
        groupBy: ['ci.product_id', 'ci.location_node_id', 'ci.quantity_on_hand'],
        where: whereClause,
        limit: 1000 // Limit to prevent excessive data retrieval
      };
    },

    format: (value: number) => {
      if (value === null || value === undefined || isNaN(value)) return '0.0 días';
      return `${value.toFixed(1)} días`;
    },
    dimensions: ['product', 'location'],

    realtime: {
      enabled: true,
      subscribeTable: 'current_inventory',
      refreshInterval: 300000 // 5 minutes
    },

    unit: 'days',
    decimals: 1,
    suffix: ' días'
  }
};

// Helper functions
export function getMetric(metricId: string): MetricDefinition | undefined {
  return metricsRegistry[metricId];
}

export function getAllMetrics(): MetricDefinition[] {
  return Object.values(metricsRegistry);
}

export function getMetricsByCategory(category: string): MetricDefinition[] {
  return Object.values(metricsRegistry).filter(
    metric => metric.category === category
  );
}

export function getMetricCategories(): string[] {
  const categories = new Set(
    Object.values(metricsRegistry).map(m => m.category)
  );
  return Array.from(categories);
}

export function searchMetrics(query: string): MetricDefinition[] {
  const lowerQuery = query.toLowerCase();
  return Object.values(metricsRegistry).filter(
    metric =>
      metric.name.toLowerCase().includes(lowerQuery) ||
      metric.description.toLowerCase().includes(lowerQuery)
  );
}
