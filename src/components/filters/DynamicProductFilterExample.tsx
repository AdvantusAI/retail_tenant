/**
 * DynamicProductFilter Usage Example
 *
 * This file demonstrates how to use the DynamicProductFilter component
 * in both dialog and inline modes.
 */

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DynamicProductFilter } from './DynamicProductFilter';
import { ProductHierarchyItem } from '@/types/productHierarchy';
import { Package } from 'lucide-react';

export const DynamicProductFilterExample = () => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogSelection, setDialogSelection] = useState<ProductHierarchyItem | null>(null);
  const [inlineSelection, setInlineSelection] = useState<ProductHierarchyItem | null>(null);

  /**
   * Format selection for display
   */
  const formatSelection = (item: ProductHierarchyItem | null): string => {
    if (!item) return 'Ninguno';

    switch (item.level) {
      case 'category':
        return `Categoría: ${item.category_name}`;
      case 'subcategory':
        return `Subcategoría: ${item.subcategory_name} (${item.category_name})`;
      case 'class':
        return `Clase: ${item.class_name} (${item.subcategory_name})`;
      case 'subclass':
        return `Subclase: ${item.subclass_name} (${item.class_name})`;
      case 'product':
        return `Producto: ${item.product_name} (ID: ${item.product_id})`;
      default:
        return 'Desconocido';
    }
  };

  return (
    <div className="p-8 space-y-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-2">Filtro de Productos Dinámico</h1>
        <p className="text-muted-foreground mb-8">
          Ejemplo de uso del componente DynamicProductFilter en modo diálogo e inline.
        </p>

        {/* Dialog Mode Example */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Modo Diálogo</CardTitle>
            <CardDescription>
              Abre un diálogo modal para seleccionar productos de la jerarquía.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button onClick={() => setDialogOpen(true)} className="w-full">
              <Package className="h-4 w-4 mr-2" />
              Seleccionar Producto (Diálogo)
            </Button>

            <div className="p-4 bg-muted rounded-md">
              <p className="text-sm font-medium mb-1">Selección actual:</p>
              <p className="text-sm text-muted-foreground">
                {formatSelection(dialogSelection)}
              </p>
              {dialogSelection && (
                <div className="mt-2 text-xs font-mono bg-background p-2 rounded">
                  <pre>{JSON.stringify(dialogSelection, null, 2)}</pre>
                </div>
              )}
            </div>

            {/* Dialog Component */}
            <DynamicProductFilter
              mode="dialog"
              open={dialogOpen}
              onOpenChange={setDialogOpen}
              selectedItem={dialogSelection}
              onSelectionChange={setDialogSelection}
              placeholder="Buscar por código o nombre..."
              showClearButton={true}
            />
          </CardContent>
        </Card>

        {/* Inline Mode Example */}
        <Card>
          <CardHeader>
            <CardTitle>Modo Inline</CardTitle>
            <CardDescription>
              Muestra el filtro directamente en la página sin diálogo.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <DynamicProductFilter
              mode="inline"
              selectedItem={inlineSelection}
              onSelectionChange={setInlineSelection}
              placeholder="Buscar productos..."
              showClearButton={true}
            />

            <div className="p-4 bg-muted rounded-md">
              <p className="text-sm font-medium mb-1">Selección actual:</p>
              <p className="text-sm text-muted-foreground">
                {formatSelection(inlineSelection)}
              </p>
              {inlineSelection && (
                <div className="mt-2 text-xs font-mono bg-background p-2 rounded">
                  <pre>{JSON.stringify(inlineSelection, null, 2)}</pre>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Code Examples */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Ejemplos de Código</CardTitle>
            <CardDescription>
              Cómo integrar el componente en tu aplicación.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h3 className="text-sm font-semibold mb-2">Modo Diálogo:</h3>
              <pre className="text-xs bg-muted p-4 rounded-md overflow-x-auto">
{`const [open, setOpen] = useState(false);
const [selected, setSelected] = useState<ProductHierarchyItem | null>(null);

<Button onClick={() => setOpen(true)}>
  Seleccionar Producto
</Button>

<DynamicProductFilter
  mode="dialog"
  open={open}
  onOpenChange={setOpen}
  selectedItem={selected}
  onSelectionChange={setSelected}
/>`}
              </pre>
            </div>

            <div>
              <h3 className="text-sm font-semibold mb-2">Modo Inline:</h3>
              <pre className="text-xs bg-muted p-4 rounded-md overflow-x-auto">
{`const [selected, setSelected] = useState<ProductHierarchyItem | null>(null);

<DynamicProductFilter
  mode="inline"
  selectedItem={selected}
  onSelectionChange={setSelected}
/>`}
              </pre>
            </div>

            <div>
              <h3 className="text-sm font-semibold mb-2">Obtener IDs para consultas:</h3>
              <pre className="text-xs bg-muted p-4 rounded-md overflow-x-auto">
{`// Filtrar según el nivel seleccionado
const applyFilter = (item: ProductHierarchyItem) => {
  let query = supabase.from('productos').select('*');

  switch (item.level) {
    case 'category':
      query = query.eq('category_id', item.category_id);
      break;
    case 'subcategory':
      query = query.eq('subcategory_id', item.subcategory_id);
      break;
    case 'product':
      query = query.eq('product_id', item.product_id);
      break;
  }

  return query;
};`}
              </pre>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default DynamicProductFilterExample;
