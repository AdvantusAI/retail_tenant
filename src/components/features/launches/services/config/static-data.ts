/**
 * Centralized static configuration for NPI Launch module
 *
 * This file contains all hard-coded configuration data that was previously
 * scattered across components. Future enhancement: Replace with dynamic
 * data fetching from database/API.
 */

export interface SelectOption {
  value: string;
  label: string;
}

export interface LocationOption {
  id: string;
  label: string;
}

export interface ChannelOption {
  id: string;
  label: string;
}

/**
 * Product configuration (categories, brands, UOMs)
 */
export const PRODUCT_CONFIG = {
  categories: [
    { value: 'Beverages/Cola', label: 'Beverages / Cola' },
    { value: 'Beverages/Soda', label: 'Beverages / Soda' },
    { value: 'Beverages/Water', label: 'Beverages / Water' },
    { value: 'Snacks/Chips', label: 'Snacks / Chips' },
    { value: 'Snacks/Cookies', label: 'Snacks / Cookies' },
    { value: 'Dairy/Milk', label: 'Dairy / Milk' },
    { value: 'Dairy/Yogurt', label: 'Dairy / Yogurt' },
  ] as SelectOption[],

  brands: [
    { value: 'M8 Cola', label: 'M8 Cola' },
    { value: 'Citrus Fresh', label: 'Citrus Fresh' },
    { value: 'Aqua Pure', label: 'Aqua Pure' },
    { value: 'Snack Master', label: 'Snack Master' },
    { value: 'Dairy Gold', label: 'Dairy Gold' },
  ] as SelectOption[],

  uoms: ['EA', 'CA', 'PK', 'BX'] as const,

  /**
   * Default UOM for new products
   */
  defaultUom: 'EA' as const,
} as const;

/**
 * Distribution and channel configuration
 */
export const DISTRIBUTION_CONFIG = {
  locations: [
    { id: 'DC_MEX', label: 'Mexico City DC' },
    { id: 'DC_GDL', label: 'Guadalajara DC' },
    { id: 'DC_MTY', label: 'Monterrey DC' },
    { id: 'DC_TIJ', label: 'Tijuana DC' },
  ] as LocationOption[],

  channels: [
    { id: 'ModernTrade', label: 'Modern Trade' },
    { id: 'TraditionalTrade', label: 'Traditional Trade' },
    { id: 'eCommerce', label: 'E-Commerce' },
    { id: 'Foodservice', label: 'Food Service' },
  ] as ChannelOption[],
} as const;

/**
 * Supply planning configuration constants
 */
export const SUPPLY_CONFIG = {
  /**
   * Default transition period in weeks for product replacement
   */
  defaultTransitionWeeks: 4,

  /**
   * Minimum and maximum transition period constraints
   */
  transitionWeeksRange: {
    min: 1,
    max: 12,
  },

  /**
   * Cost multiplier for inventory transfer (mock value)
   */
  inventoryTransferCostMultiplier: 0.5,

  /**
   * Cost per unit for production (mock value)
   */
  productionCostPerUnit: 2.5,

  /**
   * Days between production batches
   */
  batchStaggerDays: 14,
} as const;

/**
 * Risk assessment thresholds
 */
export const RISK_THRESHOLDS = {
  /**
   * Inventory to demand ratio thresholds
   */
  overstock: {
    high: 1.5,      // Inventory > 150% of demand = high risk
    medium: 1.2,    // Inventory > 120% of demand = medium risk
  },

  /**
   * Inventory utilization thresholds
   */
  underutilization: {
    low: 0.1,       // Inventory < 10% of demand = minimal savings
  },
} as const;

/**
 * Custom hook to access static configuration
 *
 * This hook pattern allows for future enhancement where configuration
 * could be fetched dynamically from an API or user preferences.
 *
 * @example
 * const { products, distribution } = useStaticConfig();
 * const categories = products.categories;
 */
export function useStaticConfig() {
  // Future: Add support for dynamic configuration loading
  // const [config, setConfig] = useState(DEFAULT_CONFIG);
  // useEffect(() => { fetchConfig().then(setConfig) }, []);

  return {
    products: PRODUCT_CONFIG,
    distribution: DISTRIBUTION_CONFIG,
    supply: SUPPLY_CONFIG,
    riskThresholds: RISK_THRESHOLDS,
  } as const;
}

/**
 * Type exports for consumers
 */
export type UOM = typeof PRODUCT_CONFIG.uoms[number];
export type LocationId = typeof DISTRIBUTION_CONFIG.locations[number]['id'];
export type ChannelId = typeof DISTRIBUTION_CONFIG.channels[number]['id'];
