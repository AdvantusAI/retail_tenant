/**
 * DynamicProductFilter Component
 *
 * Universal product filter component that dynamically renders hierarchy levels
 * based on configuration from the database.
 *
 * Features:
 * - Dynamic level rendering based on ProductHierarchyConfig
 * - Tree structure with expand/collapse
 * - Search with auto-expansion
 * - Selection at any level
 * - Dialog and inline modes
 *
 * @example
 * // Dialog mode
 * <DynamicProductFilter
 *   mode="dialog"
 *   open={isOpen}
 *   onOpenChange={setIsOpen}
 *   selectedItem={selected}
 *   onSelectionChange={setSelected}
 * />
 *
 * // Inline mode
 * <DynamicProductFilter
 *   mode="inline"
 *   selectedItem={selected}
 *   onSelectionChange={setSelected}
 * />
 */

import { useState, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  ChevronRight,
  ChevronDown,
  Circle,
  CheckCircle2,
  Search,
  Loader2,
  X,
  Package,
  Folder,
  FolderOpen,
  Layers,
  Tag
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useProductHierarchyConfig } from '@/hooks/useProductHierarchyConfig';
import {
  ProductHierarchyItem,
  HierarchyNode,
  HierarchyLevel,
  HierarchyQueryFields
} from '@/types/productHierarchy';

/**
 * Icon mapping for hierarchy levels
 */
const LEVEL_ICONS = {
  category: Folder,
  subcategory: FolderOpen,
  class: Layers,
  subclass: Tag,
  product: Package
};

interface DynamicProductFilterProps {
  /** Display mode: dialog or inline */
  mode?: 'dialog' | 'inline';

  /** Dialog open state (for dialog mode) */
  open?: boolean;

  /** Dialog open change handler (for dialog mode) */
  onOpenChange?: (open: boolean) => void;

  /** Currently selected item */
  selectedItem: ProductHierarchyItem | null;

  /** Selection change handler */
  onSelectionChange: (selection: ProductHierarchyItem | null) => void;

  /** Search placeholder text */
  placeholder?: string;

  /** Show clear button */
  showClearButton?: boolean;

  /** Custom class name */
  className?: string;
}

export const DynamicProductFilter = ({
  mode = 'dialog',
  open = false,
  onOpenChange,
  selectedItem,
  onSelectionChange,
  placeholder = 'Buscar productos...',
  showClearButton = true,
  className
}: DynamicProductFilterProps) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [hierarchyData, setHierarchyData] = useState<HierarchyNode[]>([]);
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set());

  // Load hierarchy configuration
  const {
    config,
    loading: configLoading,
    getEnabledLevels,
    getLevelMetadata,
    getLevelField,
    isLevelEnabled
  } = useProductHierarchyConfig();

  const enabledLevels = useMemo(() => getEnabledLevels(), [config]);

  // Fetch hierarchy data when dialog opens or search changes
  useEffect(() => {
    if ((open || mode === 'inline') && enabledLevels.length > 0) {
      fetchHierarchyData();
    }
  }, [open, mode, searchTerm, enabledLevels]);

  /**
   * Fetch hierarchy data from database
   * Builds query dynamically based on enabled levels
   */
  const fetchHierarchyData = async () => {
    setLoading(true);
    try {
      // Build select fields dynamically based on enabled levels
      const selectFields: string[] = [];

      enabledLevels.forEach(level => {
        const metadata = getLevelMetadata(level);
        if (metadata) {
          selectFields.push(`${level}_id`);
          selectFields.push(metadata.field);
        }
      });

      // Always include product fields if not already added
      if (!selectFields.includes('product_id')) {
        selectFields.push('product_id', 'product_name');
      }

      console.log('[DynamicProductFilter] Fetching with fields:', selectFields);

      let query = supabase
        .schema('m8_schema')
        .from('products')
        .select(selectFields.join(', '));

      // Add search filter if provided
      if (searchTerm && searchTerm.trim()) {
        const isNumeric = !isNaN(Number(searchTerm));
        const orConditions: string[] = [];

        if (isNumeric) {
          // Numeric search: exact match on product_id first, then ilike
          orConditions.push(`product_id.eq.${searchTerm}`);
          orConditions.push(`product_id.ilike.%${searchTerm}%`);
        }

        // Add text search on all name fields
        enabledLevels.forEach(level => {
          const field = getLevelField(level);
          orConditions.push(`${field}.ilike.%${searchTerm}%`);
        });

        query = query.or(orConditions.join(','));
      }

      // Order by hierarchy levels
      const orderFields = enabledLevels
        .map(level => getLevelField(level))
        .join(', ');

      if (orderFields) {
        query = query.order(orderFields);
      }

      // Limit results to avoid performance issues
      query = query.limit(1000);

      const { data, error } = await query;

      if (error) {
        console.error('[DynamicProductFilter] Error fetching data:', error);
        throw error;
      }

      console.log('[DynamicProductFilter] Fetched rows:', data?.length || 0);

      // Build hierarchy tree
      const hierarchy = buildHierarchy(data || []);
      setHierarchyData(hierarchy);

      // Auto-expand when searching
      if (searchTerm && searchTerm.trim()) {
        const allNodeIds = new Set<string>();
        const collectNodeIds = (nodes: HierarchyNode[]) => {
          nodes.forEach(node => {
            allNodeIds.add(node.id);
            if (node.children) collectNodeIds(node.children);
          });
        };
        collectNodeIds(hierarchy);
        setExpandedNodes(allNodeIds);
      }
    } catch (error) {
      console.error('[DynamicProductFilter] Error in fetchHierarchyData:', error);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Build hierarchy tree dynamically based on configuration
   */
  const buildHierarchy = (data: HierarchyQueryFields[]): HierarchyNode[] => {
    // Create maps for each level
    const levelMaps = new Map<HierarchyLevel, Map<string, HierarchyNode>>();

    enabledLevels.forEach(level => {
      levelMaps.set(level, new Map());
    });

    // Process each row
    data.forEach((item) => {
      let parentNode: HierarchyNode | undefined;

      // Build hierarchy from top to bottom
      enabledLevels.forEach((level, index) => {
        const metadata = getLevelMetadata(level);
        if (!metadata) return;

        const levelMap = levelMaps.get(level)!;
        const fieldName = metadata.field;
        const idField = `${level}_id`;
        const value = item[fieldName as keyof HierarchyQueryFields];

        if (!value) return;

        // Create unique key for this level
        let nodeKey = String(value);

        // Include parent values in key for uniqueness
        if (index > 0) {
          const parentKeys = enabledLevels
            .slice(0, index)
            .map(l => item[getLevelField(l) as keyof HierarchyQueryFields])
            .filter(Boolean)
            .join('_');
          nodeKey = `${parentKeys}_${value}`;
        }

        // Create or get node
        if (!levelMap.has(nodeKey)) {
          const node: HierarchyNode = {
            id: `${level}_${nodeKey}`,
            name: String(value),
            level: level,
            children: [],
            data: createHierarchyItem(item, level)
          };

          levelMap.set(nodeKey, node);

          // Add to parent
          if (parentNode) {
            if (!parentNode.children) parentNode.children = [];
            if (!parentNode.children.find(c => c.id === node.id)) {
              parentNode.children.push(node);
            }
          }
        }

        parentNode = levelMap.get(nodeKey);
      });
    });

    // Return top-level nodes
    const topLevel = enabledLevels[0];
    const topLevelMap = levelMaps.get(topLevel);
    return topLevelMap ? Array.from(topLevelMap.values()) : [];
  };

  /**
   * Create ProductHierarchyItem from raw data
   */
  const createHierarchyItem = (
    item: HierarchyQueryFields,
    level: HierarchyLevel
  ): ProductHierarchyItem => {
    const hierarchyItem: ProductHierarchyItem = { level };

    // Add all level data
    enabledLevels.forEach(l => {
      const metadata = getLevelMetadata(l);
      if (metadata) {
        const idKey = `${l}_id` as keyof ProductHierarchyItem;
        const nameKey = `${l}_name` as keyof ProductHierarchyItem;
        (hierarchyItem as any)[idKey] = item[`${l}_id` as keyof HierarchyQueryFields];
        (hierarchyItem as any)[nameKey] = item[metadata.field as keyof HierarchyQueryFields];
      }
    });

    // Always include product_id and product_name if available
    hierarchyItem.product_id = item.product_id;
    hierarchyItem.product_name = item.product_name;

    return hierarchyItem;
  };

  /**
   * Toggle node expansion
   */
  const toggleNode = (nodeId: string) => {
    const newExpanded = new Set(expandedNodes);
    if (newExpanded.has(nodeId)) {
      newExpanded.delete(nodeId);
    } else {
      newExpanded.add(nodeId);
    }
    setExpandedNodes(newExpanded);
  };

  /**
   * Handle selection
   */
  const handleSelection = (node: HierarchyNode) => {
    console.log('[DynamicProductFilter] Selected:', node.data);
    onSelectionChange(node.data);

    if (mode === 'dialog') {
      onOpenChange?.(false);
    }
  };

  /**
   * Check if node is selected
   */
  const isSelected = (node: HierarchyNode): boolean => {
    if (!selectedItem) return false;
    if (selectedItem.level !== node.level) return false;

    // Compare based on level
    const levelsToCompare = enabledLevels.slice(
      0,
      enabledLevels.indexOf(node.level) + 1
    );

    return levelsToCompare.every(level => {
      const idKey = `${level}_id` as keyof ProductHierarchyItem;
      return selectedItem[idKey] === node.data[idKey];
    });
  };

  /**
   * Get icon for level
   */
  const getLevelIcon = (level: HierarchyLevel) => {
    const IconComponent = LEVEL_ICONS[level] || Package;
    return IconComponent;
  };

  /**
   * Render hierarchy node recursively
   */
  const renderNode = (node: HierarchyNode, depth = 0): JSX.Element => {
    const hasChildren = node.children && node.children.length > 0;
    const isExpanded = expandedNodes.has(node.id);
    const selected = isSelected(node);
    const metadata = getLevelMetadata(node.level);
    const LevelIcon = getLevelIcon(node.level);

    return (
      <div key={node.id} className="space-y-1">
        <div
          className={`flex items-center gap-1.5 p-1.5 rounded-md cursor-pointer hover:bg-accent/50 transition-colors ${
            selected ? 'bg-accent text-accent-foreground font-medium' : ''
          }`}
          style={{ paddingLeft: `${depth * 16 + 6}px` }}
          onClick={() => handleSelection(node)}
        >
          <div className="flex items-center gap-2 flex-1 min-w-0">
            {/* Expand/Collapse Button */}
            {hasChildren ? (
              <Button
                variant="ghost"
                size="sm"
                className="h-3.5 w-3.5 p-0 shrink-0"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleNode(node.id);
                }}
              >
                {isExpanded ? (
                  <ChevronDown className="h-2.5 w-2.5" />
                ) : (
                  <ChevronRight className="h-2.5 w-2.5" />
                )}
              </Button>
            ) : (
              <div className="w-3.5 shrink-0" />
            )}

            {/* Selection Indicator */}
            {selected ? (
              <CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0" />
            ) : (
              <Circle className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
            )}

            {/* Level Icon */}
            <LevelIcon className="h-3.5 w-3.5 text-muted-foreground shrink-0" />

            {/* Node Name */}
            <span className="text-xs truncate">{node.name}</span>

            {/* Level Badge */}
            {metadata && (
              <Badge variant="outline" className="text-xs shrink-0 ml-auto">
                {metadata.label}
              </Badge>
            )}
          </div>
        </div>

        {/* Children */}
        {hasChildren && isExpanded && (
          <div className="space-y-1">
            {node.children?.map((child) => renderNode(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  /**
   * Render filter content
   */
  const renderContent = () => {
    if (configLoading) {
      return (
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span className="ml-2 text-xs text-muted-foreground">
            Cargando configuración...
          </span>
        </div>
      );
    }

    if (enabledLevels.length === 0) {
      return (
        <div className="flex items-center justify-center h-64">
          <span className="text-xs text-muted-foreground">
            No hay niveles de jerarquía configurados
          </span>
        </div>
      );
    }

    return (
      <div className="flex flex-col space-y-4">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            placeholder={placeholder}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 text-xs h-8"
          />
        </div>

        {/* Hierarchy Tree */}
        <ScrollArea className="h-[400px]">
          {loading ? (
            <div className="flex items-center justify-center h-full">
              <Loader2 className="h-5 w-5 animate-spin" />
              <span className="ml-2 text-xs text-muted-foreground">
                Cargando productos...
              </span>
            </div>
          ) : hierarchyData.length === 0 ? (
            <div className="text-center py-8 text-xs text-muted-foreground">
              {searchTerm
                ? 'No se encontraron productos que coincidan con la búsqueda'
                : 'No hay productos disponibles'}
            </div>
          ) : (
            <div className="space-y-1 p-2">
              {hierarchyData.map((node) => renderNode(node))}
            </div>
          )}
        </ScrollArea>

        {/* Actions */}
        {showClearButton && selectedItem && (
          <Button
            variant="outline"
            onClick={() => onSelectionChange(null)}
            className="w-full text-xs h-8"
          >
            <X className="h-3.5 w-3.5 mr-2" />
            Limpiar Selección
          </Button>
        )}
      </div>
    );
  };

  // Dialog mode
  if (mode === 'dialog') {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="w-[600px] max-w-[90vw] max-h-[80vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>Seleccionar Producto</DialogTitle>
            <DialogDescription>
              Elige un producto de la jerarquía. Puedes seleccionar a cualquier nivel.
            </DialogDescription>
          </DialogHeader>
          {renderContent()}
        </DialogContent>
      </Dialog>
    );
  }

  // Inline mode
  return <div className={className}>{renderContent()}</div>;
};
