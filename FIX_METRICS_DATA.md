# 🔧 Solución: Métricas Sin Datos

## 🔍 Diagnóstico del Error

El error que viste indica **DOS problemas**:

```
Could not find a relationship between 'forecast_error_metrics' and 'AVG'
Hint: Perhaps you meant 'forecast_overrides' instead of 'forecast_error_metrics'
```

### Problema 1: Nombre de Tabla Incorrecto
- ❌ Las métricas buscan: `forecast_error_metrics`
- ✅ Tu tabla se llama: `forecast_overrides`

### Problema 2: Query Compleja
- ❌ Supabase REST API no soporta AVG/SUM directamente
- ✅ Arreglado: Ahora usa RPC para queries complejas

---

## ✅ Soluciones Implementadas

### 1. SemanticLayerService Actualizado ✓
- Ahora detecta queries con agregaciones (AVG, SUM, COUNT, etc.)
- Usa RPC automáticamente para queries complejas
- Logs en consola para debugging

### 2. Métricas Simples Creadas ✓
- Creé métricas simples sin agregaciones
- Estas funcionan directamente con Supabase REST API
- Listas para probar

---

## 🚀 SOLUCIÓN RÁPIDA (5 minutos)

### Paso 1: Verificar Tus Tablas

Ejecuta esto en Supabase SQL Editor:

```sql
-- Copia y pega del archivo QUICK_TABLE_CHECK.sql
```

O ejecuta manualmente:

```sql
-- Ver tablas de forecast
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'm8_schema'
  AND table_name ILIKE '%forecast%'
ORDER BY table_name;

-- Ver tablas de demand
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'm8_schema'
  AND table_name ILIKE '%demand%';

-- Ver tablas de inventory
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'm8_schema'
  AND table_name ILIKE '%inventory%';
```

**Comparte el resultado** y actualizaré las métricas predefinidas.

### Paso 2: Mientras Tanto - Crear Métrica Personalizada

Mientras verificamos las tablas, crea una métrica personalizada que SÍ funcione:

#### Métrica de Prueba: Contar Productos

1. **Ve a Gestión de Métricas**: http://localhost:5173/metrics-management

2. **Click "Nueva Métrica"**

3. **Tab "Básico":**
   - Nombre: `Total de Productos`
   - Descripción: `Cuenta todos los productos en el catálogo`
   - Categoría: `Master Data`
   - Tipo: `Count`

4. **Tab "Query SQL":**
   - Tabla: `products`
   - SELECT: `product_id, product_name, COUNT(*) OVER() as value`
   - WHERE: (déjalo vacío)
   - GROUP BY: (déjalo vacío)

5. **Tab "Probar":**
   - Click "Probar Query"
   - Deberías ver: ✅ Query Exitosa - X filas

6. **Guardar**

#### Métrica de Prueba: Demand History

Si tienes datos de demanda:

1. **Nueva Métrica**
   - Nombre: `Demand Items`
   - Tabla: `demand_history`
   - SELECT: `product_id, customer_node_id, postdate, demand_quantity as value`
   - WHERE: `postdate >= '2024-01-01'`

2. **Probar Query**
3. **Guardar**

---

## 📊 Alternativa: Actualizar Nombres de Tablas

Basándome en el error, probablemente tus tablas son:

| Métrica Predefinida | Busca | Probablemente es |
|---------------------|-------|------------------|
| forecast_accuracy | forecast_error_metrics | **forecast_overrides** |
| total_demand | demand_history | demand_history ✓ (probablemente existe) |
| inventory_turnover | current_inventory | current_inventory ✓ |

### Opción A: Actualizar Métricas Predefinidas

Puedo actualizar `metricsRegistry.ts` con los nombres correctos si me dices:

1. ¿Existe `forecast_overrides`?
2. ¿Qué columnas tiene?
3. ¿Existe `demand_history`?
4. ¿Existe `current_inventory`?

### Opción B: Crear Métricas Personalizadas

En lugar de usar las predefinidas, crea métricas personalizadas con TUS nombres de tablas:

```
Gestión de Métricas
→ Nueva Métrica
→ Tab Query SQL
→ Tabla: [TU_TABLA_REAL]
→ SELECT: [TU_QUERY]
→ Probar Query
→ Guardar
```

---

## 🎯 Prueba Inmediata

Para verificar que todo funciona, usa esta métrica de prueba:

```sql
-- En Gestión de Métricas → Nueva Métrica

Tab Básico:
  Nombre: Test Simple
  Categoría: Testing

Tab Query:
  Tabla: products
  SELECT: product_id, COUNT(*) OVER() as value

Tab Probar:
  Click "Probar Query"
```

**Si funciona** → El sistema está bien, solo necesitas los nombres correctos de tablas

**Si no funciona** → Comparte el error

---

## 📋 Checklist de Verificación

Ejecuta en Supabase y comparte los resultados:

```sql
-- 1. ¿Existe products?
SELECT COUNT(*) FROM m8_schema.products;

-- 2. ¿Existe demand_history?
SELECT COUNT(*) FROM m8_schema.demand_history;

-- 3. ¿Existe current_inventory?
SELECT COUNT(*) FROM m8_schema.current_inventory;

-- 4. ¿Existe forecast_overrides?
SELECT COUNT(*) FROM m8_schema.forecast_overrides;

-- 5. Columnas de forecast_overrides
SELECT column_name FROM information_schema.columns
WHERE table_schema = 'm8_schema'
  AND table_name = 'forecast_overrides'
ORDER BY ordinal_position;
```

---

## 🚨 Acción Inmediata

**Ejecuta el script `QUICK_TABLE_CHECK.sql` en Supabase y compárteme:**

1. Lista de tablas de forecast
2. Lista de tablas de demand
3. Lista de tablas de inventory
4. Conteo de filas en cada tabla
5. Columnas de forecast_overrides

Con esa info, actualizaré todas las métricas predefinidas en **2 minutos**. 🚀

---

## 💡 Mientras Tanto

Puedes:

**A.** Crear métricas personalizadas con tus tablas reales
**B.** Probar el Dashboard Builder con métricas simples
**C.** Explorar qué tablas tienes manualmente en Supabase

**¿Qué prefieres hacer primero?**
