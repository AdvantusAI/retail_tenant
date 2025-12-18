/**
 * ProductFilterDialog Component
 *
 * Wrapper around DynamicProductFilter for backward compatibility.
 * This component now uses the dynamic filter system internally while
 * maintaining the same props interface for existing code.
 *
 * @deprecated Consider using DynamicProductFilter directly for new code.
 */

import { DynamicProductFilter } from './DynamicProductFilter';
import { ProductHierarchyItem } from '@/types/productHierarchy';

interface ProductFilterDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectionChange: (selection: ProductHierarchyItem | null) => void;
  selectedItem: ProductHierarchyItem | null;
}

/**
 * Product filter dialog component
 *
 * Now uses DynamicProductFilter internally for consistent behavior
 * across all product filtering interfaces.
 */
export const ProductFilterDialog = ({
  open,
  onOpenChange,
  onSelectionChange,
  selectedItem,
}: ProductFilterDialogProps) => {
  return (
    <DynamicProductFilter
      mode="dialog"
      open={open}
      onOpenChange={onOpenChange}
      selectedItem={selectedItem}
      onSelectionChange={onSelectionChange}
      placeholder="Buscar por código o nombre..."
      showClearButton={true}
    />
  );
};
