# 🚀 Semantic Layer - Guía de Instalación y Uso

## ✅ Fase 1 Completada

Se ha implementado exitosamente la **Fase 1** del Semantic Layer con las siguientes características:

### Componentes Implementados

#### 1. **Estructura de Tipos TypeScript** ✓
- `MetricDefinition.ts` - Definiciones de métricas
- `DimensionDefinition.ts` - Definiciones de dimensiones
- `DashboardSchema.ts` - Esquemas de dashboards

#### 2. **Registros de Métricas y Dimensiones** ✓
- 5 métricas core implementadas:
  - Forecast Accuracy
  - Inventory Turnover
  - Total Demand
  - Fill Rate
  - Safety Stock Coverage

- 5 dimensiones base:
  - Product
  - Customer
  - Location
  - Supplier
  - Time

#### 3. **Servicio de Capa Semántica** ✓
- `semanticLayerService.ts` - Ejecutor de queries con soporte para joins y filtros

#### 4. **Hook React con Tiempo Real** ✓
- `useMetric` - Hook para consumir métricas con soporte de Supabase Realtime

#### 5. **Componente de Visualización** ✓
- `LiveWidget` - Componente para renderizar métricas con múltiples tipos de gráficos
  - Line charts
  - Bar charts
  - Area charts
  - Pie charts
  - KPI cards
  - Tables

#### 6. **Página Dashboard Studio** ✓
- Interfaz para crear y gestionar dashboards
- Galería de templates predefinidos
- Vista previa de dashboards
- Catálogo de métricas disponibles

#### 7. **Migración de Base de Datos** ✓
- Tablas creadas:
  - `user_dashboards` - Almacena dashboards de usuarios
  - `custom_metrics` - Métricas personalizadas
  - `dashboard_shares` - Compartir dashboards
  - `dashboard_templates` - Templates predefinidos
- Row Level Security (RLS) configurado
- 3 templates predefinidos insertados

#### 8. **Integración en la Aplicación** ✓
- Ruta agregada al `App.tsx`
- Entrada en el sidebar "Dashboard Studio"

---

## 📋 Pasos para Activar el Semantic Layer

### Paso 1: Aplicar la Migración de Base de Datos

Ejecuta la migración para crear las tablas necesarias:

```bash
# Opción A: Usando Supabase CLI (recomendado)
npx supabase db push

# Opción B: Aplicar manualmente
# 1. Abre Supabase Dashboard (https://app.supabase.com)
# 2. Ve a SQL Editor
# 3. Copia el contenido de:
#    supabase/migrations/20251215120000_create_semantic_layer_tables.sql
# 4. Ejecuta el script
```

### Paso 2: Verificar Instalación de Dependencias

Todas las dependencias ya están instaladas en el proyecto:
- ✅ React Query (@tanstack/react-query)
- ✅ Recharts
- ✅ Supabase Client
- ✅ Lucide Icons

### Paso 3: Acceder al Dashboard Studio

1. Inicia la aplicación:
   ```bash
   npm run dev
   ```

2. Navega a: **Dashboard Studio** en el sidebar (sección Forecasting)

3. O accede directamente a: `http://localhost:5173/dashboard-studio`

---

## 🎯 Cómo Usar el Semantic Layer

### Ejemplo 1: Usar una Métrica en un Componente

```tsx
import { useMetric } from '@/semantic-layer/hooks';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

function ForecastAccuracyCard() {
  const { data, isLoading, metadata } = useMetric(
    'forecast_accuracy',
    {
      product_ids: ['PROD-001'],
      date_from: '2024-01-01',
      date_to: '2024-12-31'
    },
    { realtime: true }
  );

  if (isLoading) return <div>Cargando...</div>;

  const latestValue = data?.[data.length - 1];

  return (
    <Card>
      <CardHeader>
        <CardTitle>{metadata?.name}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-4xl font-bold">
          {latestValue?.formattedValue}
        </div>
        <p className="text-sm text-gray-500">{metadata?.description}</p>
      </CardContent>
    </Card>
  );
}
```

### Ejemplo 2: Crear un Dashboard Desde un Template

1. Ve a **Dashboard Studio**
2. Selecciona la pestaña **Templates**
3. Elige un template (ej: "Forecast Accuracy Overview")
4. Haz clic en **"Usar Template"**
5. El dashboard se creará automáticamente en **Mis Dashboards**

### Ejemplo 3: Agregar Widgets con LiveWidget

```tsx
import { LiveWidget } from '@/components/live-dashboard';

function MyDashboard() {
  const widgets = [
    {
      id: 'widget-1',
      title: 'Forecast Accuracy',
      metricId: 'forecast_accuracy',
      chartType: 'kpi' as const,
      filters: {},
      realtime: true
    },
    {
      id: 'widget-2',
      title: 'Demand Trend',
      metricId: 'total_demand',
      chartType: 'line' as const,
      dimensions: ['time'],
      filters: { date_from: '2024-01-01' },
      chartConfig: {
        showGrid: true,
        height: 300
      }
    }
  ];

  return (
    <div className="grid grid-cols-12 gap-4">
      {widgets.map(widget => (
        <div key={widget.id} className="col-span-6">
          <LiveWidget widget={widget} realtime={widget.realtime} />
        </div>
      ))}
    </div>
  );
}
```

---

## 📊 Métricas Disponibles

| Métrica | ID | Tipo | Descripción | Tiempo Real |
|---------|-----|------|-------------|-------------|
| Forecast Accuracy | `forecast_accuracy` | % | Precisión del pronóstico | ✅ |
| Inventory Turnover | `inventory_turnover` | Ratio | Rotación de inventario | ✅ |
| Total Demand | `total_demand` | Sum | Demanda total en unidades | ✅ |
| Fill Rate | `fill_rate` | % | Tasa de cumplimiento | ✅ |
| Safety Stock Coverage | `safety_stock_coverage` | Días | Cobertura de stock | ✅ |

---

## 🔧 Agregar una Nueva Métrica

### 1. Define la métrica en el registry

Edita `src/semantic-layer/registry/metricsRegistry.ts`:

```typescript
export const metricsRegistry = {
  // ... métricas existentes

  order_fulfillment_time: {
    id: 'order_fulfillment_time',
    name: 'Order Fulfillment Time',
    description: 'Tiempo promedio de cumplimiento de órdenes en días',
    category: 'Supply Chain',
    type: 'average',

    query: (filters: SemanticFilters) => ({
      table: 'purchase_orders',
      select: `
        location_node_id,
        AVG(EXTRACT(DAY FROM (shipped_date - order_date))) as value
      `,
      groupBy: ['location_node_id'],
      where: buildWhereClause(filters),
      timeColumn: 'order_date'
    }),

    format: (value: number) => `${value.toFixed(1)} días`,
    dimensions: ['location', 'supplier', 'time'],

    realtime: {
      enabled: true,
      subscribeTable: 'purchase_orders',
      refreshInterval: 120000
    },

    unit: 'days',
    decimals: 1,
    suffix: ' días'
  }
};
```

### 2. Úsala en tu dashboard

```tsx
const { data } = useMetric('order_fulfillment_time', {
  location_ids: ['LOC-001'],
  date_from: '2024-01-01'
});
```

---

## 🎨 Tipos de Visualización Soportados

### Line Chart
```tsx
<LiveWidget widget={{
  ...widget,
  chartType: 'line',
  chartConfig: {
    showGrid: true,
    showLegend: true,
    xAxisLabel: 'Fecha',
    yAxisLabel: 'Valor'
  }
}} />
```

### Bar Chart
```tsx
chartType: 'bar'
```

### Area Chart
```tsx
chartType: 'area'
```

### Pie Chart
```tsx
chartType: 'pie'
```

### KPI Card
```tsx
chartType: 'kpi'
// Muestra: Valor grande + tendencia + mini sparkline
```

### Table
```tsx
chartType: 'table'
```

---

## ⚡ Tiempo Real

### Habilitar actualizaciones en tiempo real

```tsx
useMetric('forecast_accuracy', filters, {
  realtime: true,           // Activar Realtime
  refreshInterval: 30000    // Refrescar cada 30 segundos (opcional)
});
```

### Cómo funciona

1. El hook se suscribe a cambios en la tabla de Supabase
2. Cuando hay un INSERT/UPDATE/DELETE, se ejecuta una callback
3. La query se invalida y se refetch automáticamente
4. El componente se re-renderiza con los nuevos datos

### Requisitos

- La tabla debe tener Realtime habilitado en Supabase
- Los filtros complejos se procesan en el cliente

---

## 🗂️ Estructura de Archivos

```
src/
├── semantic-layer/
│   ├── types/                    # Tipos TypeScript
│   │   ├── MetricDefinition.ts
│   │   ├── DimensionDefinition.ts
│   │   └── DashboardSchema.ts
│   ├── registry/                 # Registros
│   │   ├── metricsRegistry.ts    # 5 métricas
│   │   └── dimensionsRegistry.ts # 5 dimensiones
│   ├── services/
│   │   └── semanticLayerService.ts
│   ├── hooks/
│   │   └── useMetric.ts
│   ├── index.ts                  # Exports principales
│   └── README.md                 # Documentación técnica
│
├── components/
│   └── live-dashboard/
│       ├── LiveWidget.tsx        # Widget de visualización
│       └── index.ts
│
├── pages/
│   └── DashboardStudio.tsx       # Página principal
│
└── supabase/
    └── migrations/
        └── 20251215120000_create_semantic_layer_tables.sql
```

---

## 🐛 Troubleshooting

### Problema: "Metric not found"

**Solución**: Verifica que el `metricId` existe en `metricsRegistry.ts`

```tsx
import { getAllMetrics } from '@/semantic-layer/registry';
console.log(getAllMetrics()); // Ver todas las métricas
```

### Problema: No carga datos

**Solución**: Revisa la consola del navegador
1. Verifica errores SQL
2. Chequea que las tablas existen
3. Revisa los permisos RLS en Supabase

### Problema: Realtime no funciona

**Solución**:
1. Habilita Realtime en Supabase Dashboard:
   - Database > Replication > Enable realtime for table
2. Verifica la suscripción en consola:
   ```
   [useMetric] Setting up realtime subscription for forecast_accuracy
   [useMetric] Subscription status: SUBSCRIBED
   ```

### Problema: Error al guardar dashboard

**Solución**:
1. Verifica que aplicaste la migración SQL
2. Chequea que estás autenticado
3. Revisa RLS policies en Supabase

---

## 📈 Próximos Pasos (Fases Futuras)

### Fase 2: Dashboard Builder (2 semanas)
- [ ] Editor visual con drag & drop
- [ ] Librería de widgets arrastrables
- [ ] Configurador de widgets
- [ ] Sistema de guardado de layouts

### Fase 3: Tiempo Real Avanzado (1-2 semanas)
- [ ] Notificaciones de cambios
- [ ] Auto-refresh configurable por widget
- [ ] Indicadores visuales de actualización

### Fase 4: Features Avanzados (1 semana)
- [ ] Compartir dashboards con permisos
- [ ] Exportar a PDF/Excel
- [ ] Templates adicionales
- [ ] Drill-down en gráficos

---

## 📚 Recursos Adicionales

- **Documentación Técnica**: `src/semantic-layer/README.md`
- **Ejemplos de Métricas**: `src/semantic-layer/registry/metricsRegistry.ts`
- **Tipos TypeScript**: `src/semantic-layer/types/`

---

## 🎉 ¡Listo para Usar!

El Semantic Layer está completamente funcional. Puedes:

1. ✅ Ver dashboards en Dashboard Studio
2. ✅ Usar templates predefinidos
3. ✅ Consumir métricas en tus componentes
4. ✅ Crear widgets con tiempo real
5. ✅ Agregar nuevas métricas fácilmente

**Siguiente paso recomendado**: Explora Dashboard Studio y crea tu primer dashboard desde un template.
