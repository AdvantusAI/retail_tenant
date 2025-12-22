import { supabase } from '@/integrations/supabase/client';
import { MetricDefinition, SemanticFilters, QueryDefinition, MetricResult } from '../types';
import { getMetric } from '../registry';

/**
 * Safe format function that handles null/undefined values
 */
function safeFormat(formatFn: (value: number) => string, value: number | null | undefined): string {
  if (value === null || value === undefined || isNaN(value)) {
    return '0';
  }
  try {
    return formatFn(value);
  } catch (error) {
    console.error('[SemanticLayerService] Error formatting value:', value, error);
    return '0';
  }
}

export class SemanticLayerService {
  /**
   * Execute a metric query with metric definition
   */
  async executeMetricWithDefinition(
    metric: MetricDefinition,
    filters: SemanticFilters = {}
  ): Promise<MetricResult[]> {
    console.log('[SemanticLayerService] Executing metric with definition:', metric.name);

    const queryDef = metric.query(filters);
    const results = await this.executeQuery(queryDef);

    console.log('[SemanticLayerService] Raw results before formatting:', results.slice(0, 3));

    // Format results
    const formatted = results.map(row => {
      // Normalize the date field - use timeColumn or common date fields
      const timeColumn = queryDef.timeColumn || 'time_bucket';
      const dateValue = row[timeColumn] || row.postdate || row.period_date || row.date || row.time_bucket;

      // Handle null/undefined values
      // Try to find the value column - it might be named differently
      // Check common column names for metrics
      let value = row.value;
      
      // If 'value' doesn't exist or is null/undefined, try other common column names
      if (value === null || value === undefined) {
        value = row.amount ?? 
                row.total ?? 
                row.sum ?? 
                row.quantity ?? 
                row.count ?? 
                row.volume ?? 
                row.sales ?? 
                row.revenue ??
                // Fallback: find first numeric column that's not a date/dimension
                (Object.entries(row).find(([k, v]) => {
                  if (typeof v !== 'number' || v === null || v === undefined) return false;
                  // Skip common date/dimension columns
                  const skipColumns = ['date', 'time_bucket', 'timestamp', 'postdate', 'period_date', 'product_id', 'location_node_id', 'customer_node_id'];
                  return !skipColumns.includes(k.toLowerCase());
                })?.[1] as number) ?? 
                0;
      }
      
      const formattedValue = safeFormat(metric.format, value);

      return {
        value: value,
        formattedValue: formattedValue,
        dimensions: this.extractDimensions(row),
        timestamp: dateValue,
        // Add normalized 'date' field for charts
        date: dateValue,
        // Keep all original fields
        ...row
      };
    });

    console.log('[SemanticLayerService] Formatted results:', formatted.slice(0, 3));

    return formatted;
  }

  /**
   * Execute a metric query by ID (legacy, looks up in registry)
   */
  async executeMetric(
    metricId: string,
    filters: SemanticFilters = {}
  ): Promise<MetricResult[]> {
    const metric = getMetric(metricId);

    if (!metric) {
      console.error('[SemanticLayerService] Metric not found in registry:', metricId);
      throw new Error(`Metric not found: ${metricId}`);
    }

    return this.executeMetricWithDefinition(metric, filters);
  }

  /**
   * Execute a raw query definition
   */
  private async executeQuery(queryDef: QueryDefinition): Promise<any[]> {
    try {
      // Check if query has aggregations or complex operations
      const selectClause = queryDef.select.trim().toUpperCase();
      const hasAggregation =
        selectClause.includes('AVG(') ||
        selectClause.includes('SUM(') ||
        selectClause.includes('COUNT(') ||
        selectClause.includes('MIN(') ||
        selectClause.includes('MAX(') ||
        queryDef.groupBy && queryDef.groupBy.length > 0 ||
        queryDef.joins && queryDef.joins.length > 0;

      // Apply default limit if not specified (important for performance)
      // For aggregated queries, limit to 1000 rows by default
      // For simple queries, limit to 10000 rows by default
      if (!queryDef.limit) {
        if (hasAggregation || queryDef.groupBy?.length) {
          queryDef.limit = 1000; // Reasonable limit for aggregated data
          console.log('[SemanticLayerService] Applied default limit of 1000 for aggregated query');
        } else {
          queryDef.limit = 10000; // Higher limit for simple queries
          console.log('[SemanticLayerService] Applied default limit of 10000 for simple query');
        }
      }

      // Use RPC for complex queries
      if (hasAggregation) {
        console.log('[SemanticLayerService] Using RPC for complex query');
        return await this.executeRawSQL(queryDef);
      }

      // Build basic Supabase query for simple queries
      console.log('[SemanticLayerService] Using Supabase client for simple query');
      let query = supabase
        .schema('m8_schema' as any)
        .from(queryDef.table as any)
        .select(queryDef.select.trim());

      // Apply WHERE clause
      if (queryDef.where) {
        const filters = this.parseWhereClause(queryDef.where);
        filters.forEach(filter => {
          query = query.filter(filter.column, filter.operator, filter.value);
        });
      }

      // Apply ORDER BY
      if (queryDef.orderBy && queryDef.orderBy.length > 0) {
        queryDef.orderBy.forEach(order => {
          const [column, direction] = order.split(' ');
          query = query.order(column, { ascending: direction !== 'DESC' });
        });
      }

      // Apply LIMIT
      if (queryDef.limit) {
        query = query.limit(queryDef.limit);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Query error:', error);
        throw new Error(`Query execution failed: ${error.message}`);
      }

      return data || [];
    } catch (error) {
      console.error('SemanticLayerService error:', error);
      throw error;
    }
  }

  /**
   * Execute raw SQL using Supabase RPC
   * This requires creating a database function
   */
  private async executeRawSQL(queryDef: QueryDefinition): Promise<any[]> {
    const sql = this.buildSQL(queryDef);

    console.log('[SemanticLayerService] Executing SQL via RPC:', sql);

    const { data, error } = await (supabase as any).schema('m8_schema').rpc('execute_semantic_query' as any, {
      query_sql: sql
    });

    if (error) {
      console.error('[SemanticLayerService] Raw SQL error:', error);
      throw new Error(`Raw SQL execution failed: ${error.message}`);
    }

    console.log('[SemanticLayerService] RPC returned data:', data);
    console.log('[SemanticLayerService] Data type:', typeof data);
    console.log('[SemanticLayerService] Data length:', data?.length);

    // The RPC returns an array of JSONB objects
    // Each row is in the 'result' field
    if (data && Array.isArray(data)) {
      const parsedData = data.map((row: any) => {
        // If row has a 'result' field, extract it
        if (row.result) {
          return typeof row.result === 'string' ? JSON.parse(row.result) : row.result;
        }
        return row;
      });

      console.log('[SemanticLayerService] Parsed data:', parsedData);
      return parsedData;
    }

    return data || [];
  }

  /**
   * Build complete SQL query from QueryDefinition
   */
  private buildSQL(queryDef: QueryDefinition): string {
    let sql = `SELECT ${queryDef.select} FROM m8_schema.${queryDef.table}`;

    // Add joins
    if (queryDef.joins) {
      queryDef.joins.forEach(join => {
        sql += ` ${join.type} JOIN m8_schema.${join.table} ON ${join.on}`;
      });
    }

    // Add WHERE clause
    if (queryDef.where && queryDef.where.trim().length > 0) {
      sql += ` WHERE ${queryDef.where}`;
      console.log('[buildSQL] Added WHERE clause:', queryDef.where);
    } else {
      console.log('[buildSQL] No WHERE clause (empty or undefined)');
    }

    // Add GROUP BY
    if (queryDef.groupBy && queryDef.groupBy.length > 0) {
      sql += ` GROUP BY ${queryDef.groupBy.join(', ')}`;
    }

    // Add ORDER BY
    if (queryDef.orderBy && queryDef.orderBy.length > 0) {
      sql += ` ORDER BY ${queryDef.orderBy.join(', ')}`;
    }

    // Add LIMIT
    if (queryDef.limit) {
      sql += ` LIMIT ${queryDef.limit}`;
    }

    console.log('[buildSQL] Final SQL:', sql);

    return sql;
  }

  /**
   * Parse WHERE clause into Supabase filters
   * Simplified parser for basic conditions
   */
  private parseWhereClause(whereClause: string): Array<{ column: string; operator: string; value: any }> {
    const filters: Array<{ column: string; operator: string; value: any }> = [];

    // Split by AND (simplified - doesn't handle OR)
    const conditions = whereClause.split(' AND ');

    conditions.forEach(condition => {
      const trimmed = condition.trim();

      // Handle IN clause
      if (trimmed.includes(' IN ')) {
        const [column, values] = trimmed.split(' IN ');
        const valueList = values
          .replace(/\(|\)/g, '')
          .split(',')
          .map(v => v.trim().replace(/'/g, ''));
        filters.push({ column: column.trim(), operator: 'in', value: valueList });
      }
      // Handle >= operator
      else if (trimmed.includes('>=')) {
        const [column, value] = trimmed.split('>=');
        filters.push({ column: column.trim(), operator: 'gte', value: value.trim().replace(/'/g, '') });
      }
      // Handle <= operator
      else if (trimmed.includes('<=')) {
        const [column, value] = trimmed.split('<=');
        filters.push({ column: column.trim(), operator: 'lte', value: value.trim().replace(/'/g, '') });
      }
      // Handle = operator
      else if (trimmed.includes('=')) {
        const [column, value] = trimmed.split('=');
        filters.push({ column: column.trim(), operator: 'eq', value: value.trim().replace(/'/g, '') });
      }
    });

    return filters;
  }

  /**
   * Extract dimension values from result row
   */
  private extractDimensions(row: any): Record<string, any> {
    const dimensions: Record<string, any> = {};

    // Extract common dimension columns
    if (row.product_id) dimensions.product_id = row.product_id;
    if (row.customer_node_id) dimensions.customer_node_id = row.customer_node_id;
    if (row.location_node_id) dimensions.location_node_id = row.location_node_id;
    if (row.supplier_id) dimensions.supplier_id = row.supplier_id;

    // Extract time dimensions
    if (row.postdate) dimensions.date = row.postdate;
    if (row.period_date) dimensions.date = row.period_date;

    return dimensions;
  }

  /**
   * Get metric metadata
   */
  getMetricMetadata(metricId: string): MetricDefinition | undefined {
    return getMetric(metricId);
  }
}

// Singleton instance
export const semanticLayerService = new SemanticLayerService();
