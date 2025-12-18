import { DimensionDefinition, temporalGranularities } from '../types';

export const dimensionsRegistry: Record<string, DimensionDefinition> = {
  product: {
    id: 'product',
    name: 'Product',
    table: 'products',
    primaryKey: 'product_id',
    displayField: 'product_name',
    attributes: [
      { id: 'product_name', name: 'Product Name', type: 'string' },
      { id: 'category', name: 'Category', type: 'string' },
      { id: 'brand', name: 'Brand', type: 'string' },
      { id: 'sku', name: 'SKU', type: 'string' },
      { id: 'unit_cost', name: 'Unit Cost', type: 'number' }
    ],
    hierarchy: ['brand', 'category', 'product_name']
  },

  customer: {
    id: 'customer',
    name: 'Customer',
    table: 'customers',
    primaryKey: 'customer_id',
    displayField: 'customer_name',
    attributes: [
      { id: 'customer_name', name: 'Customer Name', type: 'string' },
      { id: 'region', name: 'Region', type: 'string' },
      { id: 'segment', name: 'Segment', type: 'string' },
      { id: 'channel', name: 'Channel', type: 'string' }
    ],
    hierarchy: ['region', 'segment', 'customer_name']
  },

  location: {
    id: 'location',
    name: 'Location',
    table: 'location_nodes',
    primaryKey: 'location_node_id',
    displayField: 'location_name',
    attributes: [
      { id: 'location_name', name: 'Location Name', type: 'string' },
      { id: 'location_type', name: 'Location Type', type: 'string' },
      { id: 'parent_location_id', name: 'Parent Location', type: 'string' }
    ]
  },

  supplier: {
    id: 'supplier',
    name: 'Supplier',
    table: 'suppliers',
    primaryKey: 'supplier_id',
    displayField: 'supplier_name',
    attributes: [
      { id: 'supplier_name', name: 'Supplier Name', type: 'string' },
      { id: 'lead_time_days', name: 'Lead Time (Days)', type: 'number' }
    ]
  },

  time: {
    id: 'time',
    name: 'Time Period',
    table: 'date_dimension',
    primaryKey: 'date',
    displayField: 'date',
    type: 'temporal',
    granularities: temporalGranularities
  }
};

// Helper function to get dimension by ID
export function getDimension(dimensionId: string): DimensionDefinition | undefined {
  return dimensionsRegistry[dimensionId];
}

// Get all available dimensions
export function getAllDimensions(): DimensionDefinition[] {
  return Object.values(dimensionsRegistry);
}

// Get dimensions by category
export function getDimensionsByType(type: 'standard' | 'temporal'): DimensionDefinition[] {
  return Object.values(dimensionsRegistry).filter(
    dim => (dim.type || 'standard') === type
  );
}
