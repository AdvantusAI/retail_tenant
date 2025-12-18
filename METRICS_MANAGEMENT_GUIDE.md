# 📊 Guía: Gestión de Métricas Personalizadas

## ✅ ¿Qué se implementó?

Se agregó un **sistema completo de gestión de métricas** que te permite:

1. ✅ Ver todas las métricas predefinidas
2. ✅ Crear métricas personalizadas adaptadas a tu base de datos
3. ✅ **Probar queries antes de guardar**
4. ✅ Ver los resultados en tiempo real
5. ✅ Editar y eliminar métricas personalizadas
6. ✅ Las métricas personalizadas se integran automáticamente con Dashboard Studio

---

## 🎯 Cómo Acceder

### Opción 1: Desde el Sidebar
1. Busca **"Gestión de Métricas"** en el sidebar
2. Está justo debajo de "Dashboard Studio"
3. Icono: Sliders (controles deslizantes)

### Opción 2: URL Directa
http://localhost:5173/metrics-management

---

## 📖 Tutorial: Crear Tu Primera Métrica Personalizada

### Paso 1: Identificar tus Tablas

Primero necesitas saber qué tablas y columnas tienes. Ejecuta esto en Supabase SQL Editor:

```sql
-- Ver todas las tablas en m8_schema
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'm8_schema'
ORDER BY table_name;

-- Ver columnas de una tabla específica
SELECT column_name, data_type
FROM information_schema.columns
WHERE table_schema = 'm8_schema'
  AND table_name = 'TU_TABLA_AQUI'
ORDER BY ordinal_position;
```

### Paso 2: Crear la Métrica

1. **Ve a Gestión de Métricas**
2. **Click en "Nueva Métrica"**
3. **Completa el formulario:**

#### Tab "Básico":
- **Nombre**: Ej: "Total Ventas del Mes"
- **Descripción**: "Suma de ventas del mes actual"
- **Categoría**: "Ventas"
- **Tipo**: Selecciona "Sum (Suma)"

#### Tab "Query SQL":
- **Tabla**: Nombre de tu tabla (sin "m8_schema.")
  - Ejemplo: `demand_history`

- **SELECT Clause**: Define qué calcular
  ```sql
  product_id,
  postdate,
  SUM(demand_quantity) as value
  ```
  ⚠️ **IMPORTANTE**: La columna calculada DEBE llamarse "value"

- **WHERE Clause** (opcional): Filtra los datos
  ```sql
  postdate >= '2024-01-01'
  ```

- **GROUP BY**: Agrupa por dimensiones
  ```sql
  product_id, postdate
  ```

- **Time Column**: Columna de fecha para gráficos temporales
  ```sql
  postdate
  ```

### Paso 3: PROBAR LA QUERY (CRÍTICO)

1. **Ve al tab "Probar"**
2. **Click en "Probar Query"**
3. **Verás uno de estos resultados:**

#### ✅ Si funciona:
```
✓ Query Exitosa
10 filas

Primeras filas:
{
  "product_id": "PROD-001",
  "postdate": "2024-01-15",
  "value": 1500
}
```

#### ❌ Si hay error:
```
❌ Error
relation "m8_schema.tu_tabla" does not exist
```

**Posibles errores y soluciones:**

| Error | Causa | Solución |
|-------|-------|----------|
| relation does not exist | La tabla no existe | Verifica el nombre con el SELECT de tablas |
| column "value" does not exist | No nombraste la columna "value" | Agrega `as value` a tu cálculo |
| column "xyz" does not exist | Columna mal escrita | Verifica nombres con SELECT de columnas |
| syntax error | Error SQL | Revisa la sintaxis SQL |

### Paso 4: Ajustar Formato (Tab "Avanzado")

- **Tipo de Formato**:
  - Número: 1,234.56
  - Moneda: $1,234.56
  - Porcentaje: 12.34%

- **Decimales**: Número de decimales a mostrar

- **Tiempo Real**: ✅ Habilitar para actualizaciones automáticas

### Paso 5: Guardar

1. **Click en "Guardar Métrica"**
2. **Verás**: "Métrica guardada exitosamente"
3. **La métrica aparecerá en el tab "Mis Métricas"**

---

## 🔍 Ejemplos Prácticos

### Ejemplo 1: Total de Demanda por Producto

**Caso de uso**: Quiero saber la demanda total por producto

```
Nombre: Total Demanda por Producto
Tabla: demand_history
SELECT: product_id, SUM(demand_quantity) as value
GROUP BY: product_id
```

### Ejemplo 2: Inventario Actual

**Caso de uso**: Ver el inventario actual por ubicación

```
Nombre: Inventario Actual
Tabla: current_inventory
SELECT: location_node_id, product_id, quantity_on_hand as value
```

### Ejemplo 3: Forecast Accuracy Personalizado

**Caso de uso**: Calcular accuracy solo para productos específicos

```
Nombre: Accuracy Productos Premium
Tabla: forecast_error_metrics
SELECT:
  product_id,
  period_date,
  AVG(1 - ABS(error_percentage)) * 100 as value
WHERE: product_id IN ('PROD-001', 'PROD-002', 'PROD-003')
GROUP BY: product_id, period_date
Time Column: period_date
```

---

## 🎨 Usar Métricas Personalizadas en Dashboards

Una vez creadas, tus métricas personalizadas:

1. **Aparecen automáticamente** en Dashboard Studio
2. **Puedes agregarlas a widgets** igual que las predefinidas
3. **Funcionan con tiempo real** si lo habilitaste

### Ejemplo: Agregar a un Dashboard

```tsx
// En código (si quieres usarla programáticamente)
import { useMetric } from '@/semantic-layer/hooks';

const { data } = useMetric('TU_METRIC_ID', {
  // Filtros opcionales
});
```

---

## 🐛 Troubleshooting

### Problema: "No hay datos disponibles" en el widget

**Diagnóstico:**
1. Ve a Gestión de Métricas
2. Click en "Editar" en tu métrica
3. Ve al tab "Probar"
4. Click en "Probar Query"

**Si la query retorna 0 filas:**
- ✅ La métrica funciona
- ❌ Tu tabla está vacía o los filtros excluyen todos los datos

**Solución**: Verifica que hay datos en tu tabla:
```sql
SELECT COUNT(*) FROM m8_schema.tu_tabla;
```

### Problema: Error al guardar la métrica

**Causa**: La tabla `custom_metrics` no existe

**Solución**: Ejecuta la migración completa:
```
supabase/migrations/20251215120000_create_semantic_layer_tables.sql
```

### Problema: La métrica no aparece en Dashboard Studio

**Causa**: Refresh necesario

**Solución**:
1. Refresca la página (Ctrl+Shift+R)
2. O cierra y abre Dashboard Studio de nuevo

---

## 📊 Ver Métricas Predefinidas

En el tab "Métricas Predefinidas" puedes:

1. **Ver las 5 métricas core** que vienen por defecto
2. **Ver detalles técnicos** (click en "Ver detalles técnicos")
3. **Copiar la estructura** para crear métricas similares

**Métricas incluidas:**
- Forecast Accuracy
- Inventory Turnover
- Total Demand
- Fill Rate
- Safety Stock Coverage

---

## ✏️ Editar Métricas

1. Ve a tab "Mis Métricas"
2. Click en el icono de **lápiz** (Edit)
3. Modifica lo que necesites
4. Prueba de nuevo
5. Guarda

---

## 🗑️ Eliminar Métricas

1. Ve a tab "Mis Métricas"
2. Click en el icono de **papelera** (rojo)
3. Confirma la eliminación

⚠️ **Nota**: Si la métrica se está usando en un dashboard, los widgets mostrarán "Metric not found"

---

## 🎯 Verificar que las Métricas Predefinidas Funcionan

### Método 1: Desde Gestión de Métricas

1. Ve a tab "Métricas Predefinidas"
2. Expande "Ver detalles técnicos" en cualquier métrica
3. Ve el ID (ej: `forecast_accuracy`)
4. Ejecuta en Supabase:

```sql
-- Verifica que la tabla existe y tiene datos
SELECT COUNT(*) FROM m8_schema.forecast_error_metrics;
```

### Método 2: Crear Métrica de Prueba Equivalente

1. Crea una métrica personalizada con la misma query
2. Prueba la query
3. Si retorna datos → las métricas predefinidas deberían funcionar
4. Si no → las tablas están vacías

---

## 📈 Próximos Pasos

Una vez que tengas métricas funcionando:

1. **Crea dashboards** en Dashboard Studio
2. **Agrega widgets** con tus métricas personalizadas
3. **Habilita tiempo real** para ver actualizaciones live
4. **Comparte dashboards** con tu equipo (próximamente)

---

## 🆘 Si Nada Funciona

Si ninguna métrica retorna datos (ni predefinidas ni personalizadas):

**Checklist:**
- [ ] ¿Ejecutaste la migración SQL?
- [ ] ¿Las tablas existen en m8_schema?
- [ ] ¿Las tablas tienen datos?
- [ ] ¿Los nombres de columnas coinciden?
- [ ] ¿Probaste la query manualmente en Supabase?

**Script de diagnóstico completo:**

```sql
-- 1. Ver todas tus tablas
SELECT
  table_name,
  (SELECT COUNT(*)
   FROM information_schema.columns c
   WHERE c.table_name = t.table_name
   AND c.table_schema = 'm8_schema') as column_count
FROM information_schema.tables t
WHERE table_schema = 'm8_schema'
ORDER BY table_name;

-- 2. Contar filas en las tablas principales
SELECT 'forecast_error_metrics' as tabla, COUNT(*) as filas
FROM m8_schema.forecast_error_metrics
UNION ALL
SELECT 'current_inventory', COUNT(*) FROM m8_schema.current_inventory
UNION ALL
SELECT 'demand_history', COUNT(*) FROM m8_schema.demand_history;

-- 3. Ver una muestra de cada tabla
SELECT * FROM m8_schema.demand_history LIMIT 3;
```

Comparte estos resultados para diagnosticar el problema.

---

## 🎉 ¡Listo!

Ahora puedes:
- ✅ Ver todas las métricas disponibles
- ✅ Crear métricas adaptadas a tu esquema de datos
- ✅ Probar queries antes de guardar
- ✅ Ver resultados en tiempo real
- ✅ Usar métricas en dashboards

**¡Prueba crear tu primera métrica ahora!** 🚀
