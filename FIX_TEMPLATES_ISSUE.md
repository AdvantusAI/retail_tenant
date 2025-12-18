# 🔧 Solución: Botones "Usar Template" No Aparecen

## ✅ Solución Rápida (5 minutos)

### Paso 1: Verificar el Problema

1. **Abre la consola del navegador**
   - Presiona `F12`
   - Ve a la pestaña **"Console"**

2. **Busca estos mensajes:**
   ```
   [DashboardStudio] Fetching templates...
   [DashboardStudio] Templates loaded: 0 o 3
   [DashboardStudio] Templates data: [...]
   ```

3. **Identifica el escenario:**

   **Escenario A:** No ves ningún mensaje
   - ❌ El componente no se está ejecutando
   - Solución: Refresca la página (Ctrl+Shift+R)

   **Escenario B:** Ves "Templates loaded: 0"
   - ❌ Las tablas existen pero están vacías
   - Solución: Insertar templates manualmente (ver abajo)

   **Escenario C:** Ves un error en rojo
   - ❌ La tabla no existe o hay error de permisos
   - Solución: Aplicar migración completa (ver abajo)

---

## 🎯 Solución Paso a Paso

### Opción 1: Insertar Templates Manualmente (MÁS RÁPIDA)

1. **Abre Supabase Dashboard**
   - https://supabase.com/dashboard
   - Selecciona tu proyecto

2. **Ve a SQL Editor**
   - Click en "SQL Editor" en el menú lateral

3. **Ejecuta este script:**
   - Copia TODO el contenido del archivo: `INSERT_TEMPLATES.sql`
   - Pega en el editor
   - Click en "Run" (o Ctrl+Enter)

4. **Verifica el resultado:**
   - Deberías ver: "Templates insertados: 3"
   - Tres filas con los nombres de los templates

5. **Refresca Dashboard Studio:**
   - Ve a http://localhost:5173/dashboard-studio
   - Presiona Ctrl+Shift+R
   - Ahora deberías ver los 3 templates con botones

---

### Opción 2: Verificar y Aplicar Migración Completa

**Si los templates siguen sin aparecer, verifica la migración completa:**

1. **Ejecuta el script de verificación:**
   - Copia el contenido de: `VERIFY_MIGRATION.sql`
   - Pégalo en Supabase SQL Editor
   - Ejecuta

2. **Revisa los resultados:**
   - Deberías ver 4 tablas con "✅ EXISTE"
   - Si alguna dice "❌ NO EXISTE", aplica la migración completa

3. **Aplicar migración completa:**
   - Copia TODO el contenido de:
     ```
     supabase/migrations/20251215120000_create_semantic_layer_tables.sql
     ```
   - Pega en SQL Editor
   - Ejecuta

4. **Refresca la aplicación**

---

## 🧪 Verificación Final

Después de aplicar la solución, verifica:

### ✅ En Supabase:

```sql
-- Ejecuta esto en SQL Editor
SELECT
    template_name,
    category,
    is_active
FROM m8_schema.dashboard_templates
ORDER BY category;
```

**Resultado esperado:**
```
template_name                  | category             | is_active
-------------------------------|---------------------|----------
Forecast Accuracy Overview     | Demand Planning     | true
Demand Overview                | Demand Planning     | true
Inventory Health Dashboard     | Inventory Management| true
```

### ✅ En Dashboard Studio:

1. Ve a: http://localhost:5173/dashboard-studio
2. Click en tab "Templates"
3. **Deberías ver:**
   - 3 cards de templates
   - Cada uno con:
     - ✓ Icono de categoría
     - ✓ Nombre del template
     - ✓ Descripción
     - ✓ Botón azul "Usar Template" ← **ESTE DEBE APARECER**
     - ✓ Botón outline "Vista Previa"

4. **En la consola del navegador:**
   ```
   [DashboardStudio] Fetching templates...
   [DashboardStudio] Templates loaded: 3
   [DashboardStudio] Templates data: Array(3)
   ```

---

## 🎨 Screenshot de Cómo Debe Verse

```
┌─────────────────────────────────────────────────┐
│  📊 DEMAND PLANNING                             │
│  Forecast Accuracy Overview                     │
│  Monitor forecast accuracy across products...   │
│                                                  │
│  [ 📄 Usar Template ]  (azul, ancho completo)  │
│  [ 👁️ Vista Previa ]  (outline, ancho completo)│
└─────────────────────────────────────────────────┘
```

---

## ❓ Preguntas Frecuentes

### P: Los templates aparecen pero no pasa nada al hacer click

**R:** Revisa la consola por errores. Probablemente:
- No estás autenticado
- La tabla `user_dashboards` no existe

**Solución:**
```sql
-- Verifica que la tabla existe
SELECT * FROM m8_schema.user_dashboards LIMIT 1;
```

### P: Veo "No hay templates disponibles"

**R:** Esto significa que:
- ✅ La tabla existe
- ❌ Pero está vacía

**Solución:** Ejecuta `INSERT_TEMPLATES.sql`

### P: Veo "Error al cargar templates"

**R:** Esto significa que:
- ❌ La tabla no existe
- ❌ O hay error de permisos

**Solución:**
1. Ejecuta `VERIFY_MIGRATION.sql`
2. Si la tabla no existe, ejecuta la migración completa

---

## 🔍 Comandos de Diagnóstico Rápido

### En Supabase SQL Editor:

```sql
-- 1. ¿Existe la tabla?
SELECT EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'm8_schema'
    AND table_name = 'dashboard_templates'
) as tabla_existe;

-- 2. ¿Hay templates?
SELECT COUNT(*) FROM m8_schema.dashboard_templates;

-- 3. ¿Están activos?
SELECT COUNT(*) FROM m8_schema.dashboard_templates WHERE is_active = true;

-- 4. Ver todos los templates
SELECT * FROM m8_schema.dashboard_templates;
```

**Respuestas esperadas:**
1. `tabla_existe: true`
2. `count: 3`
3. `count: 3`
4. 3 filas con templates

---

## 📞 Si Aún No Funciona

1. **Comparte los logs de la consola:**
   - Presiona F12
   - Ve a Console
   - Copia todos los mensajes que contengan "[DashboardStudio]"

2. **Comparte el resultado de:**
   ```sql
   SELECT * FROM m8_schema.dashboard_templates;
   ```

3. **Verifica la versión de Supabase:**
   ```sql
   SELECT version();
   ```

---

## ✅ Checklist de Verificación

Antes de reportar el problema, verifica:

- [ ] Ejecuté `INSERT_TEMPLATES.sql`
- [ ] Vi el mensaje "Templates insertados: 3"
- [ ] Refresqué la página con Ctrl+Shift+R
- [ ] Abrí la consola del navegador (F12)
- [ ] Vi los logs de "[DashboardStudio]"
- [ ] La query `SELECT * FROM m8_schema.dashboard_templates` devuelve 3 filas
- [ ] Estoy en la URL correcta: /dashboard-studio
- [ ] Estoy en la tab "Templates"

---

## 🚀 Solución Express (Copiar y Pegar)

Si quieres la solución más rápida, ejecuta este único script en Supabase:

```sql
-- Limpia y recrea todo
TRUNCATE TABLE m8_schema.dashboard_templates CASCADE;

-- Inserta templates
INSERT INTO m8_schema.dashboard_templates (template_name, template_description, template_config, category, is_active) VALUES
('Forecast Accuracy Overview', 'Monitor forecast accuracy across products and customers', '{"id": "template-forecast-accuracy", "name": "Forecast Accuracy Overview", "layout": "grid", "widgets": [{"id": "widget-1", "title": "Forecast Accuracy Trend", "metricId": "forecast_accuracy", "chartType": "line", "dimensions": ["time"], "chartConfig": {"showGrid": true, "showLegend": true, "height": 300}, "gridPosition": {"x": 0, "y": 0, "w": 6, "h": 4}}, {"id": "widget-2", "title": "Current Accuracy", "metricId": "forecast_accuracy", "chartType": "kpi", "gridPosition": {"x": 6, "y": 0, "w": 3, "h": 4}}, {"id": "widget-3", "title": "Accuracy by Product", "metricId": "forecast_accuracy", "chartType": "bar", "dimensions": ["product"], "gridPosition": {"x": 9, "y": 0, "w": 3, "h": 4}}]}'::jsonb, 'Demand Planning', true),
('Inventory Health Dashboard', 'Monitor inventory levels and turnover rates', '{"id": "template-inventory-health", "name": "Inventory Health Dashboard", "layout": "grid", "widgets": [{"id": "widget-1", "title": "Inventory Turnover", "metricId": "inventory_turnover", "chartType": "kpi", "gridPosition": {"x": 0, "y": 0, "w": 3, "h": 3}}, {"id": "widget-2", "title": "Safety Stock Coverage", "metricId": "safety_stock_coverage", "chartType": "kpi", "gridPosition": {"x": 3, "y": 0, "w": 3, "h": 3}}, {"id": "widget-3", "title": "Turnover by Location", "metricId": "inventory_turnover", "chartType": "bar", "dimensions": ["location"], "gridPosition": {"x": 6, "y": 0, "w": 6, "h": 4}}]}'::jsonb, 'Inventory Management', true),
('Demand Overview', 'Track total demand and fill rates', '{"id": "template-demand-overview", "name": "Demand Overview", "layout": "grid", "widgets": [{"id": "widget-1", "title": "Total Demand Trend", "metricId": "total_demand", "chartType": "area", "dimensions": ["time"], "gridPosition": {"x": 0, "y": 0, "w": 8, "h": 4}}, {"id": "widget-2", "title": "Current Fill Rate", "metricId": "fill_rate", "chartType": "kpi", "gridPosition": {"x": 8, "y": 0, "w": 4, "h": 4}}]}'::jsonb, 'Demand Planning', true);

-- Verifica
SELECT template_name, category FROM m8_schema.dashboard_templates;
```

**Resultado esperado:** 3 filas

Luego refresca Dashboard Studio: `Ctrl+Shift+R`

¡Listo! 🎉
