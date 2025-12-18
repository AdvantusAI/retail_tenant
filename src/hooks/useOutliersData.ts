import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useLocations } from "./useLocations";

interface DemandOutlier {
  id: string;
  product_id: string;
  location_node_id: string;
  vendor_id: string;
  capped_value: number;
  original_value: number;
  expected_value: number;
  severity: string;
  detection_method: string;
  explanation: string;
  avg_deviation: number;
  demand_outliers: number;
  score: number;
  postdate: string;
  percentage_deviation?: number; // Optional, if not present in the data
  is_outlier?: boolean | null; // Optional, if not present in the data
}

export const useOutliersData = (selectedProductId?: string, selectedCustomerId?: string, selectedLocationId?: string) => {
  const { locations, loading: locationsLoading } = useLocations();

 
  return useQuery({
    queryKey: ['outliers', selectedProductId, selectedLocationId],
    queryFn: async (): Promise<DemandOutlier[]> => {
      if (!selectedProductId || !selectedLocationId) {
        return [];
      }
      
      // First, get the location_node_id (UUID) from supply_network_nodes using node_code
      const { data: locationNode, error: locationError } = await (supabase as any)
        .schema('m8_schema')
        .from('supply_network_nodes')
        .select('id')
        .eq('node_code', selectedLocationId)
        .single();

      if (locationError) {
        console.error('Error fetching location node:', locationError);
        throw new Error(`No se encontró la ubicación con código ${selectedLocationId}`);
      }

      if (!locationNode || !locationNode.id) {
        console.warn(`No se encontró location_node_id para node_code: ${selectedLocationId}`);
        return [];
      }

      const locationNodeId = locationNode.id;
      console.log(`Found location_node_id: ${locationNodeId} for node_code: ${selectedLocationId}`);

      // Now fetch outliers using the location_node_id (UUID)
      const filters: any = {
        product_id: selectedProductId,
        location_node_id: locationNodeId
      };
    
      const { data, error } = await (supabase as any)
        .schema('m8_schema')
        .from('demand_outliers')
        .select('*')
        .match(filters);

      if (error) {
        console.error('Error fetching outliers data:', error);
        throw error;
      }
     
      console.log('Raw outliers data:', data);
      return data?.map((item: any) => ({
        id: String(item.id || ''),
        product_id: item.product_id || '',
        location_node_id: item.location_node_id || '',
        vendor_id: item.vendor_id || '',
        capped_value: item.capped_value || 0,
        original_value: item.original_value || 0,
        expected_value: item.expected_value || 0,
        severity: item.severity || '',
        detection_method: item.detection_method || '',
        explanation: item.explanation || '',
        avg_deviation: item.avg_deviation || 0,
        demand_outliers: item.demand_outliers || 0,
        score: item.score || 0,
        postdate: item.postdate || new Date().toISOString().split('T')[0],
        percentage_deviation: item.percentage_deviation || 0,
        is_outlier: item.is_outlier ?? null
      })) || [];
    },
    enabled: !!(selectedProductId && selectedLocationId && !locationsLoading)
  });
};