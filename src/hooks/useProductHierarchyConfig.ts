/**
 * useProductHierarchyConfig Hook
 *
 * Manages product hierarchy configuration from the database.
 * Loads configuration on mount, caches it locally, and provides utility functions.
 *
 * @example
 * const { config, loading, getEnabledLevels, isLevelEnabled } = useProductHierarchyConfig();
 *
 * if (loading) return <Loader />;
 *
 * const levels = getEnabledLevels(); // ['category', 'subcategory', 'product']
 * const metadata = getLevelMetadata('category'); // { label: 'Categoría', order: 1, ... }
 */

import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import {
  ProductHierarchyConfig,
  HierarchyLevel,
  HierarchyLevelMetadata
} from '@/types/productHierarchy';

/**
 * Default configuration fallback
 * Uses 3 levels: category → subcategory → product (matches current FilterDropdown behavior)
 */
const DEFAULT_CONFIG: ProductHierarchyConfig = {
  enabled_levels: ['category', 'subcategory', 'product'],
  level_metadata: {
    category: {
      label: 'Categoría',
      order: 1,
      visible: true,
      field: 'category_name',
      icon: 'Folder'
    },
    subcategory: {
      label: 'Subcategoría',
      order: 2,
      visible: true,
      field: 'subcategory_name',
      icon: 'FolderOpen'
    },
    class: {
      label: 'Clase',
      order: 3,
      visible: false,
      field: 'class_name',
      icon: 'Layers'
    },
    subclass: {
      label: 'Subclase',
      order: 4,
      visible: false,
      field: 'subclass_name',
      icon: 'Tag'
    },
    product: {
      label: 'Producto',
      order: 5,
      visible: true,
      field: 'product_name',
      icon: 'Package'
    }
  }
};

/**
 * Return type for useProductHierarchyConfig hook
 */
export interface UseProductHierarchyConfigReturn {
  /** Current hierarchy configuration */
  config: ProductHierarchyConfig;

  /** Whether configuration is loading from database */
  loading: boolean;

  /** Error message if loading failed */
  error: string | null;

  /** Refetch configuration from database */
  refetch: () => Promise<void>;

  /** Get list of enabled levels in order, filtering out invisible ones */
  getEnabledLevels: () => HierarchyLevel[];

  /** Get metadata for a specific level */
  getLevelMetadata: (level: HierarchyLevel) => HierarchyLevelMetadata | null;

  /** Check if a level is enabled and visible */
  isLevelEnabled: (level: HierarchyLevel) => boolean;

  /** Get the display label for a level */
  getLevelLabel: (level: HierarchyLevel) => string;

  /** Get the database field name for a level */
  getLevelField: (level: HierarchyLevel) => string;
}

/**
 * Hook to manage product hierarchy configuration
 *
 * Loads configuration from database using the RPC function get_active_hierarchy_config().
 * Falls back to DEFAULT_CONFIG if database query fails or returns no results.
 *
 * The configuration is cached locally and only reloaded when refetch() is called.
 */
export function useProductHierarchyConfig(): UseProductHierarchyConfigReturn {
  const [config, setConfig] = useState<ProductHierarchyConfig>(DEFAULT_CONFIG);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /**
   * Load configuration from database
   */
  const loadConfig = async () => {
    try {
      setLoading(true);
      setError(null);

      console.log('[useProductHierarchyConfig] Loading configuration from database...');

      // Call the RPC function to get active configuration
      const { data, error: rpcError } = await supabase
        .schema('m8_schema')
        .rpc('get_active_hierarchy_config');

      if (rpcError) {
        console.warn('[useProductHierarchyConfig] RPC error, using default config:', rpcError);
        setConfig(DEFAULT_CONFIG);
        setError(`Failed to load config: ${rpcError.message}`);
        return;
      }

      if (data) {
        console.log('[useProductHierarchyConfig] Loaded configuration:', data);

        // Validate and set config
        const parsedConfig: ProductHierarchyConfig = {
          enabled_levels: Array.isArray(data.enabled_levels)
            ? data.enabled_levels
            : DEFAULT_CONFIG.enabled_levels,
          level_metadata: typeof data.level_metadata === 'object' && data.level_metadata !== null
            ? data.level_metadata
            : DEFAULT_CONFIG.level_metadata
        };

        setConfig(parsedConfig);
      } else {
        console.log('[useProductHierarchyConfig] No data returned, using default config');
        setConfig(DEFAULT_CONFIG);
      }
    } catch (err) {
      console.error('[useProductHierarchyConfig] Error loading config:', err);
      setError(err instanceof Error ? err.message : 'Unknown error loading configuration');
      setConfig(DEFAULT_CONFIG);
    } finally {
      setLoading(false);
    }
  };

  // Load configuration on mount
  useEffect(() => {
    loadConfig();
  }, []);

  /**
   * Get enabled levels in order, filtering out invisible ones
   */
  const getEnabledLevels = (): HierarchyLevel[] => {
    return config.enabled_levels.filter(level => {
      const metadata = config.level_metadata[level];
      return metadata && metadata.visible !== false;
    });
  };

  /**
   * Get metadata for a specific level
   */
  const getLevelMetadata = (level: HierarchyLevel): HierarchyLevelMetadata | null => {
    return config.level_metadata[level] || null;
  };

  /**
   * Check if a level is enabled and visible
   */
  const isLevelEnabled = (level: HierarchyLevel): boolean => {
    return (
      config.enabled_levels.includes(level) &&
      config.level_metadata[level]?.visible !== false
    );
  };

  /**
   * Get the display label for a level
   */
  const getLevelLabel = (level: HierarchyLevel): string => {
    const metadata = getLevelMetadata(level);
    return metadata?.label || level;
  };

  /**
   * Get the database field name for a level
   */
  const getLevelField = (level: HierarchyLevel): string => {
    const metadata = getLevelMetadata(level);
    return metadata?.field || `${level}_name`;
  };

  return {
    config,
    loading,
    error,
    refetch: loadConfig,
    getEnabledLevels,
    getLevelMetadata,
    isLevelEnabled,
    getLevelLabel,
    getLevelField
  };
}
