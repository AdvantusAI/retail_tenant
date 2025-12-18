import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

import { 
  Package, 
  MapPin,
  Calendar
} from 'lucide-react';
import { SupplyPlanService } from '@/services/supplyPlanService';
import { SupplyPlanAgGrid } from '@/components/replenishment/SupplyPlanAgGrid';
import { PurchaseOrderRecommendationsGrid } from '@/components/replenishment/PurchaseOrderRecommendationsGrid';
import { FilterDropdown, ProductHierarchyItem, LocationItem, DateRange } from '@/components/filters/FilterDropdown';

// Type definition for filter storage
interface FilterStorage {
  productId: string;
  locationId: string;
}

const ReplenishmentDashboard: React.FC = () => {
  // ===== LOCAL STORAGE HELPERS =====
  const getStoredFilters = (): Partial<FilterStorage> => {
    try {
      const stored = localStorage.getItem('replenishmentDashboardFilters');
      return stored ? JSON.parse(stored) : {};
    } catch {
      return {};
    }
  };

  const saveFiltersToStorage = (productId: string, locationId: string): void => {
    try {
      localStorage.setItem('replenishmentDashboardFilters', JSON.stringify({
        productId,
        locationId
      }));
    } catch (error) {
      console.warn('Failed to save filters to localStorage:', error);
    }
  };

  // ===== STATE MANAGEMENT =====
  const [loading, setLoading] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<ProductHierarchyItem | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<LocationItem | null>(null);
  const [selectedDateRange, setSelectedDateRange] = useState<DateRange | null>(null);
  const [supplyPlanData, setSupplyPlanData] = useState<any[]>([]);

  // Load supply plan data when filters change
  const loadSupplyPlanData = useCallback(async () => {
    const productId = selectedProduct?.product_id;
    const locationId = selectedLocation?.node_code;
    
    if (!productId || !locationId) {
      setSupplyPlanData([]);
      return;
    }

    setLoading(true);
    try {
      const data = await SupplyPlanService.getSupplyPlanData({
        productId,
        locationId
      });
      setSupplyPlanData(data);
    } catch (error) {
      console.error('Error loading supply plan data:', error);
      toast.error('Error al cargar datos del plan de suministro');
      setSupplyPlanData([]);
    } finally {
      setLoading(false);
    }
  }, [selectedProduct, selectedLocation]);

  // ===== FILTER HANDLERS =====
  const handleProductFilterChange = (selection: ProductHierarchyItem | null) => {
    setSelectedProduct(selection);
    if (selection?.product_id && selectedLocation?.node_code) {
      saveFiltersToStorage(selection.product_id, selectedLocation.node_code);
    } else if (selection?.product_id) {
      saveFiltersToStorage(selection.product_id, '');
    }
  };

  const handleLocationFilterChange = (location: LocationItem | null) => {
    setSelectedLocation(location);
    if (selectedProduct?.product_id && location?.node_code) {
      saveFiltersToStorage(selectedProduct.product_id, location.node_code);
    } else if (location?.node_code) {
      saveFiltersToStorage('', location.node_code);
    }
  };

  const handleDateRangeChange = (dateRange: DateRange | null) => {
    setSelectedDateRange(dateRange);
  };

  const handleSearch = useCallback(() => {
    console.log('Search triggered with filters:', {
      selectedProduct,
      selectedLocation,
      selectedDateRange
    });
  }, [selectedProduct, selectedLocation, selectedDateRange]);

  const handleClearFilters = (): void => {
    // Clear localStorage first
    try {
      localStorage.removeItem('replenishmentDashboardFilters');
    } catch (error) {
      console.warn('Failed to clear filters from localStorage:', error);
    }
    
    // Clear state
    setSelectedProduct(null);
    setSelectedLocation(null);
    setSelectedDateRange(null);
  };

  useEffect(() => {
    loadSupplyPlanData();
  }, [loadSupplyPlanData]);

  // Check if both filters are selected
  const showDataTable = selectedProduct?.product_id && selectedLocation?.node_code;

  return (
    <div className="p-6 space-y-6">
      {/* ===== FILTER SECTION ===== */}
      <div className="space-y-4">
        <div className="flex justify-start">
          <FilterDropdown 
            onProductFilterChange={handleProductFilterChange}
            onLocationFilterChange={handleLocationFilterChange}
            onDateRangeChange={handleDateRangeChange}
            onSearch={handleSearch}
          />
        </div>

        {/* Selected Filters Display */}
        {(selectedProduct || selectedLocation || selectedDateRange) && (
          <Card>
            <CardContent className="p-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-medium text-muted-foreground">Filtros activos:</span>
                
                {selectedProduct && (
                  <div className="flex items-center gap-2 px-3 py-1 bg-blue-50 text-blue-700 border border-blue-200 rounded-full text-sm">
                    <Package className="h-3 w-3" />
                    {selectedProduct.level === 'product' && `${selectedProduct.product_id} - ${selectedProduct.product_name}`}
                    {selectedProduct.level === 'class' && `${selectedProduct.class_name} (Clase)`}
                    {selectedProduct.level === 'subcategory' && `${selectedProduct.subcategory_name} (Subcategoría)`}
                    {selectedProduct.level === 'category' && `${selectedProduct.category_name} (Categoría)`}
                  </div>
                )}
                
                {selectedLocation && (
                  <div className="flex items-center gap-2 px-3 py-1 bg-green-50 text-green-700 border border-green-200 rounded-full text-sm">
                    <MapPin className="h-3 w-3" />
                    {selectedLocation.description} ({selectedLocation.node_code})
                  </div>
                )}
                
                {selectedDateRange && (
                  <div className="flex items-center gap-2 px-3 py-1 bg-blue-50 text-blue-700 border border-blue-200 rounded-full text-sm">
                    <Calendar className="h-3 w-3" />
                    {selectedDateRange.from?.toLocaleDateString('es-ES')} - {selectedDateRange.to?.toLocaleDateString('es-ES')}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* ===== SUPPLY PLAN DATA TABLE ===== */}
      {showDataTable ? (
        <div className="space-y-6">
          <SupplyPlanAgGrid
            productId={selectedProduct.product_id || ''}
            locationId={selectedLocation.node_code || ''}
          />
          
          {/* Purchase Order Recommendations Grid */}
          <Card>
            <CardContent className="p-0">
             
            </CardContent>
          </Card>
        </div>
      ) : (
        <Card>
          <CardContent className="py-12">
            <div className="text-center space-y-4">
              <Package className="h-12 w-12 text-gray-400 mx-auto" />
              <div className="space-y-2">
                <p className="text-lg font-medium text-gray-700">
                  Seleccione filtros para ver el plan de suministro
                </p>
                <p className="text-sm text-gray-500">
                  Se requiere seleccionar tanto un producto como una ubicación para visualizar los datos
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default ReplenishmentDashboard;