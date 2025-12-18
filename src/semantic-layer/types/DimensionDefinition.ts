export interface DimensionAttribute {
  id: string;
  name: string;
  type: 'string' | 'number' | 'date' | 'boolean';
  displayName?: string;
}

export interface TemporalGranularity {
  id: string;
  name: string;
  sqlFormat: string; // e.g., "DATE_TRUNC('month', date_column)"
}

export interface DimensionDefinition {
  id: string;
  name: string;
  table: string;
  primaryKey: string;
  displayField: string;

  // Additional attributes
  attributes?: DimensionAttribute[];

  // For hierarchical dimensions (e.g., Region > Country > City)
  hierarchy?: string[];

  // For temporal dimensions
  type?: 'standard' | 'temporal';
  granularities?: TemporalGranularity[];
}

export const temporalGranularities: TemporalGranularity[] = [
  {
    id: 'day',
    name: 'Day',
    sqlFormat: "DATE_TRUNC('day', {column})"
  },
  {
    id: 'week',
    name: 'Week',
    sqlFormat: "DATE_TRUNC('week', {column})"
  },
  {
    id: 'month',
    name: 'Month',
    sqlFormat: "DATE_TRUNC('month', {column})"
  },
  {
    id: 'quarter',
    name: 'Quarter',
    sqlFormat: "DATE_TRUNC('quarter', {column})"
  },
  {
    id: 'year',
    name: 'Year',
    sqlFormat: "DATE_TRUNC('year', {column})"
  }
];
