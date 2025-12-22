import { MetricDefinition, SemanticFilters, QueryDefinition } from '../types';

/**
 * Simple metrics that don't use aggregations
 * These should work with Supabase REST API directly
 */

function buildWhereClause(filters: SemanticFilters): string {
  const conditions: string[] = [];

  if (filters.product_ids && filters.product_ids.length > 0) {
    conditions.push(`product_id.in.(${filters.product_ids.join(',')})`);
  }

  if (filters.customer_ids && filters.customer_ids.length > 0) {
    conditions.push(`customer_node_id.in.(${filters.customer_ids.join(',')})`);
  }

  if (filters.date_from) {
    conditions.push(`postdate.gte.${filters.date_from}`);
  }

  if (filters.date_to) {
    conditions.push(`postdate.lte.${filters.date_to}`);
  }

  return conditions.join(',');
}

export const simpleMetricsRegistry: Record<string, MetricDefinition> = {
  // 1. Products Count (Simple)
  products_count: {
    id: 'products_count',
    name: 'Total Products',
    description: 'Número total de productos en el catálogo',
    category: 'Master Data',
    type: 'count',

    query: (filters: SemanticFilters): QueryDefinition => ({
      table: 'products',
      select: 'product_id, product_name',
      where: buildWhereClause(filters),
      orderBy: ['product_name']
    }),

    format: (value: number) => {
      if (value === null || value === undefined || isNaN(value)) return '0';
      return value.toLocaleString('es-MX');
    },
    dimensions: ['product'],

    realtime: {
      enabled: true,
      subscribeTable: 'products',
      refreshInterval: 300000
    }
  },

  // 2. Customers Count (Simple)
  customers_count: {
    id: 'customers_count',
    name: 'Total Customers',
    description: 'Número total de clientes',
    category: 'Master Data',
    type: 'count',

    query: (filters: SemanticFilters): QueryDefinition => ({
      table: 'customers',
      select: 'customer_id, customer_name',
      orderBy: ['customer_name']
    }),

    format: (value: number) => {
      if (value === null || value === undefined || isNaN(value)) return '0';
      return value.toLocaleString('es-MX');
    },
    dimensions: ['customer'],

    realtime: {
      enabled: true,
      subscribeTable: 'customers',
      refreshInterval: 300000
    }
  },

  // 3. Inventory Items (Simple - no aggregation)
  inventory_items: {
    id: 'inventory_items',
    name: 'Inventory Items',
    description: 'Items en inventario',
    category: 'Inventory Management',
    type: 'count',

    query: (filters: SemanticFilters): QueryDefinition => ({
      table: 'current_inventory',
      select: 'product_id, location_node_id, quantity_on_hand as value',
      where: buildWhereClause(filters),
      orderBy: ['quantity_on_hand.desc']
    }),

    format: (value: number) => {
      if (value === null || value === undefined || isNaN(value)) return '0';
      return value.toLocaleString('es-MX');
    },
    dimensions: ['product', 'location'],

    realtime: {
      enabled: true,
      subscribeTable: 'current_inventory',
      refreshInterval: 60000
    }
  }
};

// Export helper to get simple metric
export function getSimpleMetric(metricId: string): MetricDefinition | undefined {
  return simpleMetricsRegistry[metricId];
}

export function getAllSimpleMetrics(): MetricDefinition[] {
  return Object.values(simpleMetricsRegistry);
}
