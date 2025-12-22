# NPI Launch Module - Technical Documentation

> **New Product Introduction (NPI)** - Sistema completo para planificación de lanzamiento de productos con forecasting AI y supply planning.

## 📋 Tabla de Contenidos

- [Arquitectura](#arquitectura)
- [Estructura de Carpetas](#estructura-de-carpetas)
- [Servicios Core](#servicios-core)
- [Hooks Personalizados](#hooks-personalizados)
- [Ejemplos de Uso](#ejemplos-de-uso)
- [Guía de Desarrollo](#guía-de-desarrollo)

---

## 🏗️ Arquitectura

El módulo NPI sigue una arquitectura en capas con separación clara de responsabilidades:

```
┌─────────────────────────────────────────────────────┐
│                  UI Layer (React)                   │
│         components/steps/*.tsx, pages/*.tsx         │
└────────────────┬────────────────────────────────────┘
                 │
┌────────────────▼────────────────────────────────────┐
│              Hooks Layer (React)                    │
│        useAutoSave, useSupplyCalculator,            │
│        useStaticConfig                              │
└────────────────┬────────────────────────────────────┘
                 │
┌────────────────▼────────────────────────────────────┐
│            Services Layer (Pure TS)                 │
│   calculator, risk-assessment, formatters           │
│   ↓ Lógica de negocio pura (100% testeable)        │
└────────────────┬────────────────────────────────────┘
                 │
┌────────────────▼────────────────────────────────────┐
│          Configuration Layer                        │
│        static-data, types, constants                │
└─────────────────────────────────────────────────────┘
```

### Principios Arquitectónicos

1. **Separation of Concerns**: UI, lógica de negocio, y configuración están separados
2. **Pure Functions**: Los servicios no tienen side effects (testeables sin mocks)
3. **Type Safety**: TypeScript estricto en todas las capas
4. **Reutilización**: Servicios y hooks pueden usarse en cualquier contexto
5. **Performance**: Debouncing, memoización, y deduplicación integrados

---

## 📁 Estructura de Carpetas

```
src/components/features/launches/
├── components/
│   ├── steps/               # Step components del wizard
│   │   ├── BasicsStep.tsx
│   │   ├── AnalogsStep.tsx
│   │   ├── MarketStep.tsx
│   │   ├── CannibalizationStep.tsx
│   │   ├── ScenariosStep.tsx
│   │   ├── SupplyPlanningStep.tsx
│   │   └── ReviewStep.tsx
│   └── LaunchWizardLayout.tsx
│
├── hooks/
│   ├── useAutoSave.ts       # ✨ Auto-save optimizado
│   └── useSupplyCalculator.ts # ✨ Cálculos de supply planning
│
├── services/
│   ├── launches.ts          # API service
│   ├── config/
│   │   └── static-data.ts   # ✨ Configuración centralizada
│   └── supply-planning/
│       ├── types.ts         # ✨ Interfaces compartidas
│       ├── calculator.ts    # ✨ Lógica de cálculos
│       └── risk-assessment.ts # ✨ Evaluación de riesgos
│
├── stores/
│   └── launchWizard.ts      # Zustand state management
│
├── types/
│   └── index.ts             # Type definitions
│
├── utils/
│   └── formatters.ts        # ✨ Utilidades de formato
│
├── i18n/
│   └── translations.json    # Internacionalización
│
├── pages/
│   ├── Landing.tsx          # Página de entrada
│   └── Wizard.tsx           # Wizard principal
│
└── README.md                # Este archivo

✨ = Archivos creados en la refactorización
```

---

## 🔧 Servicios Core

### 1. Supply Plan Calculator (`services/supply-planning/calculator.ts`)

**Propósito**: Lógica pura para cálculos de producción, inventario, y supply planning.

**Funciones principales**:
- `calculateProductionBatches()` - Calcula batches de producción con MOQ constraints
- `generatePhaseOutPlan()` - Plan de reducción gradual de inventario
- `calculateInventoryUtilization()` - Métricas de aprovechamiento
- `calculateNewProductPlan()` - Plan completo para nuevo producto
- `calculateReplacementPlan()` - Plan para producto de reemplazo

**Ejemplo de uso**:
```typescript
import { supplyCalculator } from './services/supply-planning/calculator';

const plan = supplyCalculator.calculateNewProductPlan({
  demandForecast: [
    { date: '2025-01-01', value: 1000 },
    { date: '2025-02-01', value: 1500 },
    { date: '2025-03-01', value: 2000 },
  ],
  supplySignals: {
    leadTimeDays: 60,
    moq: 5000,
    capacityFlag: false,
  },
  launchDate: new Date('2025-03-01'),
});

console.log(`Producir: ${plan.totalQuantityNeeded} unidades`);
console.log(`En ${plan.productionSchedule.length} batches`);
plan.productionSchedule.forEach(batch => {
  console.log(`Batch ${batch.batchNumber}: ${batch.quantity} units @ $${batch.cost}`);
});
```

**Ventajas**:
- ✅ 100% testeable (pure functions)
- ✅ Sin dependencias de React
- ✅ Reutilizable en backend/CLI/workers

---

### 2. Risk Assessor (`services/supply-planning/risk-assessment.ts`)

**Propósito**: Evaluación de riesgos en supply planning.

**Funciones principales**:
- `assessNewProductRisks()` - Riesgos para lanzamiento nuevo
- `assessReplacementRisks()` - Riesgos para reemplazo con inventario
- `calculateOverallRisk()` - Nivel general de riesgo
- `performRiskAssessment()` - Assessment completo
- `getRiskColor()`, `getRiskBadgeVariant()` - Helpers UI

**Tipos de riesgos detectados**:
- **Capacity**: Constraints de proveedor
- **Timeline**: Fechas en el pasado, entregas tardías
- **Inventory**: Overstock, underutilization
- **Demand**: Shortfall de supply

**Ejemplo de uso**:
```typescript
import { riskAssessor } from './services/supply-planning/risk-assessment';

const assessment = riskAssessor.performRiskAssessment({
  supplySignals: { capacityFlag: true, leadTimeDays: 90, moq: 10000 },
  batches: [...],
  launchDate: new Date('2025-06-01'),
  totalDemand: 50000,
});

console.log(`Riesgo general: ${assessment.overallRisk}`); // 'low' | 'medium' | 'high'
assessment.risks.forEach(risk => {
  console.log(`[${risk.severity.toUpperCase()}] ${risk.type}:`);
  console.log(`  - ${risk.description}`);
  console.log(`  - Mitigation: ${risk.mitigation}`);
});
```

**Thresholds configurables**:
```typescript
// services/config/static-data.ts
export const RISK_THRESHOLDS = {
  overstock: {
    high: 1.5,    // Inventario > 150% de demand
    medium: 1.2,  // Inventario > 120% de demand
  },
  underutilization: {
    low: 0.1,     // Inventario < 10% de demand
  },
};
```

---

### 3. Formatters (`utils/formatters.ts`)

**Propósito**: Formateo consistente de números, monedas, fechas, etc.

**Funciones disponibles**:
```typescript
import { formatters } from './utils/formatters';

// Números
formatters.number(1234567)
// → "1,234,567"

// Moneda
formatters.currency(1234.56)
// → "$1,234.56"
formatters.currency(1234.56, { currency: 'MXN', locale: 'es-MX' })
// → "$1,234.56"

// Porcentajes
formatters.percentage(0.1567)
// → "15.67%"
formatters.percentage(15.67, { decimals: 0, isDecimal: false })
// → "16%"

// Fechas
formatters.date('2025-12-25')
// → "December 25, 2025"
formatters.date(new Date(), { style: 'short' })
// → "12/25/25"

// Tiempo relativo
formatters.relativeTime(new Date('2024-12-17'))
// → "2 days ago"

// Números compactos
formatters.compact(1234567)
// → "1.2M"

// Tamaño de archivos
formatters.fileSize(1048576)
// → "1.0 MB"
```

**Uso en componentes**:
```typescript
import { formatNumber, formatCurrency } from '@/utils/formatters';

function SupplyPlanResults({ plan }) {
  return (
    <div>
      <p>Cantidad: {formatNumber(plan.totalQuantityNeeded)} units</p>
      <p>Costo: {formatCurrency(plan.cost)}</p>
    </div>
  );
}
```

---

### 4. Static Configuration (`services/config/static-data.ts`)

**Propósito**: Configuración centralizada (categorías, marcas, costos, etc.)

**Estructura**:
```typescript
export const PRODUCT_CONFIG = {
  categories: [
    { value: 'Beverages/Cola', label: 'Beverages / Cola' },
    // ... más categorías
  ],
  brands: [...],
  uoms: ['EA', 'CA', 'PK', 'BX'],
  defaultUom: 'EA',
};

export const DISTRIBUTION_CONFIG = {
  locations: [
    { id: 'DC_MEX', label: 'Mexico City DC' },
    // ... más locations
  ],
  channels: [...],
};

export const SUPPLY_CONFIG = {
  defaultTransitionWeeks: 4,
  transitionWeeksRange: { min: 1, max: 12 },
  inventoryTransferCostMultiplier: 0.5,
  productionCostPerUnit: 2.5,
  batchStaggerDays: 14,
};

export const RISK_THRESHOLDS = {
  overstock: { high: 1.5, medium: 1.2 },
  underutilization: { low: 0.1 },
};
```

**Uso con hook**:
```typescript
import { useStaticConfig } from './services/config/static-data';

function MyComponent() {
  const { products, distribution, supply } = useStaticConfig();

  return (
    <select>
      {products.categories.map(cat => (
        <option key={cat.value} value={cat.value}>
          {cat.label}
        </option>
      ))}
    </select>
  );
}
```

**Ventajas**:
- ✅ Single source of truth
- ✅ Fácil de modificar (un solo lugar)
- ✅ Type-safe con TypeScript
- ✅ Preparado para data dinámica (futuro)

---

## 🎣 Hooks Personalizados

### 1. useAutoSave

**Propósito**: Auto-guardado optimizado para formularios con React Hook Form.

**Características**:
- ✅ Debouncing configurable
- ✅ Deduplicación (solo guarda si cambió)
- ✅ Sin memory leaks
- ✅ Prevención de guardados concurrentes
- ✅ Validación opcional
- ✅ Callbacks lifecycle

**Uso básico**:
```typescript
import { useAutoSave } from './hooks/useAutoSave';
import { useForm } from 'react-hook-form';

function MyForm() {
  const form = useForm<FormData>();
  const { updateDraft } = useLaunchWizardStore();

  const handleSave = useCallback(
    (data: FormData) => {
      updateDraft({ basics: data });
    },
    [updateDraft]
  );

  useAutoSave({
    form,
    onSave: handleSave,
    debounceMs: 2000,          // Espera 2s después del último cambio
    enabled: true,
    validateBeforeSave: false,  // Guarda aunque sea inválido
  });

  return <form>...</form>;
}
```

**Uso avanzado con callbacks**:
```typescript
useAutoSave({
  form,
  onSave: handleSave,
  debounceMs: 3000,
  onSaveStart: () => setIsSaving(true),
  onSaveSuccess: () => {
    setIsSaving(false);
    toast.success('Guardado!');
  },
  onSaveError: (error) => {
    setIsSaving(false);
    toast.error('Error al guardar');
  },
});
```

---

### 2. useSupplyCalculator

**Propósito**: Encapsula lógica de cálculos de supply planning con React Query.

**Características**:
- ✅ Integración con React Query (caching)
- ✅ Manejo de estado (isCalculating, error)
- ✅ Soporte para ambos escenarios (new product / replacement)
- ✅ Type-safe

**Uso**:
```typescript
import { useSupplyCalculator } from './hooks/useSupplyCalculator';

function SupplyPlanningStep() {
  const productId = 'product-123';
  const { calculate, isCalculating, error, supplySignals } = useSupplyCalculator(productId);

  const handleCalculate = async () => {
    try {
      const result = await calculate({
        scenario: 'new_product',
        demandForecast: [...],
        launchDate: new Date('2025-03-01'),
      });

      console.log('Plan calculated:', result);
      // result contiene: supplyRecommendation, riskAssessment, etc.
    } catch (err) {
      console.error('Calculation failed:', err);
    }
  };

  return (
    <Button onClick={handleCalculate} disabled={isCalculating}>
      {isCalculating ? 'Calculating...' : 'Calculate Supply Plan'}
    </Button>
  );
}
```

**Escenario de reemplazo**:
```typescript
const result = await calculate({
  scenario: 'product_replacement',
  demandForecast: [...],
  launchDate: new Date('2025-03-01'),
  replacedProductId: 'prod-456',
  replacedProductName: 'Old Product',
  availableInventory: 25000,
  overlapWeeks: 4,
});

// result.replacedProduct contiene el plan de phase-out
// result.supplyRecommendation.inventoryUtilization contiene métricas
```

---

## 💡 Ejemplos de Uso

### Ejemplo 1: Calcular Supply Plan Completo

```typescript
import { supplyCalculator } from './services/supply-planning/calculator';
import { riskAssessor } from './services/supply-planning/risk-assessment';

// 1. Preparar datos
const demandForecast = [
  { date: '2025-01-01', value: 1000 },
  { date: '2025-02-01', value: 1500 },
  { date: '2025-03-01', value: 2000 },
];

const supplySignals = {
  leadTimeDays: 60,
  moq: 5000,
  capacityFlag: false,
  maxCapacity: 100000,
  currentUtilization: 0.7,
};

const launchDate = new Date('2025-03-01');

// 2. Calcular plan
const plan = supplyCalculator.calculateNewProductPlan({
  demandForecast,
  supplySignals,
  launchDate,
});

// 3. Evaluar riesgos
const totalDemand = supplyCalculator.calculateTotalDemand(demandForecast);
const risks = riskAssessor.performRiskAssessment({
  supplySignals,
  batches: plan.productionSchedule,
  launchDate,
  totalDemand,
});

// 4. Usar resultados
console.log('=== SUPPLY PLAN ===');
console.log(`Total a producir: ${plan.totalQuantityNeeded} units`);
console.log(`Batches: ${plan.productionSchedule.length}`);
console.log(`\n=== RISK ASSESSMENT ===`);
console.log(`Riesgo general: ${risks.overallRisk.toUpperCase()}`);
risks.risks.forEach((r, i) => {
  console.log(`\n${i + 1}. [${r.severity}] ${r.type}`);
  console.log(`   ${r.description}`);
  console.log(`   → ${r.mitigation}`);
});
```

### Ejemplo 2: Formateo Consistente

```typescript
import { formatters } from './utils/formatters';

function ProductLaunchSummary({ plan }) {
  return (
    <div className="summary">
      <h2>Resumen de Lanzamiento</h2>

      <div className="metric">
        <label>Cantidad Total:</label>
        <span>{formatters.number(plan.totalQuantity)} units</span>
      </div>

      <div className="metric">
        <label>Costo Total:</label>
        <span>{formatters.currency(plan.totalCost)}</span>
      </div>

      <div className="metric">
        <label>Utilización Inventario:</label>
        <span>{formatters.percentage(plan.inventoryUtilization / 100, { isDecimal: false })}</span>
      </div>

      <div className="metric">
        <label>Fecha Lanzamiento:</label>
        <span>{formatters.date(plan.launchDate, { style: 'long' })}</span>
      </div>

      <div className="metric">
        <label>Última Actualización:</label>
        <span>{formatters.relativeTime(plan.updatedAt)}</span>
      </div>
    </div>
  );
}
```

### Ejemplo 3: Auto-save en Nuevo Componente

```typescript
import { useForm } from 'react-hook-form';
import { useAutoSave } from './hooks/useAutoSave';
import { useLaunchWizardStore } from './stores/launchWizard';

function NewStep() {
  const form = useForm<MyFormData>();
  const { currentDraft, updateDraft } = useLaunchWizardStore();

  // Memoizar callback para evitar re-subscriptions
  const handleAutoSave = useCallback(
    (data: MyFormData) => {
      if (!currentDraft) return;
      updateDraft({ myStep: data });
    },
    [currentDraft, updateDraft]
  );

  // Hook se encarga de todo: debouncing, deduplication, cleanup
  useAutoSave({
    form,
    onSave: handleAutoSave,
    debounceMs: 2000,
    enabled: !!currentDraft,
  });

  return <form>...</form>;
}
```

---

## 📘 Guía de Desarrollo

### Agregar Nueva Categoría de Producto

**Archivo**: `services/config/static-data.ts`

```typescript
export const PRODUCT_CONFIG = {
  categories: [
    // ... categorías existentes
    { value: 'NewCategory/Subcategory', label: 'New Category / Subcategory' },
  ],
  // ...
};
```

### Modificar Thresholds de Riesgo

**Archivo**: `services/config/static-data.ts`

```typescript
export const RISK_THRESHOLDS = {
  overstock: {
    high: 2.0,    // Cambiar de 1.5 a 2.0
    medium: 1.5,  // Cambiar de 1.2 a 1.5
  },
  // ...
};
```

### Agregar Nuevo Tipo de Riesgo

**Archivo**: `services/supply-planning/types.ts`

```typescript
export type RiskType = 'capacity' | 'inventory' | 'timeline' | 'demand' | 'quality'; // ← agregar 'quality'
```

**Archivo**: `services/supply-planning/risk-assessment.ts`

```typescript
assessNewProductRisks(supplySignals, batches, launchDate) {
  const risks: Risk[] = [];

  // ... riesgos existentes

  // Nuevo riesgo
  if (supplySignals.qualityFlag) {
    risks.push({
      type: 'quality',
      severity: 'medium',
      description: 'Supplier quality issues detected',
      mitigation: 'Implement enhanced quality controls',
    });
  }

  return risks;
}
```

### Agregar Nuevo Formatter

**Archivo**: `utils/formatters.ts`

```typescript
export function formatTemperature(
  celsius: number,
  options: { unit?: 'C' | 'F' } = {}
): string {
  const { unit = 'C' } = options;
  const value = unit === 'F' ? (celsius * 9/5) + 32 : celsius;
  return `${value.toFixed(1)}°${unit}`;
}

// Agregar al objeto consolidado
export const formatters = {
  // ... existentes
  temperature: formatTemperature,
} as const;
```

---

## 🚀 Próximos Pasos Sugeridos

### 1. Testing (Prioridad: Alta)
- Configurar Vitest o Jest
- Tests unitarios para `calculator.ts`
- Tests unitarios para `risk-assessment.ts`
- Tests de integración para hooks

### 2. Optimizaciones (Prioridad: Media)
- Code splitting en Wizard (lazy load steps)
- Virtualización de listas largas (productos para reemplazo)
- Web Workers para cálculos pesados

### 3. Features Faltantes (Prioridad: Media-Baja)
- PDF Export (botón existe pero sin implementación)
- Approvals UI completo (ApproversSection parcial)
- Historical comparisons
- Batch operations

### 4. Mejoras UX (Prioridad: Baja)
- Progress indicator más detallado
- Undo/Redo functionality
- Keyboard shortcuts
- Drag & drop para ordenar

---

## 📝 Notas Técnicas

### Performance Considerations

1. **Auto-save Debouncing**: 2 segundos por defecto, ajustable
2. **React Query Caching**: Supply signals cached 5 minutos
3. **Memoización**: Todos los callbacks usan `useCallback`
4. **Deduplicación**: JSON comparison previene guardados duplicados

### Known Limitations

1. **Mock Data**: Supply signals y algunos cálculos usan data mockeada
2. **No Pagination**: Lista de productos para reemplazo no paginada
3. **Single Currency**: Solo soporta USD actualmente
4. **No Offline Support**: Requiere conexión para guardar

### Browser Compatibility

- Chrome/Edge: ✅ Full support
- Firefox: ✅ Full support
- Safari: ✅ Full support (requires polyfills for Intl.RelativeTimeFormat)
- IE11: ❌ Not supported

---

## 👥 Contributors

Refactorización realizada por: Claude Code Assistant (Anthropic)

**Changelog**:
- **2024-12-19**: Refactorización completa Pasos 1-3
  - Centralización de configuración
  - Extracción de lógica de negocio
  - Custom hook useAutoSave
  - Esta documentación

---

## 📄 License

[Proyecto License Here]
