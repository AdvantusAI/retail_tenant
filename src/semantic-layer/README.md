# Semantic Layer - M8 Platform

Una capa semántica que abstrae la complejidad de las consultas SQL y permite crear dashboards dinámicos y editables en tiempo real.

## 📁 Estructura

```
semantic-layer/
├── types/                    # Definiciones de tipos TypeScript
│   ├── MetricDefinition.ts  # Tipos para métricas
│   ├── DimensionDefinition.ts # Tipos para dimensiones
│   └── DashboardSchema.ts   # Tipos para dashboards
├── registry/                # Registros de métricas y dimensiones
│   ├── metricsRegistry.ts   # 5 métricas core del negocio
│   └── dimensionsRegistry.ts # Dimensiones disponibles
├── services/                # Servicios de negocio
│   └── semanticLayerService.ts # Ejecutor de queries
└── hooks/                   # React hooks
    └── useMetric.ts         # Hook para consumir métricas
```

## 🎯 Conceptos Clave

### Métricas

Una **métrica** es un valor calculado del negocio (ej: Forecast Accuracy, Inventory Turnover).

Características:
- Definición declarativa
- Query SQL template
- Formato de visualización
- Dimensiones aplicables
- Soporte de tiempo real

### Dimensiones

Una **dimensión** es una forma de segmentar los datos (ej: Product, Customer, Time).

Características:
- Tabla de origen
- Atributos disponibles
- Jerarquías (drill-down)
- Granularidades temporales

### Dashboards

Un **dashboard** es una colección de widgets que visualizan métricas.

Características:
- Configuración en JSON
- Múltiples tipos de widgets
- Layout flexible
- Filtros globales y locales
- Actualización en tiempo real

## 🚀 Uso Básico

### 1. Consumir una métrica

```tsx
import { useMetric } from '@/semantic-layer/hooks';

function MyComponent() {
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

  return (
    <div>
      <h2>{metadata.name}</h2>
      <p>{data[0].formattedValue}</p>
    </div>
  );
}
```

### 2. Usar LiveWidget

```tsx
import { LiveWidget } from '@/components/live-dashboard';

function Dashboard() {
  const widget = {
    id: 'widget-1',
    title: 'Forecast Accuracy Trend',
    metricId: 'forecast_accuracy',
    chartType: 'line',
    filters: {
      date_from: '2024-01-01'
    },
    chartConfig: {
      showGrid: true,
      height: 300
    }
  };

  return <LiveWidget widget={widget} realtime={true} />;
}
```

### 3. Crear un dashboard completo

```tsx
const dashboardConfig = {
  id: 'my-dashboard',
  name: 'Mi Dashboard Personalizado',
  widgets: [
    {
      id: 'widget-1',
      metricId: 'forecast_accuracy',
      chartType: 'kpi',
      gridPosition: { x: 0, y: 0, w: 3, h: 3 }
    },
    {
      id: 'widget-2',
      metricId: 'inventory_turnover',
      chartType: 'line',
      dimensions: ['time'],
      gridPosition: { x: 3, y: 0, w: 9, h: 3 }
    }
  ]
};
```

## 📊 Métricas Disponibles

### 1. Forecast Accuracy
**ID**: `forecast_accuracy`
**Categoría**: Demand Planning
**Tipo**: Porcentaje
**Descripción**: Precisión del pronóstico de demanda

```tsx
useMetric('forecast_accuracy', {
  product_ids: ['PROD-001'],
  customer_ids: ['CUST-001'],
  date_from: '2024-01-01'
});
```

### 2. Inventory Turnover
**ID**: `inventory_turnover`
**Categoría**: Inventory Management
**Tipo**: Ratio
**Descripción**: Rotación de inventario

```tsx
useMetric('inventory_turnover', {
  location_ids: ['LOC-001'],
  product_ids: ['PROD-001']
});
```

### 3. Total Demand
**ID**: `total_demand`
**Categoría**: Demand Planning
**Tipo**: Suma
**Descripción**: Suma total de demanda en unidades

### 4. Fill Rate
**ID**: `fill_rate`
**Categoría**: Supply Chain
**Tipo**: Porcentaje
**Descripción**: Porcentaje de demanda satisfecha

### 5. Safety Stock Coverage
**ID**: `safety_stock_coverage`
**Categoría**: Inventory Management
**Tipo**: Ratio
**Descripción**: Días de cobertura del stock de seguridad

## 🔧 Agregar Nuevas Métricas

### Paso 1: Define la métrica

```typescript
// En src/semantic-layer/registry/metricsRegistry.ts

export const metricsRegistry = {
  // ... métricas existentes

  my_custom_metric: {
    id: 'my_custom_metric',
    name: 'Mi Métrica Personalizada',
    description: 'Descripción de la métrica',
    category: 'Mi Categoría',
    type: 'ratio',

    query: (filters: SemanticFilters) => ({
      table: 'mi_tabla',
      select: `
        product_id,
        SUM(cantidad) as value
      `,
      groupBy: ['product_id'],
      where: buildWhereClause(filters)
    }),

    format: (value: number) => value.toFixed(2),
    dimensions: ['product', 'customer'],

    realtime: {
      enabled: true,
      subscribeTable: 'mi_tabla',
      refreshInterval: 60000
    }
  }
};
```

### Paso 2: Úsala en tu dashboard

```tsx
const { data } = useMetric('my_custom_metric', { /* filters */ });
```

## 🎨 Tipos de Gráficos Disponibles

- **line**: Gráfico de líneas
- **bar**: Gráfico de barras
- **area**: Gráfico de área
- **pie**: Gráfico circular
- **kpi**: Tarjeta KPI con valor grande
- **table**: Tabla de datos

## ⚡ Tiempo Real

El semantic layer soporta actualizaciones en tiempo real usando Supabase Realtime:

```tsx
useMetric('forecast_accuracy', filters, {
  realtime: true,  // Habilitar tiempo real
  refreshInterval: 30000  // Refrescar cada 30 segundos (opcional)
});
```

## 🗃️ Base de Datos

### Tablas Creadas

La migración `20251215120000_create_semantic_layer_tables.sql` crea:

- `user_dashboards`: Almacena configuraciones de dashboards
- `custom_metrics`: Métricas personalizadas del usuario
- `dashboard_shares`: Compartir dashboards entre usuarios
- `dashboard_templates`: Templates predefinidos

### Función SQL

`execute_semantic_query(query_sql TEXT)`: Ejecuta queries dinámicas con protección SQL injection básica.

## 🔒 Seguridad

- Row Level Security (RLS) habilitado
- Usuarios solo ven sus propios dashboards
- Dashboards públicos son visibles para todos
- Dashboards compartidos solo visibles para usuarios autorizados

## 📝 Próximos Pasos (Fase 2+)

- [ ] Dashboard Builder visual con drag & drop
- [ ] Editor de métricas personalizado
- [ ] Exportar dashboards (PDF/Excel)
- [ ] Templates de dashboards avanzados
- [ ] Compartir dashboards con permisos granulares
- [ ] Alertas basadas en métricas
- [ ] Drill-down en gráficos
- [ ] Filtros globales interactivos

## 🛠️ Troubleshooting

### La métrica no carga datos

1. Verifica que la tabla existe en la base de datos
2. Revisa que los filtros sean correctos
3. Chequea la consola del navegador por errores SQL
4. Verifica los permisos RLS en Supabase

### El tiempo real no funciona

1. Asegúrate que `realtime: true` en las opciones
2. Verifica que la tabla tenga habilitado Realtime en Supabase
3. Chequea la consola por mensajes de suscripción
4. Revisa el filtro de suscripción (solo soporta filtros simples)

## 📚 Referencias

- [Supabase Realtime](https://supabase.com/docs/guides/realtime)
- [React Query](https://tanstack.com/query/latest)
- [Recharts Documentation](https://recharts.org/)
