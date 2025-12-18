# Sistema de Filtros de Productos Dinámicos

## 📋 Resumen

Sistema centralizado de filtros de productos que permite configurar dinámicamente los niveles de jerarquía (category → subcategory → class → subclass → product) desde la base de datos, con selección a cualquier nivel.

## ✅ Estado de Implementación

**Fase 1: Infraestructura Base - ✅ COMPLETADA**

- ✅ Migración de base de datos (`20251217120000_create_product_hierarchy_config.sql`)
- ✅ Tipos TypeScript (`src/types/productHierarchy.ts`)
- ✅ Hook de configuración (`src/hooks/useProductHierarchyConfig.ts`)
- ✅ Componente dinámico (`src/components/filters/DynamicProductFilter.tsx`)
- ✅ Ejemplo de uso (`src/components/filters/DynamicProductFilterExample.tsx`)

**Fase 2: Migración de Componentes - ⏸️ PENDIENTE**

## 🚀 Inicio Rápido

### 1. Aplicar la Migración de Base de Datos

La migración SQL está lista en:
```
supabase/migrations/20251217120000_create_product_hierarchy_config.sql
```

**Opción A: Supabase CLI (Recomendado)**
```bash
cd m8_platform_sandbox
npx supabase db push
```

**Opción B: SQL Editor en Supabase Dashboard**
1. Abre el proyecto en https://supabase.com/dashboard
2. Ve a "SQL Editor"
3. Copia y pega el contenido de la migración
4. Ejecuta el script

La migración creará:
- Tabla `m8_schema.product_hierarchy_config`
- Configuración por defecto con todos los 5 niveles
- RLS policies (lectura para todos, escritura solo admin)
- Función helper `get_active_hierarchy_config()`
- Trigger para asegurar solo una config activa

### 2. Usar el Componente

#### Modo Diálogo (Recomendado para formularios)

```typescript
import { useState } from 'react';
import { DynamicProductFilter } from '@/components/filters/DynamicProductFilter';
import { ProductHierarchyItem } from '@/types/productHierarchy';

function MyComponent() {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<ProductHierarchyItem | null>(null);

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        Seleccionar Producto
      </Button>

      <DynamicProductFilter
        mode="dialog"
        open={open}
        onOpenChange={setOpen}
        selectedItem={selected}
        onSelectionChange={setSelected}
      />

      {selected && (
        <div>Seleccionaste: {selected.product_name}</div>
      )}
    </>
  );
}
```

#### Modo Inline (Para paneles de filtros)

```typescript
import { useState } from 'react';
import { DynamicProductFilter } from '@/components/filters/DynamicProductFilter';
import { ProductHierarchyItem } from '@/types/productHierarchy';

function FilterPanel() {
  const [selected, setSelected] = useState<ProductHierarchyItem | null>(null);

  return (
    <div className="p-4">
      <h3>Filtrar por Producto</h3>
      <DynamicProductFilter
        mode="inline"
        selectedItem={selected}
        onSelectionChange={setSelected}
      />
    </div>
  );
}
```

### 3. Aplicar Filtros a Consultas

```typescript
const applyProductFilter = async (item: ProductHierarchyItem | null) => {
  let query = supabase.from('forecast_data').select('*');

  if (!item) return query;

  // Filtrar según el nivel seleccionado
  switch (item.level) {
    case 'category':
      query = query.eq('category_id', item.category_id);
      break;

    case 'subcategory':
      query = query.eq('subcategory_id', item.subcategory_id);
      break;

    case 'class':
      query = query.eq('class_id', item.class_id);
      break;

    case 'subclass':
      query = query.eq('subclass_id', item.subclass_id);
      break;

    case 'product':
      query = query.eq('product_id', item.product_id);
      break;
  }

  return query;
};
```

## 🏗️ Arquitectura

### Componentes Principales

```
src/
├── types/productHierarchy.ts              # Tipos TypeScript
├── hooks/useProductHierarchyConfig.ts     # Hook de configuración
└── components/filters/
    ├── DynamicProductFilter.tsx           # Componente principal
    └── DynamicProductFilterExample.tsx    # Ejemplos de uso
```

### Base de Datos

```sql
-- Tabla de configuración
m8_schema.product_hierarchy_config
  ├── enabled_levels: JSONB array ['category', 'subcategory', ...]
  ├── level_metadata: JSONB object con labels, orden, iconos
  ├── is_active: boolean
  └── ...

-- Función helper
m8_schema.get_active_hierarchy_config()
  └── Retorna config activa como JSONB
```

## ⚙️ Configuración

### Ver Configuración Actual

```sql
SELECT * FROM m8_schema.product_hierarchy_config WHERE is_active = true;
```

### Cambiar Niveles Habilitados

```sql
-- Ejemplo: Solo usar 3 niveles (category, subcategory, product)
UPDATE m8_schema.product_hierarchy_config
SET
  enabled_levels = '["category", "subcategory", "product"]'::jsonb,
  level_metadata = '{
    "category": {"label": "Categoría", "order": 1, "visible": true, "field": "category_name", "icon": "Folder"},
    "subcategory": {"label": "Subcategoría", "order": 2, "visible": true, "field": "subcategory_name", "icon": "FolderOpen"},
    "class": {"label": "Clase", "order": 3, "visible": false, "field": "class_name", "icon": "Layers"},
    "subclass": {"label": "Subclase", "order": 4, "visible": false, "field": "subclass_name", "icon": "Tag"},
    "product": {"label": "Producto", "order": 5, "visible": true, "field": "product_name", "icon": "Package"}
  }'::jsonb
WHERE config_name = 'default';
```

### Personalizar Labels

```sql
-- Ejemplo: Cambiar labels a inglés
UPDATE m8_schema.product_hierarchy_config
SET
  level_metadata = jsonb_set(
    level_metadata,
    '{category,label}',
    '"Category"'::jsonb
  )
WHERE config_name = 'default';
```

## 🔧 Características

### ✅ Implementadas

- ✅ Configuración centralizada en base de datos
- ✅ Renderizado dinámico de niveles jerárquicos
- ✅ Selección a cualquier nivel
- ✅ Búsqueda con auto-expansión
- ✅ Modos dialog e inline
- ✅ Iconos personalizables por nivel
- ✅ Loading states y error handling
- ✅ Type-safe (TypeScript completo)
- ✅ Cacheo de configuración
- ✅ RLS policies

### 🔜 Próximas Mejoras (Fase 2)

- ⏸️ Migrar FilterDropdown.tsx
- ⏸️ Migrar ProductFilterDialog.tsx
- ⏸️ Migrar PlannerDashboard.tsx
- ⏸️ Migrar DimensionFilter.tsx
- ⏸️ Migrar GlobalFilters.tsx

### 💡 Futuras Features

- Multi-selección de productos
- Guardar presets de filtros por usuario
- Exportar/importar configuraciones
- Estadísticas de uso de filtros
- Filtros compuestos (AND/OR logic)

## 🧪 Testing

### Probar el Componente

1. Ejecuta la aplicación:
```bash
cd m8_platform_sandbox
npm run dev
```

2. Crea una ruta de prueba (opcional):
```typescript
// src/pages/FilterTest.tsx
import { DynamicProductFilterExample } from '@/components/filters/DynamicProductFilterExample';

export default function FilterTest() {
  return <DynamicProductFilterExample />;
}
```

3. Agrega la ruta en tu router:
```typescript
// src/App.tsx o donde manejes rutas
<Route path="/filter-test" element={<FilterTest />} />
```

### Verificar Configuración

```typescript
import { useProductHierarchyConfig } from '@/hooks/useProductHierarchyConfig';

function ConfigDebug() {
  const { config, loading, getEnabledLevels } = useProductHierarchyConfig();

  if (loading) return <div>Loading...</div>;

  return (
    <pre>{JSON.stringify({
      enabled: getEnabledLevels(),
      metadata: config.level_metadata
    }, null, 2)}</pre>
  );
}
```

## 📝 Notas Técnicas

### Performance

- Hook cachea configuración localmente (solo 1 query al inicio)
- Queries de productos limitadas a 1000 registros
- Debounce en búsqueda (300ms)
- Virtualización pendiente para listas muy grandes

### Seguridad

- RLS habilitado en tabla de configuración
- Solo usuarios autenticados pueden leer
- Solo administradores pueden modificar
- Función RPC con SECURITY DEFINER

### Compatibilidad

- Funciona sin cambios en componentes existentes
- Valores por defecto aseguran operación sin config
- Backward compatible con FilterDropdown actual

## 🐛 Troubleshooting

### La configuración no carga

```typescript
// Verificar en consola del navegador
const { error } = await supabase.schema('m8_schema').rpc('get_active_hierarchy_config');
console.log(error); // Ver error específico
```

### Los productos no aparecen

1. Verificar que la tabla `m8_schema.products` tenga datos
2. Verificar que los campos existan: `category_id`, `category_name`, etc.
3. Revisar RLS policies en la tabla products

### Error de permisos

```sql
-- Verificar permisos
SELECT tablename, rowsecurity FROM pg_tables WHERE schemaname = 'm8_schema' AND tablename = 'product_hierarchy_config';

-- Verificar policies
SELECT * FROM pg_policies WHERE schemaname = 'm8_schema' AND tablename = 'product_hierarchy_config';
```

## 📚 Recursos

- Plan completo: `C:\Users\vhvaz\.claude\plans\proud-frolicking-beaver.md`
- Migración SQL: `supabase/migrations/20251217120000_create_product_hierarchy_config.sql`
- Tipos: `src/types/productHierarchy.ts`
- Hook: `src/hooks/useProductHierarchyConfig.ts`
- Componente: `src/components/filters/DynamicProductFilter.tsx`
- Ejemplo: `src/components/filters/DynamicProductFilterExample.tsx`

## 🤝 Contribuir

Para modificar o extender el sistema:

1. Los cambios en la estructura deben empezar en la tabla de configuración
2. Actualizar tipos TypeScript si cambia la estructura
3. Actualizar hook si cambia la lógica de carga
4. Probar con diferentes configuraciones de niveles

## 📄 Licencia

Parte del proyecto retail_tenant - Uso interno.
