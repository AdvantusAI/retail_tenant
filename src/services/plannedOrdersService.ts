import { supabase } from '@/integrations/supabase/client';

export interface PlannedOrder {
  id?: string;
  product_id: string;
  // Using purchase_order_recommendations schema fields
  node_id: string;
  vendor_id: string;
  recommended_quantity: number;
  unit_cost?: number;
  total_cost?: number;
  recommended_order_date?: string; // order date in the table
  required_delivery_date?: string;
  lead_time_days?: number;
  urgency?: string;
  status?: string;
  reasoning?: string;
  created_at?: string;
  updated_at?: string;
}

export class PlannedOrdersService {
  /**
   * Get all active planned orders from the view
   */
  static async getActivePlannedOrders(filters?: {
    product_id?: string;
    location_node_id?: string; // mapped to node_id
    vendor_id?: string;
    status?: string;
  }): Promise<PlannedOrder[]> {
    let query = supabase
      .schema('m8_schema')
      .from('v_purchase_order_recommendations')
      .select('*');

    if (filters?.product_id) {
      query = query.eq('product_id', filters.product_id);
    }
    if (filters?.location_node_id) {
      query = query.eq('node_id', filters.location_node_id);
    }
    if (filters?.vendor_id) {
      query = query.eq('vendor_id', filters.vendor_id);
    }
    if (filters?.status) {
      query = query.eq('status', filters.status);
    }

    const { data, error } = await query.order('recommended_order_date', { ascending: true });

    if (error) {
      console.error('Error fetching active planned orders:', error);
      throw error;
    }

    return data || [];
  }

  /**
   * Get summary statistics for planned orders
   */
  static async getPlannedOrdersSummary(): Promise<{
    totalOrders: number;
    totalValue: number; // sum of total_cost
    uniqueProducts: number;
    uniqueSuppliers: number; // distinct vendor_id
  }> {
    const { data, error } = await supabase
      .schema('m8_schema')
      .from('purchase_order_recommendations')
      .select('product_id, vendor_id, total_cost');

    if (error) throw error;

    const summary = {
      totalOrders: data?.length || 0,
      totalValue: data?.reduce((sum, item: any) => sum + (Number(item.total_cost) || 0), 0) || 0,
      uniqueProducts: new Set((data || []).map((item: any) => item.product_id)).size || 0,
      uniqueSuppliers: new Set((data || []).map((item: any) => item.vendor_id).filter(Boolean)).size || 0
    };

    return summary;
  }

  /**
   * Export planned orders to Excel format
   */
  static async exportPlannedOrders(): Promise<PlannedOrder[]> {
    return this.getActivePlannedOrders();
  }
}
