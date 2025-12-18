/**
 * Chatbot Data Fetcher Service
 * Fetches relevant data from Supabase m8_schema based on prompt type
 *
 * CRITICAL: ALL data MUST be fetched from the database - NO hardcoded data
 * Uses m8_schema.forecast_snapshots for forecast data
 * Uses m8_schema.demand_history for actual demand data
 */

import { supabase } from '@/integrations/supabase/client';
import { PromptType, ChatbotContext, DataFetchResult } from '@/types/chatbot';

const MAX_RECORDS = 500; // Limit to prevent context overflow
const DEFAULT_TIME_WINDOW_MONTHS = 12;

/**
 * Fetch relevant data based on prompt type and context
 */
export async function fetchDataForPrompt(
  promptType: PromptType,
  context: ChatbotContext
): Promise<DataFetchResult> {
  switch (promptType) {
    case PromptType.DEMAND_SPIKE_ANALYSIS:
      return await fetchDemandSpikeData(context);
    case PromptType.DATA_CLEANING:
      return await fetchDataCleaningData(context);
    case PromptType.FORECAST_BIAS_DETECTION:
      return await fetchForecastBiasData(context);
    case PromptType.SKU_SEGMENTATION:
      return await fetchSkuSegmentationData(context);
    case PromptType.FORECAST_IMPROVEMENT:
      return await fetchForecastImprovementData(context);
    case PromptType.BUSINESS_STORYTELLING:
      return await fetchBusinessStoryData(context);
    case PromptType.SALES_INPUT_VALIDATION:
      return await fetchSalesInputData(context);
    case PromptType.DEMAND_SCENARIOS:
      return await fetchDemandScenarioData(context);
    case PromptType.DEMAND_REVIEW_SLIDES:
      return await fetchDemandReviewData(context);
    case PromptType.FORECAST_ERROR_DIAGNOSIS:
      return await fetchForecastErrorData(context);
    default:
      return {
        data: null,
        summary: 'No data required for this query type.',
        sources: [],
        recordCount: 0
      };
  }
}

/**
 * 1. DEMAND SPIKE ANALYSIS
 * Fetch demand history to identify spikes and drops
 */
async function fetchDemandSpikeData(context: ChatbotContext): Promise<DataFetchResult> {
  try {
    let query = supabase
      .schema('m8_schema')
      .from('demand_history')
      .select('postdate, demand_quantity, product_id, location_node_id')
      .order('postdate', { ascending: true })
      .limit(MAX_RECORDS);

    if (context.productId) {
      query = query.eq('product_id', context.productId);
    }
    if (context.locationId) {
      query = query.eq('location_node_id', context.locationId);
    }

    const { data, error } = await query;

    if (error) throw error;

    // Calculate statistics
    const demands = data?.map(d => d.demand_quantity || 0) || [];
    const avg = demands.reduce((a, b) => a + b, 0) / (demands.length || 1);
    const stdDev = Math.sqrt(demands.reduce((sq, n) => sq + Math.pow(n - avg, 2), 0) / (demands.length || 1));

    const formattedData = formatAsMarkdownTable(data || [], ['postdate', 'demand_quantity', 'product_id']);

    return {
      data,
      summary: `Analizando ${data?.length || 0} registros de demanda. Promedio: ${avg.toFixed(1)}, Desv. Est.: ${stdDev.toFixed(1)}.\n\n${formattedData}`,
      sources: ['demand_history'],
      recordCount: data?.length || 0
    };
  } catch (error) {
    console.error('[DataFetcher] Error fetching demand spike data:', error);
    throw error;
  }
}

/**
 * 2. DATA CLEANING
 * Fetch raw data to identify outliers and missing values
 */
async function fetchDataCleaningData(context: ChatbotContext): Promise<DataFetchResult> {
  try {
    let query = supabase
      .schema('m8_schema')
      .from('demand_history')
      .select('postdate, demand_quantity, product_id')
      .order('postdate', { ascending: true })
      .limit(MAX_RECORDS);

    if (context.productId) {
      query = query.eq('product_id', context.productId);
    }

    const { data, error } = await query;

    if (error) throw error;

    // Identify outliers and missing values
    const demands = data?.map(d => d.demand_quantity) || [];
    const nullCount = demands.filter(d => d === null || d === undefined).length;

    const formattedData = formatAsMarkdownTable(data || [], ['postdate', 'demand_quantity', 'product_id']);

    return {
      data,
      summary: `Datos brutos: ${data?.length || 0} registros. Valores nulos: ${nullCount}.\n\n${formattedData}`,
      sources: ['demand_history'],
      recordCount: data?.length || 0
    };
  } catch (error) {
    console.error('[DataFetcher] Error fetching data cleaning data:', error);
    throw error;
  }
}

/**
 * 3. FORECAST BIAS DETECTION
 * Compare forecast_snapshots with demand_history to calculate bias
 */
async function fetchForecastBiasData(context: ChatbotContext): Promise<DataFetchResult> {
  try {
    // Fetch forecasts
    let forecastQuery = supabase
      .schema('m8_schema')
      .from('forecast_snapshots')
      .select('time_bucket, forecast_value, product_id, location_node_id')
      .order('time_bucket', { ascending: true })
      .limit(MAX_RECORDS);

    if (context.productId) {
      forecastQuery = forecastQuery.eq('product_id', context.productId);
    }
    if (context.locationId) {
      forecastQuery = forecastQuery.eq('location_node_id', context.locationId);
    }

    // Fetch actuals
    let demandQuery = supabase
      .schema('m8_schema')
      .from('demand_history')
      .select('postdate, demand_quantity, product_id')
      .order('postdate', { ascending: true })
      .limit(MAX_RECORDS);

    if (context.productId) {
      demandQuery = demandQuery.eq('product_id', context.productId);
    }

    const [forecastResult, demandResult] = await Promise.all([
      forecastQuery,
      demandQuery
    ]);

    if (forecastResult.error) throw forecastResult.error;
    if (demandResult.error) throw demandResult.error;

    const forecasts = forecastResult.data || [];
    const actuals = demandResult.data || [];

    // Calculate bias metrics
    const forecastSum = forecasts.reduce((sum, f) => sum + (f.forecast_value || 0), 0);
    const actualSum = actuals.reduce((sum, a) => sum + (a.demand_quantity || 0), 0);
    const bias = forecastSum - actualSum;
    const biasPercent = actualSum > 0 ? ((bias / actualSum) * 100).toFixed(1) : 0;

    const forecastTable = formatAsMarkdownTable(forecasts, ['time_bucket', 'forecast_value', 'product_id']);
    const actualTable = formatAsMarkdownTable(actuals, ['postdate', 'demand_quantity', 'product_id']);

    return {
      data: { forecasts, actuals },
      summary: `Comparación Pronóstico vs Real:\n- Pronósticos: ${forecasts.length} registros, Total: ${forecastSum.toFixed(0)}\n- Reales: ${actuals.length} registros, Total: ${actualSum.toFixed(0)}\n- Sesgo: ${biasPercent}%\n\n## Pronósticos\n${forecastTable}\n\n## Datos Reales\n${actualTable}`,
      sources: ['forecast_snapshots', 'demand_history'],
      recordCount: forecasts.length + actuals.length
    };
  } catch (error) {
    console.error('[DataFetcher] Error fetching forecast bias data:', error);
    throw error;
  }
}

/**
 * 4. SKU SEGMENTATION
 * Fetch inventory and demand data for ABC-XYZ analysis
 */
async function fetchSkuSegmentationData(context: ChatbotContext): Promise<DataFetchResult> {
  try {
    // Fetch current inventory
    let inventoryQuery = supabase
      .schema('m8_schema')
      .from('current_inventory')
      .select('product_id, quantity_on_hand, location_node_id')
      .limit(MAX_RECORDS);

    if (context.productId) {
      inventoryQuery = inventoryQuery.eq('product_id', context.productId);
    }

    // Fetch demand history for volatility calculation
    let demandQuery = supabase
      .schema('m8_schema')
      .from('demand_history')
      .select('product_id, demand_quantity')
      .limit(MAX_RECORDS);

    if (context.productId) {
      demandQuery = demandQuery.eq('product_id', context.productId);
    }

    const [inventoryResult, demandResult] = await Promise.all([
      inventoryQuery,
      demandQuery
    ]);

    if (inventoryResult.error) throw inventoryResult.error;
    if (demandResult.error) throw demandResult.error;

    const inventory = inventoryResult.data || [];
    const demands = demandResult.data || [];

    const inventoryTable = formatAsMarkdownTable(inventory, ['product_id', 'quantity_on_hand']);
    const demandTable = formatAsMarkdownTable(demands.slice(0, 50), ['product_id', 'demand_quantity']);

    return {
      data: { inventory, demands },
      summary: `Datos para segmentación ABC-XYZ:\n- Inventario: ${inventory.length} SKUs\n- Demanda: ${demands.length} registros\n\n## Inventario\n${inventoryTable}\n\n## Demanda (muestra)\n${demandTable}`,
      sources: ['current_inventory', 'demand_history'],
      recordCount: inventory.length + demands.length
    };
  } catch (error) {
    console.error('[DataFetcher] Error fetching SKU segmentation data:', error);
    throw error;
  }
}

/**
 * 5. FORECAST IMPROVEMENT
 * Fetch forecast data for improvement analysis
 */
async function fetchForecastImprovementData(context: ChatbotContext): Promise<DataFetchResult> {
  try {
    let query = supabase
      .schema('m8_schema')
      .from('forecast_snapshots')
      .select('time_bucket, forecast_value, product_id, location_node_id')
      .order('time_bucket', { ascending: true })
      .limit(MAX_RECORDS);

    if (context.productId) {
      query = query.eq('product_id', context.productId);
    }

    const { data, error } = await query;

    if (error) throw error;

    const formattedData = formatAsMarkdownTable(data || [], ['time_bucket', 'forecast_value', 'product_id']);

    return {
      data,
      summary: `Datos de pronóstico para mejora: ${data?.length || 0} registros.\n\n${formattedData}`,
      sources: ['forecast_snapshots'],
      recordCount: data?.length || 0
    };
  } catch (error) {
    console.error('[DataFetcher] Error fetching forecast improvement data:', error);
    throw error;
  }
}

/**
 * 6. BUSINESS STORYTELLING
 * Aggregate data from multiple sources for narrative
 */
async function fetchBusinessStoryData(context: ChatbotContext): Promise<DataFetchResult> {
  try {
    // Fetch key metrics from multiple tables
    const queries = [
      supabase.schema('m8_schema').from('forecast_snapshots').select('*').limit(100),
      supabase.schema('m8_schema').from('demand_history').select('*').limit(100),
      supabase.schema('m8_schema').from('inventory_alerts').select('*').limit(50)
    ];

    const [forecastResult, demandResult, alertResult] = await Promise.all(queries);

    const forecasts = forecastResult.data || [];
    const demands = demandResult.data || [];
    const alerts = alertResult.data || [];

    return {
      data: { forecasts, demands, alerts },
      summary: `Datos agregados para narrativa:\n- Pronósticos: ${forecasts.length} registros\n- Demanda histórica: ${demands.length} registros\n- Alertas activas: ${alerts.length} registros`,
      sources: ['forecast_snapshots', 'demand_history', 'inventory_alerts'],
      recordCount: forecasts.length + demands.length + alerts.length
    };
  } catch (error) {
    console.error('[DataFetcher] Error fetching business story data:', error);
    throw error;
  }
}

/**
 * 7. SALES INPUT VALIDATION
 * Fetch commercial input from forecast_with_fitted_history
 */
async function fetchSalesInputData(context: ChatbotContext): Promise<DataFetchResult> {
  try {
    let query = supabase
      .schema('m8_schema')
      .from('forecast_with_fitted_history')
      .select('product_id, postdate, forecast, commercial_input, fitted_history')
      .order('postdate', { ascending: false })
      .limit(MAX_RECORDS);

    if (context.productId) {
      query = query.eq('product_id', context.productId);
    }

    const { data, error } = await query;

    if (error) throw error;

    const formattedData = formatAsMarkdownTable(data || [], ['postdate', 'forecast', 'commercial_input', 'fitted_history']);

    return {
      data,
      summary: `Validación de input comercial: ${data?.length || 0} registros.\n\n${formattedData}`,
      sources: ['forecast_with_fitted_history'],
      recordCount: data?.length || 0
    };
  } catch (error) {
    console.error('[DataFetcher] Error fetching sales input data:', error);
    throw error;
  }
}

/**
 * 8. DEMAND SCENARIOS
 * Fetch baseline forecast data for scenario modeling
 */
async function fetchDemandScenarioData(context: ChatbotContext): Promise<DataFetchResult> {
  try {
    let query = supabase
      .schema('m8_schema')
      .from('forecast_snapshots')
      .select('time_bucket, forecast_value, product_id, location_node_id')
      .order('time_bucket', { ascending: true })
      .limit(MAX_RECORDS);

    if (context.productId) {
      query = query.eq('product_id', context.productId);
    }

    const { data, error } = await query;

    if (error) throw error;

    const formattedData = formatAsMarkdownTable(data || [], ['time_bucket', 'forecast_value', 'product_id']);

    return {
      data,
      summary: `Datos base para escenarios: ${data?.length || 0} registros de pronóstico.\n\n${formattedData}`,
      sources: ['forecast_snapshots'],
      recordCount: data?.length || 0
    };
  } catch (error) {
    console.error('[DataFetcher] Error fetching demand scenario data:', error);
    throw error;
  }
}

/**
 * 9. DEMAND REVIEW SLIDES
 * Comprehensive data for demand review presentation
 */
async function fetchDemandReviewData(context: ChatbotContext): Promise<DataFetchResult> {
  try {
    // Fetch comprehensive data for review
    const queries = [
      supabase.schema('m8_schema').from('forecast_snapshots').select('*').limit(100),
      supabase.schema('m8_schema').from('demand_history').select('*').limit(100),
      supabase.schema('m8_schema').from('inventory_alerts').select('*').limit(50),
      supabase.schema('m8_schema').from('products').select('product_id, product_name').limit(100)
    ];

    const results = await Promise.all(queries);
    const [forecasts, demands, alerts, products] = results.map(r => r.data || []);

    return {
      data: { forecasts, demands, alerts, products },
      summary: `Datos para revisión de demanda:\n- Pronósticos: ${forecasts.length}\n- Histórico: ${demands.length}\n- Alertas: ${alerts.length}\n- Productos: ${products.length}`,
      sources: ['forecast_snapshots', 'demand_history', 'inventory_alerts', 'products'],
      recordCount: forecasts.length + demands.length + alerts.length + products.length
    };
  } catch (error) {
    console.error('[DataFetcher] Error fetching demand review data:', error);
    throw error;
  }
}

/**
 * 10. FORECAST ERROR DIAGNOSIS
 * Compare forecasts with actuals for error analysis
 */
async function fetchForecastErrorData(context: ChatbotContext): Promise<DataFetchResult> {
  try {
    // Same as bias detection but focused on error metrics
    return await fetchForecastBiasData(context);
  } catch (error) {
    console.error('[DataFetcher] Error fetching forecast error data:', error);
    throw error;
  }
}

/**
 * Helper: Format data as markdown table
 */
function formatAsMarkdownTable(data: any[], columns: string[], maxRows: number = 20): string {
  if (!data || data.length === 0) {
    return '*No hay datos disponibles*';
  }

  // Limit rows
  const limitedData = data.slice(0, maxRows);

  // Create header
  const header = '| ' + columns.join(' | ') + ' |';
  const separator = '|' + columns.map(() => '---').join('|') + '|';

  // Create rows
  const rows = limitedData.map(row => {
    const values = columns.map(col => {
      const value = row[col];
      if (value === null || value === undefined) return '-';
      if (typeof value === 'number') return value.toFixed(1);
      return String(value).substring(0, 30); // Truncate long strings
    });
    return '| ' + values.join(' | ') + ' |';
  });

  const table = [header, separator, ...rows].join('\n');

  if (data.length > maxRows) {
    return table + `\n\n*(Mostrando ${maxRows} de ${data.length} registros)*`;
  }

  return table;
}
