import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { 
  Package, 
  Plus, 
  Edit, 
  Trash2, 
  Info,
  Search
} from 'lucide-react';
import { toast } from 'sonner';
import { AgGridReact } from 'ag-grid-react';
import { ColDef, GridReadyEvent, ICellRendererParams } from 'ag-grid-community';
import { commonAgGridConfig, agGridContainerStyles } from '../lib/ag-grid-config';
import { supabase } from '@/integrations/supabase/client';
import { myTheme } from '@/styles/ag-grid-theme-m8.js';

interface Product {
  product_id: string;
  product_name: string | null;
  category_id: string | null;
  category_name: string | null;
  subcategory_id: string | null;
  subcategory_name: string | null;
  class_id: string | null;
  class_name: string | null;
  subclass_id: string | null;
  subclass_name: string | null;
  attr_1: string | null;
  attr_2: string | null;
  attr_3: string | null;
  attr_4: string | null;
  buyer_class: string | null;
  category_hierarchy: string | null;
  weight_per_unit: number | null;
  cube_per_unit: number | null;
  units_per_case: number | null;
  units_per_layer: number | null;
  units_per_pallet: number | null;
  default_service_level_goal: number | null;
  default_lead_time_days: number | null;
  default_minimum_quantity: number | null;
  default_buying_multiple: number | null;
  default_purchase_price: number | null;
  status: string | null;
  created_at: string;
  updated_at: string | null;
}

interface ProductForm {
  product_id: string;
  product_name: string;
  category_id?: string;
  category_name?: string;
  subcategory_id?: string;
  subcategory_name?: string;
  class_id?: string;
  class_name?: string;
  subclass_id?: string;
  subclass_name?: string;
  attr_1?: string;
  attr_2?: string;
  attr_3?: string;
  attr_4?: string;
  buyer_class?: string;
  category_hierarchy?: string;
  weight_per_unit?: number;
  cube_per_unit?: number;
  units_per_case?: number;
  units_per_layer?: number;
  units_per_pallet?: number;
  default_service_level_goal?: number;
  default_lead_time_days?: number;
  default_minimum_quantity?: number;
  default_buying_multiple?: number;
  default_purchase_price?: number;
  status?: string;
}

const MasterDataProductos: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState<ProductForm>({
    product_id: '',
    product_name: '',
  });

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .schema('m8_schema')
        .from('products')
        .select('*')
        .order('product_id');

      if (error) throw error;

      setProducts(data || []);
    } catch (error) {
      console.error('Error fetching products:', error);
      toast.error('Error al cargar productos');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (editingProduct) {
        // Update existing product
        const { error } = await supabase
          .schema('m8_schema')
          .from('products')
          .update({
            ...formData,
            updated_at: new Date().toISOString(),
          })
          .eq('product_id', editingProduct.product_id);

        if (error) throw error;
        toast.success('Producto actualizado exitosamente');
      } else {
        // Create new product
        const { error } = await supabase
          .schema('m8_schema')
          .from('products')
          .insert([formData]);

        if (error) throw error;
        toast.success('Producto creado exitosamente');
      }

      setIsDialogOpen(false);
      setEditingProduct(null);
      resetForm();
      fetchProducts();
    } catch (error: any) {
      console.error('Error saving product:', error);
      toast.error(error.message || 'Error al guardar producto');
    }
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      product_id: product.product_id,
      product_name: product.product_name || '',
      category_id: product.category_id || undefined,
      category_name: product.category_name || undefined,
      subcategory_id: product.subcategory_id || undefined,
      subcategory_name: product.subcategory_name || undefined,
      class_id: product.class_id || undefined,
      class_name: product.class_name || undefined,
      subclass_id: product.subclass_id || undefined,
      subclass_name: product.subclass_name || undefined,
      attr_1: product.attr_1 || undefined,
      attr_2: product.attr_2 || undefined,
      attr_3: product.attr_3 || undefined,
      attr_4: product.attr_4 || undefined,
      buyer_class: product.buyer_class || undefined,
      category_hierarchy: product.category_hierarchy || undefined,
      weight_per_unit: product.weight_per_unit || undefined,
      cube_per_unit: product.cube_per_unit || undefined,
      units_per_case: product.units_per_case || undefined,
      units_per_layer: product.units_per_layer || undefined,
      units_per_pallet: product.units_per_pallet || undefined,
      default_service_level_goal: product.default_service_level_goal || undefined,
      default_lead_time_days: product.default_lead_time_days || undefined,
      default_minimum_quantity: product.default_minimum_quantity || undefined,
      default_buying_multiple: product.default_buying_multiple || undefined,
      default_purchase_price: product.default_purchase_price || undefined,
      status: product.status || undefined,
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (productId: string) => {
    if (!confirm('¿Está seguro de que desea eliminar este producto?')) return;

    try {
      const { error } = await supabase
        .schema('m8_schema')
        .from('products')
        .delete()
        .eq('product_id', productId);

      if (error) throw error;
      toast.success('Producto eliminado exitosamente');
      fetchProducts();
    } catch (error: any) {
      console.error('Error deleting product:', error);
      toast.error(error.message || 'Error al eliminar producto');
    }
  };

  const resetForm = () => {
    setFormData({
      product_id: '',
      product_name: '',
    });
  };

  const handleNewProduct = () => {
    setEditingProduct(null);
    resetForm();
    setIsDialogOpen(true);
  };

  const onGridReady = (params: GridReadyEvent) => {
    // Grid listo
  };

  // Filter products based on search term
  const filteredProducts = useMemo(() => {
    if (!searchTerm) return products;
    const term = searchTerm.toLowerCase();
    return products.filter(
      (p) =>
        p.product_id?.toLowerCase().includes(term) ||
        p.product_name?.toLowerCase().includes(term) ||
        p.category_name?.toLowerCase().includes(term) ||
        p.subcategory_name?.toLowerCase().includes(term) ||
        p.class_name?.toLowerCase().includes(term)
    );
  }, [products, searchTerm]);

  // Column definitions for ag-grid
  const columnDefs: ColDef[] = useMemo(() => [
    {
      headerName: 'Acciones',
      field: 'actions',
      width: 120,
      pinned: 'left',
      sortable: false,
      filter: false,
      cellRenderer: (params: ICellRendererParams) => {
        const product = params.data as Product;
        return (
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0"
              onClick={(e) => {
                e.stopPropagation();
                handleEdit(product);
              }}
            >
              <Edit className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0 text-red-600 hover:text-red-700"
              onClick={(e) => {
                e.stopPropagation();
                handleDelete(product.product_id);
              }}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        );
      },
    },
    {
      headerName: 'ID Producto',
      field: 'product_id',
      width: 150,
      sortable: true,
      filter: true,
      cellStyle: { fontWeight: 500 },
    },
    {
      headerName: 'Nombre',
      field: 'product_name',
      width: 250,
      sortable: true,
      filter: true,
    },
    {
      headerName: 'Categoría',
      field: 'category_name',
      width: 150,
      sortable: true,
      filter: true,
    },
    {
      headerName: 'Subcategoría',
      field: 'subcategory_name',
      width: 150,
      sortable: true,
      filter: true,
    },
    {
      headerName: 'Clase',
      field: 'class_name',
      width: 150,
      sortable: true,
      filter: true,
    },
    {
      headerName: 'Subclase',
      field: 'subclass_name',
      width: 150,
      sortable: true,
      filter: true,
    },
    {
      headerName: 'Atributo 1',
      field: 'attr_1',
      width: 120,
      sortable: true,
      filter: true,
    },
    {
      headerName: 'Atributo 2',
      field: 'attr_2',
      width: 120,
      sortable: true,
      filter: true,
    },
    {
      headerName: 'Atributo 3',
      field: 'attr_3',
      width: 120,
      sortable: true,
      filter: true,
    },
    {
      headerName: 'Atributo 4',
      field: 'attr_4',
      width: 120,
      sortable: true,
      filter: true,
    },
    {
      headerName: 'Buyer Class',
      field: 'buyer_class',
      width: 120,
      sortable: true,
      filter: true,
    },
    {
      headerName: 'Peso por unidad',
      field: 'weight_per_unit',
      width: 130,
      sortable: true,
      filter: 'agNumberColumnFilter',
      type: 'numericColumn',
      cellRenderer: (params: ICellRendererParams) => {
        return params.value !== null && params.value !== undefined ? params.value.toLocaleString() : '';
      },
    },
    {
      headerName: 'Cubo por unidad',
      field: 'cube_per_unit',
      width: 130,
      sortable: true,
      filter: 'agNumberColumnFilter',
      type: 'numericColumn',
      cellRenderer: (params: ICellRendererParams) => {
        return params.value !== null && params.value !== undefined ? params.value.toLocaleString() : '';
      },
    },
    {
      headerName: 'Unidades por caja',
      field: 'units_per_case',
      width: 140,
      sortable: true,
      filter: 'agNumberColumnFilter',
      type: 'numericColumn',
      cellRenderer: (params: ICellRendererParams) => {
        return params.value !== null && params.value !== undefined ? params.value.toLocaleString() : '';
      },
    },
    {
      headerName: 'Precio de compra',
      field: 'default_purchase_price',
      width: 140,
      sortable: true,
      filter: 'agNumberColumnFilter',
      type: 'numericColumn',
      cellRenderer: (params: ICellRendererParams) => {
        return params.value !== null && params.value !== undefined 
          ? `$${params.value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` 
          : '';
      },
    },
    {
      headerName: 'Estado',
      field: 'status',
      width: 100,
      sortable: true,
      filter: true,
    },
  ], []);

  const defaultColDef = useMemo(() => ({
    resizable: true,
    sortable: true,
    filter: true,
  }), []);

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Master data - Productos</h1>
              <p className="text-muted-foreground">
                Gestión de productos y sus atributos
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Info className="h-4 w-4 text-blue-500" />
                <span>Mostrando {filteredProducts.length} productos.</span>
              </div>
              <div className="relative">
                <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Buscar productos..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8 w-64"
                />
              </div>
              <Button onClick={handleNewProduct} className="gap-2">
                <Plus className="h-4 w-4" />
                Nuevo Producto
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
              <p>Cargando datos...</p>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-600">No hay productos disponibles</p>
            </div>
          ) : (
            <div style={{ height: '800px', width: '100%' }}>
              <AgGridReact
                theme={myTheme}
                rowData={filteredProducts}
                columnDefs={columnDefs}
                defaultColDef={defaultColDef}
                onGridReady={onGridReady}
                animateRows={true}
                pagination={true}
                paginationPageSize={100}
                paginationPageSizeSelector={[10, 20, 50, 100]}
                enableRangeSelection={true}
                suppressRowClickSelection={true}
                enableCellTextSelection={true}
                ensureDomOrder={true}
                getRowClass={(params) => {
                  const classes = [];
                  if (params.node.rowIndex % 2 === 0) {
                    classes.push('ag-row-even');
                  } else {
                    classes.push('ag-row-odd');
                  }
                  return classes;
                }}
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dialog for Create/Edit */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingProduct ? 'Editar Producto' : 'Nuevo Producto'}
            </DialogTitle>
            <DialogDescription>
              {editingProduct 
                ? 'Modifica la información del producto' 
                : 'Completa la información para crear un nuevo producto'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="product_id">ID Producto *</Label>
                <Input
                  id="product_id"
                  value={formData.product_id}
                  onChange={(e) => setFormData({ ...formData, product_id: e.target.value })}
                  required
                  disabled={!!editingProduct}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="product_name">Nombre del Producto *</Label>
                <Input
                  id="product_name"
                  value={formData.product_name}
                  onChange={(e) => setFormData({ ...formData, product_name: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="category_id">ID Categoría</Label>
                <Input
                  id="category_id"
                  value={formData.category_id || ''}
                  onChange={(e) => setFormData({ ...formData, category_id: e.target.value || undefined })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="category_name">Nombre Categoría</Label>
                <Input
                  id="category_name"
                  value={formData.category_name || ''}
                  onChange={(e) => setFormData({ ...formData, category_name: e.target.value || undefined })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="subcategory_id">ID Subcategoría</Label>
                <Input
                  id="subcategory_id"
                  value={formData.subcategory_id || ''}
                  onChange={(e) => setFormData({ ...formData, subcategory_id: e.target.value || undefined })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="subcategory_name">Nombre Subcategoría</Label>
                <Input
                  id="subcategory_name"
                  value={formData.subcategory_name || ''}
                  onChange={(e) => setFormData({ ...formData, subcategory_name: e.target.value || undefined })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="class_id">ID Clase</Label>
                <Input
                  id="class_id"
                  value={formData.class_id || ''}
                  onChange={(e) => setFormData({ ...formData, class_id: e.target.value || undefined })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="class_name">Nombre Clase</Label>
                <Input
                  id="class_name"
                  value={formData.class_name || ''}
                  onChange={(e) => setFormData({ ...formData, class_name: e.target.value || undefined })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="subclass_id">ID Subclase</Label>
                <Input
                  id="subclass_id"
                  value={formData.subclass_id || ''}
                  onChange={(e) => setFormData({ ...formData, subclass_id: e.target.value || undefined })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="subclass_name">Nombre Subclase</Label>
                <Input
                  id="subclass_name"
                  value={formData.subclass_name || ''}
                  onChange={(e) => setFormData({ ...formData, subclass_name: e.target.value || undefined })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="attr_1">Atributo 1</Label>
                <Input
                  id="attr_1"
                  value={formData.attr_1 || ''}
                  onChange={(e) => setFormData({ ...formData, attr_1: e.target.value || undefined })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="attr_2">Atributo 2</Label>
                <Input
                  id="attr_2"
                  value={formData.attr_2 || ''}
                  onChange={(e) => setFormData({ ...formData, attr_2: e.target.value || undefined })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="attr_3">Atributo 3</Label>
                <Input
                  id="attr_3"
                  value={formData.attr_3 || ''}
                  onChange={(e) => setFormData({ ...formData, attr_3: e.target.value || undefined })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="attr_4">Atributo 4</Label>
                <Input
                  id="attr_4"
                  value={formData.attr_4 || ''}
                  onChange={(e) => setFormData({ ...formData, attr_4: e.target.value || undefined })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="buyer_class">Buyer Class</Label>
                <Input
                  id="buyer_class"
                  value={formData.buyer_class || ''}
                  onChange={(e) => setFormData({ ...formData, buyer_class: e.target.value || undefined })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="category_hierarchy">Jerarquía de Categoría</Label>
                <Input
                  id="category_hierarchy"
                  value={formData.category_hierarchy || ''}
                  onChange={(e) => setFormData({ ...formData, category_hierarchy: e.target.value || undefined })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="weight_per_unit">Peso por Unidad</Label>
                <Input
                  id="weight_per_unit"
                  type="number"
                  step="0.01"
                  value={formData.weight_per_unit || ''}
                  onChange={(e) => setFormData({ ...formData, weight_per_unit: e.target.value ? parseFloat(e.target.value) : undefined })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cube_per_unit">Cubo por Unidad</Label>
                <Input
                  id="cube_per_unit"
                  type="number"
                  step="0.01"
                  value={formData.cube_per_unit || ''}
                  onChange={(e) => setFormData({ ...formData, cube_per_unit: e.target.value ? parseFloat(e.target.value) : undefined })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="units_per_case">Unidades por Caja</Label>
                <Input
                  id="units_per_case"
                  type="number"
                  value={formData.units_per_case || ''}
                  onChange={(e) => setFormData({ ...formData, units_per_case: e.target.value ? parseInt(e.target.value) : undefined })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="units_per_layer">Unidades por Capa</Label>
                <Input
                  id="units_per_layer"
                  type="number"
                  value={formData.units_per_layer || ''}
                  onChange={(e) => setFormData({ ...formData, units_per_layer: e.target.value ? parseInt(e.target.value) : undefined })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="units_per_pallet">Unidades por Pallet</Label>
                <Input
                  id="units_per_pallet"
                  type="number"
                  value={formData.units_per_pallet || ''}
                  onChange={(e) => setFormData({ ...formData, units_per_pallet: e.target.value ? parseInt(e.target.value) : undefined })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="default_service_level_goal">Nivel de Servicio Objetivo</Label>
                <Input
                  id="default_service_level_goal"
                  type="number"
                  step="0.01"
                  value={formData.default_service_level_goal || ''}
                  onChange={(e) => setFormData({ ...formData, default_service_level_goal: e.target.value ? parseFloat(e.target.value) : undefined })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="default_lead_time_days">Tiempo de Entrega (días)</Label>
                <Input
                  id="default_lead_time_days"
                  type="number"
                  value={formData.default_lead_time_days || ''}
                  onChange={(e) => setFormData({ ...formData, default_lead_time_days: e.target.value ? parseInt(e.target.value) : undefined })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="default_minimum_quantity">Cantidad Mínima</Label>
                <Input
                  id="default_minimum_quantity"
                  type="number"
                  value={formData.default_minimum_quantity || ''}
                  onChange={(e) => setFormData({ ...formData, default_minimum_quantity: e.target.value ? parseInt(e.target.value) : undefined })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="default_buying_multiple">Múltiplo de Compra</Label>
                <Input
                  id="default_buying_multiple"
                  type="number"
                  value={formData.default_buying_multiple || ''}
                  onChange={(e) => setFormData({ ...formData, default_buying_multiple: e.target.value ? parseInt(e.target.value) : undefined })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="default_purchase_price">Precio de Compra</Label>
                <Input
                  id="default_purchase_price"
                  type="number"
                  step="0.01"
                  value={formData.default_purchase_price || ''}
                  onChange={(e) => setFormData({ ...formData, default_purchase_price: e.target.value ? parseFloat(e.target.value) : undefined })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="status">Estado</Label>
                <Input
                  id="status"
                  value={formData.status || ''}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value || undefined })}
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-4">
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit">
                {editingProduct ? 'Actualizar' : 'Crear'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default MasterDataProductos;

