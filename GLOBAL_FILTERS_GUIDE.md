# 🔍 Guía: Filtros Globales - Fase 3 Completada

## ✅ ¿Qué Se Implementó?

### Filtros Globales Completos:

1. **✅ Date Range Picker**
   - Selector visual de rango de fechas
   - 7 presets predefinidos (Hoy, Últimos 7 días, Este mes, etc.)
   - Selector personalizado con calendarios
   - Botón para limpiar

2. **✅ Dimension Filters**
   - Filtro por Productos (multi-select)
   - Filtro por Ubicaciones (multi-select)
   - Filtro por Clientes (multi-select)
   - Búsqueda dentro de cada filtro
   - Seleccionar/Limpiar todos
   - Contador de seleccionados

3. **✅ Integración Completa**
   - Barra de filtros en Dashboard Builder
   - Toggle para mostrar/ocultar filtros
   - Aplicación automática a TODOS los widgets
   - Persistencia en dashboard config
   - Merge con filtros locales del widget

4. **✅ UI/UX**
   - Badge con contador de filtros activos
   - Botón "Limpiar" para reset
   - Visual feedback de filtros aplicados
   - Logs de debugging en consola

---

## 🚀 Cómo Usar los Filtros Globales

### Paso 1: Abrir Dashboard Builder

1. **Dashboard Studio** → **"Nuevo Dashboard"**
2. O **edita un dashboard existente**

### Paso 2: Ver la Barra de Filtros

Arriba del canvas deberías ver:

```
┌─────────────────────────────────────────────────────┐
│ 🔍 Filtros Globales          [Limpiar]             │
├──────────────┬──────────────┬──────────────┬────────┤
│ Rango Fechas │  Productos   │ Ubicaciones  │Clientes│
│ [📅 Select]  │  [🔍Filter]  │  [🔍Filter]  │[🔍...]│
└──────────────┴──────────────┴──────────────┴────────┘
```

### Paso 3: Aplicar Filtro de Fecha

1. **Click en "Rango de Fechas"**
2. **Selecciona un preset:**
   - Hoy
   - Últimos 7 días
   - Últimos 30 días
   - Esta semana
   - Este mes
   - Últimos 3 meses
   - Este año

3. **O selecciona personalizado:**
   - Elige fecha "Desde"
   - Elige fecha "Hasta"

4. **Los widgets se actualizan automáticamente** con el rango

### Paso 4: Filtrar por Productos

1. **Click en "Productos"**
2. **Busca** productos específicos (opcional)
3. **Marca checkboxes** de los productos que quieres
4. **O click "Seleccionar todos"**
5. **Click fuera** para cerrar
6. **Los widgets se filtran** a esos productos

### Paso 5: Combinar Filtros

Puedes combinar múltiples filtros:

```
✅ Rango: Últimos 30 días
✅ Productos: 3 seleccionados
✅ Ubicaciones: 2 seleccionadas
✅ Clientes: (todos)

→ Los widgets muestran datos solo de:
  - Los últimos 30 días
  - Los 3 productos seleccionados
  - Las 2 ubicaciones seleccionadas
  - Todos los clientes
```

### Paso 6: Limpiar Filtros

**Opciones:**

**A. Limpiar todos:**
- Click en "Limpiar" (arriba a la derecha)
- Todos los filtros se resetean

**B. Limpiar uno:**
- Click en la "X" al lado de cada filtro
- Solo ese filtro se limpia

---

## 🎯 Presets de Fecha Disponibles

| Preset | Descripción |
|--------|-------------|
| **Hoy** | Solo datos de hoy |
| **Últimos 7 días** | Última semana |
| **Últimos 30 días** | Último mes |
| **Esta semana** | Desde el lunes de esta semana |
| **Este mes** | Desde el día 1 del mes actual |
| **Últimos 3 meses** | Últimos 3 meses completos |
| **Este año** | Desde el 1 de enero |

---

## 📊 Cómo Funcionan los Filtros

### Filtros Globales vs Filtros de Widget

**Filtros Globales:**
- Se aplican a TODO el dashboard
- Aparecen en la barra superior
- Se guardan con el dashboard
- Afectan a TODOS los widgets

**Filtros de Widget (locales):**
- Se configuran en el panel derecho
- Son específicos de cada widget
- Se combinan (merge) con los globales

### Orden de Aplicación

```
Filtros Finales = Filtros de Widget + Filtros Globales
```

**Ejemplo:**
```javascript
Widget tiene: { product_ids: ['PROD-001'] }
Globales son:  { date_from: '2024-01-01' }

Filtros finales: {
  product_ids: ['PROD-001'],  // Del widget
  date_from: '2024-01-01'      // Global
}
```

**Si hay conflicto, los globales tienen prioridad:**
```javascript
Widget: { product_ids: ['PROD-001'] }
Global: { product_ids: ['PROD-002', 'PROD-003'] }

Final: { product_ids: ['PROD-002', 'PROD-003'] }  // Globales ganan
```

---

## 🎨 Ejemplos de Uso

### Caso 1: Análisis del Mes Actual

```
1. Nuevo Dashboard
2. Filtro Global: "Este mes"
3. Agrega widgets:
   - KPI: Total Forecast
   - Line: Average Forecast (tendencia)
   - Bar: Por productos
4. Todos muestran solo datos del mes actual
```

### Caso 2: Análisis de Productos Específicos

```
1. Dashboard existente
2. Filtro Global: Productos → Selecciona 3 productos
3. Todos los widgets se filtran a esos 3 productos
4. Puedes comparar fácilmente entre ellos
```

### Caso 3: Dashboard Regional

```
1. Nuevo Dashboard: "Ventas Región Norte"
2. Filtro Global:
   - Ubicaciones: Solo ubicaciones del norte
   - Fecha: Últimos 30 días
3. Agrega widgets de ventas/forecast
4. Todo el dashboard muestra solo esa región
```

---

## 🐛 Troubleshooting

### Los filtros no se aplican

**Verifica en consola:**
```
[LiveWidget] Widget filters: {...}
[LiveWidget] Global filters: {...}
[LiveWidget] Merged filters: {...}
```

Si ves "Merged filters" → Los filtros se están aplicando

### No veo cambios al aplicar filtros

**Posible causa:** No hay datos para ese filtro

**Solución:**
1. Aplica filtro más amplio
2. Verifica que hay datos en ese rango

### El filtro de productos está vacío

**Causa:** La tabla `products` está vacía o tiene error

**Solución:**
```sql
SELECT COUNT(*) FROM m8_schema.products;
```

---

## 💡 Mejores Prácticas

### 1. Usa Presets para Análisis Comunes

En lugar de seleccionar fechas manualmente:
- ✅ "Últimos 30 días" → 1 click
- ❌ Seleccionar fecha inicio y fin → 3 clicks

### 2. Guarda Dashboards con Filtros Predefinidos

Si siempre analizas los últimos 7 días:
1. Aplica filtro "Últimos 7 días"
2. Guarda el dashboard
3. Los filtros se guardan con el dashboard

### 3. Filtros Específicos en Widgets

Para análisis más detallado:
- Filtros globales: Período general
- Filtros de widget: Producto específico

---

## 🎉 Features Implementadas

✅ **Date Range Picker**
- 7 presets
- Personalizado
- Limpiar individual

✅ **Dimension Filters**
- Multi-select
- Búsqueda
- Seleccionar/limpiar todos
- Contador

✅ **Global Application**
- Aplica a todos los widgets
- Merge inteligente con filtros locales
- Actualización automática

✅ **Persistence**
- Guarda con el dashboard
- Carga automáticamente
- Exporta en JSON

✅ **UI/UX**
- Toggle mostrar/ocultar
- Badge de contador
- Botón limpiar todo
- Visual feedback

---

## 📁 Archivos Creados

```
✅ src/components/filters/
   ├── DateRangePicker.tsx       # Selector de fechas
   ├── DimensionFilter.tsx        # Filtros por dimensión
   ├── GlobalFilters.tsx          # Componente principal
   └── index.ts

✅ Actualizado:
   - DashboardBuilder.tsx         # Integración de filtros
   - DashboardCanvas.tsx          # Pasar filtros a widgets
   - LiveWidget.tsx               # Aplicar filtros
   - DashboardStudio.tsx          # Preview con filtros
```

---

## 🎯 Próximos Pasos

¿Qué quieres agregar ahora?

**A.** Tiempo Real Avanzado (notificaciones, indicadores)
**B.** Compartir Dashboards (colaboración)
**C.** Exportar a PDF/Excel (reportes)
**D.** Drill-down en gráficos (análisis profundo)
**E.** Probar los filtros globales primero

---

## 🚀 ¡Listo para Usar!

**Prueba ahora:**

```
1. Dashboard Studio → Nuevo Dashboard
2. Arriba ves "Filtros Globales"
3. Click "Rango de Fechas" → "Últimos 30 días"
4. Agrega widgets
5. ¡Todos se filtran automáticamente!
```

**¿Quieres probarlo o pasamos a la siguiente fase?** 🎊
