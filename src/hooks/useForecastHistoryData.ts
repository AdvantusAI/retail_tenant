import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface ForecastHistoryData {
  product_id: string;
  postdate: string;
  forecast_ly: number | null;
  forecast: number | null;
  fitted_history: number | null;
  commercial_input: number | null;
  actual: number | null;
  sales_plan: number | null;
  demand_planner: number | null;
  upper_bound: number | null;
  lower_bound: number | null;
  node_code: string;
}

export const useForecastHistoryData = (
  selectedProductId?: string,
  selectedLocationId?: string
) => {
  return useQuery({
    queryKey: ['forecastHistory', selectedProductId, selectedLocationId],
    queryFn: async (): Promise<ForecastHistoryData[]> => {
      if (!selectedProductId || !selectedLocationId) {
        return [];
      }

      let query = (supabase as any)
        .schema('m8_schema')
        .from('forecast_with_fitted_history')
        .select(
          'product_id,postdate,forecast_ly,forecast,fitted_history,commercial_input,actual,sales_plan,demand_planner,upper_bound,lower_bound,node_code'
        )
        .eq('product_id', selectedProductId)
        .eq('node_code', selectedLocationId)
        .order('postdate', { ascending: true });

      const { data, error } = await query;

      if (error) {
        console.error('Error fetching forecast history data:', error);
        throw error;
      }

      return data || [];
    },
    enabled: !!(selectedProductId && selectedLocationId)
  });
};

