/**
 * Product Hierarchy Types
 *
 * Defines types for dynamic product hierarchy configuration and filtering.
 * These types align with the m8_schema.product_hierarchy_config table structure.
 */

/**
 * All possible hierarchy levels in the product taxonomy
 */
export type HierarchyLevel = 'category' | 'subcategory' | 'class' | 'subclass' | 'product';

/**
 * Metadata configuration for a single hierarchy level
 */
export interface HierarchyLevelMetadata {
  /** Display label shown in UI (e.g., "Categoría", "Subcategoría") */
  label: string;

  /** Sort order for displaying levels (1-5) */
  order: number;

  /** Whether this level should be visible in the UI */
  visible: boolean;

  /** Database column name for this level's display value (e.g., "category_name") */
  field: string;

  /** Optional Lucide icon name for UI rendering */
  icon?: string;
}

/**
 * Product hierarchy configuration loaded from database
 * Maps to m8_schema.product_hierarchy_config.{enabled_levels, level_metadata}
 */
export interface ProductHierarchyConfig {
  /** Array of enabled hierarchy levels in order */
  enabled_levels: HierarchyLevel[];

  /** Metadata for each level keyed by level name */
  level_metadata: Record<HierarchyLevel, HierarchyLevelMetadata>;
}

/**
 * Represents a selected item in the product hierarchy
 * Can represent a selection at any level (category, subcategory, class, subclass, or product)
 */
export interface ProductHierarchyItem {
  // Category level
  category_id?: string;
  category_name?: string;

  // Subcategory level
  subcategory_id?: string;
  subcategory_name?: string;

  // Class level
  class_id?: string;
  class_name?: string;

  // Subclass level
  subclass_id?: string;
  subclass_name?: string;

  // Product level
  product_id?: string;
  product_name?: string;

  /** The level at which this selection was made */
  level: HierarchyLevel;
}

/**
 * Represents a node in the hierarchy tree for UI rendering
 * Used to build expandable/collapsible tree structures
 */
export interface HierarchyNode {
  /** Unique identifier for this node (used for expand/collapse state) */
  id: string;

  /** Display name of this node */
  name: string;

  /** The hierarchy level this node represents */
  level: HierarchyLevel;

  /** Child nodes (if any) */
  children?: HierarchyNode[];

  /** Full hierarchy data for this node */
  data: ProductHierarchyItem;
}

/**
 * Props passed to selection change callback
 */
export interface HierarchyFilterChangeProps {
  /** The selected item (null if cleared) */
  selection: ProductHierarchyItem | null;

  /** The level at which the selection was made (null if cleared) */
  level: HierarchyLevel | null;
}

/**
 * Helper type for building hierarchy queries
 * Represents the minimum fields needed to construct hierarchy
 */
export interface HierarchyQueryFields {
  category_id?: string;
  category_name?: string;
  subcategory_id?: string;
  subcategory_name?: string;
  class_id?: string;
  class_name?: string;
  subclass_id?: string;
  subclass_name?: string;
  product_id?: string;
  product_name?: string;
}

/**
 * Configuration options for DynamicProductFilter component
 */
export interface DynamicProductFilterOptions {
  /** Whether to show search input */
  showSearch?: boolean;

  /** Whether to show clear button */
  showClear?: boolean;

  /** Placeholder text for search input */
  searchPlaceholder?: string;

  /** Maximum height for the tree view */
  maxHeight?: string;

  /** Whether to auto-expand nodes when searching */
  autoExpandOnSearch?: boolean;

  /** Whether to allow multiple selections (future feature) */
  multiSelect?: boolean;
}

/**
 * State for expanded/collapsed nodes in the tree
 */
export interface HierarchyTreeState {
  /** Set of expanded node IDs */
  expandedNodes: Set<string>;

  /** Currently selected node (if any) */
  selectedNode: HierarchyNode | null;

  /** Current search term */
  searchTerm: string;
}
