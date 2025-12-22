import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { semanticLayerService } from '../services/semanticLayerService';
import { SemanticFilters, MetricResult, MetricDefinition } from '../types';
import { getMetric } from '../registry';
import { useAuth } from '@/contexts/AuthContext';

export interface UseMetricOptions {
  realtime?: boolean;
  refreshInterval?: number;
  enabled?: boolean;
}

export interface UseMetricResult {
  data: MetricResult[] | undefined;
  isLoading: boolean;
  error: Error | null;
  metadata: MetricDefinition | undefined;
  refetch: () => void;
}

/**
 * Hook to consume semantic layer metrics with real-time support
 *
 * @param metricId - ID of the metric to query
 * @param filters - Filters to apply to the metric query
 * @param options - Additional options (realtime, refresh interval, etc.)
 *
 * @example
 * ```tsx
 * const { data, isLoading, metadata } = useMetric(
 *   'forecast_accuracy',
 *   { product_ids: ['PROD-001'], date_from: '2024-01-01' },
 *   { realtime: true }
 * );
 * ```
 */
export function useMetric(
  metricId: string,
  filters: SemanticFilters = {},
  options: UseMetricOptions = {}
): UseMetricResult {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [customMetric, setCustomMetric] = useState<MetricDefinition | null>(null);
  const [isLoadingCustom, setIsLoadingCustom] = useState(false);

  // Check if metricId looks like a UUID (has dashes and correct length)
  const isUUID = metricId.includes('-') && metricId.length > 20;

  // Only try predefined if NOT a UUID
  let metric = isUUID ? null : getMetric(metricId);

  // If UUID, load custom metric
  useEffect(() => {
    if (isUUID && user?.id) {
      setIsLoadingCustom(true);
      const loadCustomMetric = async () => {
        console.log('[useMetric] Loading custom metric from DB:', metricId);

        const { data, error } = await supabase
          .schema('m8_schema' as any)
          .from('custom_metrics' as any)
          .select('*')
          .eq('id', metricId)
          .single();

        if (error) {
          console.error('[useMetric] Error loading custom metric:', error);
          setIsLoadingCustom(false);
          return;
        }

        if (data) {
          console.log('[useMetric] Custom metric data loaded:', data.metric_name);

          // Convert custom metric to MetricDefinition format
          const customMetricDef: MetricDefinition = {
            id: data.id,
            name: data.metric_name,
            description: data.metric_description || '',
            category: data.category || 'Custom',
            type: data.metric_definition.type || 'count',
            query: (filters: SemanticFilters) => {
              // Build dynamic WHERE clause from filters
              const dynamicConditions: string[] = [];
              const timeColumn = data.metric_definition.time_column || 'time_bucket';

              if (filters.product_ids && filters.product_ids.length > 0) {
                const productList = filters.product_ids.map((id: string) => `'${id}'`).join(',');
                dynamicConditions.push(`product_id IN (${productList})`);
              }

              if (filters.location_ids && filters.location_ids.length > 0) {
                const locationList = filters.location_ids.map((id: string) => `'${id}'`).join(',');
                dynamicConditions.push(`location_node_id IN (${locationList})`);
              }

              if (filters.customer_ids && filters.customer_ids.length > 0) {
                const customerList = filters.customer_ids.map((id: string) => `'${id}'`).join(',');
                dynamicConditions.push(`customer_node_id IN (${customerList})`);
              }

              if (filters.date_from) {
                dynamicConditions.push(`${timeColumn} >= '${filters.date_from}'`);
              }

              if (filters.date_to) {
                dynamicConditions.push(`${timeColumn} <= '${filters.date_to}'`);
              }

              // Combine static WHERE with dynamic filters
              let whereClause = '';
              const staticWhere = data.metric_definition.where_clause?.trim();

              if (staticWhere && dynamicConditions.length > 0) {
                whereClause = `(${staticWhere}) AND ${dynamicConditions.join(' AND ')}`;
              } else if (staticWhere) {
                whereClause = staticWhere;
              } else if (dynamicConditions.length > 0) {
                whereClause = dynamicConditions.join(' AND ');
              }

              console.log('[CustomMetric] Building query with filters:', filters);
              console.log('[CustomMetric] WHERE clause:', whereClause);

              return {
                table: data.metric_definition.table_name,
                select: data.metric_definition.select_clause,
                where: whereClause,
                groupBy: data.metric_definition.group_by ? data.metric_definition.group_by.split(',').map((s: string) => s.trim()) : [],
                timeColumn: data.metric_definition.time_column
              };
            },
            format: (value: number) => {
              // Handle null/undefined/NaN values
              if (value === null || value === undefined || isNaN(value)) {
                return '0';
              }
              
              const decimals = data.metric_definition.format_decimals || 0;
              switch (data.metric_definition.format_type) {
                case 'currency':
                  return `$${value.toLocaleString('es-MX', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}`;
                case 'percentage':
                  return `${value.toFixed(decimals)}%`;
                default:
                  return value.toLocaleString('es-MX', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
              }
            },
            dimensions: data.metric_definition.dimensions || [],
            realtime: data.metric_definition.realtime
          };
          setCustomMetric(customMetricDef);
        }
        setIsLoadingCustom(false);
      };
      loadCustomMetric();
    }
  }, [metricId, user?.id, isUUID]);

  // Use custom metric if it's a UUID
  if (isUUID && customMetric) {
    metric = customMetric;
  }

  // Determine if realtime should be enabled
  const realtimeEnabled = options.realtime && metric?.realtime?.enabled;

  // Use the metric's default refresh interval if not provided
  const refreshInterval = realtimeEnabled
    ? options.refreshInterval || metric?.realtime?.refreshInterval
    : false;

  // Log metric loading
  console.log('[useMetric] Loading metric:', metricId);
  console.log('[useMetric] Is UUID:', isUUID);
  console.log('[useMetric] Metric source:', isUUID ? 'CUSTOM' : 'PREDEFINED');
  console.log('[useMetric] Metric loaded:', metric?.name || 'NOT LOADED');
  console.log('[useMetric] Loading custom:', isLoadingCustom);

  // Query key for caching
  const queryKey = ['metric', metricId, filters];

  // Fetch metric data
  const { data, error, isLoading, refetch } = useQuery({
    queryKey,
    queryFn: async () => {
      if (!metric) {
        console.error('[useMetric] No metric definition found for:', metricId);
        throw new Error(`Metric not found: ${metricId}`);
      }

      console.log('[useMetric] Executing metric:', metricId);
      console.log('[useMetric] Using metric definition:', metric.name);
      console.log('[useMetric] Metric category:', metric.category);
      console.log('[useMetric] Calling executeMetricWithDefinition...');

      try {
        const result = await semanticLayerService.executeMetricWithDefinition(metric, filters);
        console.log('[useMetric] Result received:', result?.length, 'rows');
        return result;
      } catch (err: any) {
        console.error('[useMetric] Error executing metric:', err);
        console.error('[useMetric] Error message:', err.message);
        console.error('[useMetric] Error stack:', err.stack);
        throw err;
      }
    },
    enabled: options.enabled !== false && (isUUID ? !!customMetric : !!metric) && !isLoadingCustom,
    refetchInterval: refreshInterval,
    staleTime: realtimeEnabled ? 0 : 30 * 60 * 1000, // 30 minutes if not realtime (increased from 5)
    gcTime: 60 * 60 * 1000, // Keep in cache for 1 hour (formerly cacheTime)
  });

  // Setup Supabase real-time subscription
  useEffect(() => {
    if (!realtimeEnabled || !metric?.realtime) return;

    const subscribeTable = metric.realtime.subscribeTable;
    const channelName = `metric_${metricId}_${Date.now()}`;

    console.log(`[useMetric] Setting up realtime subscription for ${metricId} on table ${subscribeTable}`);

    // Build filter string for subscription
    const filterString = buildSubscriptionFilter(filters);

    const channel = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'm8_schema',
          table: subscribeTable,
          filter: filterString || undefined,
        },
        (payload) => {
          console.log(`[useMetric] Received realtime update for ${metricId}:`, payload);

          // Invalidate and refetch the query
          queryClient.invalidateQueries({ queryKey });
        }
      )
      .subscribe((status) => {
        console.log(`[useMetric] Subscription status for ${metricId}:`, status);
      });

    // Cleanup subscription on unmount
    return () => {
      console.log(`[useMetric] Cleaning up subscription for ${metricId}`);
      channel.unsubscribe();
    };
  }, [metricId, JSON.stringify(filters), realtimeEnabled, queryClient]);

  return {
    data,
    isLoading,
    error: error as Error | null,
    metadata: metric,
    refetch,
  };
}

/**
 * Build filter string for Supabase subscription
 */
function buildSubscriptionFilter(filters: SemanticFilters): string | null {
  const conditions: string[] = [];

  if (filters.product_ids && filters.product_ids.length === 1) {
    conditions.push(`product_id=eq.${filters.product_ids[0]}`);
  }

  if (filters.customer_ids && filters.customer_ids.length === 1) {
    conditions.push(`customer_node_id=eq.${filters.customer_ids[0]}`);
  }

  if (filters.location_ids && filters.location_ids.length === 1) {
    conditions.push(`location_node_id=eq.${filters.location_ids[0]}`);
  }

  // Note: Supabase realtime filters are limited
  // For complex filters, you may need to filter client-side

  return conditions.length > 0 ? conditions.join(',') : null;
}
