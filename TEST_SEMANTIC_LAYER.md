# 🧪 Guía de Pruebas - Semantic Layer

## Estado Actual
✅ Código compilado exitosamente
✅ Todos los componentes creados
✅ Migración SQL lista para aplicar

---

## 📋 Paso 1: Aplicar la Migración de Base de Datos

### Opción A: Supabase Dashboard (Recomendado)

1. **Abre Supabase Dashboard**
   - Ve a: https://supabase.com/dashboard
   - Selecciona tu proyecto

2. **Abre el SQL Editor**
   - En el menú lateral, haz clic en **"SQL Editor"**
   - O ve directamente a: https://supabase.com/dashboard/project/[TU-PROJECT-ID]/sql

3. **Ejecuta la migración**
   - Haz clic en **"New Query"**
   - Copia TODO el contenido del archivo:
     ```
     supabase/migrations/20251215120000_create_semantic_layer_tables.sql
     ```
   - Pega el contenido en el editor
   - Haz clic en **"Run"** (o presiona Ctrl+Enter)

4. **Verificar que se creó correctamente**
   - Ve a **"Table Editor"**
   - Deberías ver las nuevas tablas en el schema `m8_schema`:
     - ✓ user_dashboards
     - ✓ custom_metrics
     - ✓ dashboard_shares
     - ✓ dashboard_templates

5. **Verificar los templates**
   - En Table Editor, abre la tabla `dashboard_templates`
   - Deberías ver 3 registros:
     - Forecast Accuracy Overview
     - Inventory Health Dashboard
     - Demand Overview

---

## 🚀 Paso 2: Iniciar la Aplicación

```bash
# En la terminal
cd "d:\Deployments\retail_tenant\m8_platform_sandbox"
npm run dev
```

Deberías ver algo como:
```
  VITE v7.1.3  ready in XXX ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

---

## 🧭 Paso 3: Acceder al Dashboard Studio

1. **Abre tu navegador** en: http://localhost:5173

2. **Inicia sesión** si no lo has hecho

3. **Busca "Dashboard Studio" en el sidebar**
   - Está en la sección **"Forecasting"** (primera sección)
   - Es el primer ítem del menú
   - Icono: Panel con líneas (PanelLeftOpen)

4. **O accede directamente**:
   - http://localhost:5173/dashboard-studio

---

## ✅ Paso 4: Pruebas Básicas

### Test 1: Ver la Página Dashboard Studio

**Qué deberías ver:**
- ✓ Título: "Dashboard Studio"
- ✓ Descripción: "Crea y gestiona dashboards personalizados..."
- ✓ Botón: "Nuevo Dashboard"
- ✓ Tabs: "Mis Dashboards" | "Templates" | "Vista Previa"
- ✓ Sección: "Métricas Disponibles" al final

**Estado inicial:**
- Tab "Mis Dashboards": Mensaje "No tienes dashboards"
- Tab "Templates": Deberías ver 3 cards de templates

### Test 2: Ver Templates

1. **Haz clic en la tab "Templates"**

2. **Deberías ver 3 templates:**
   - 📊 **Forecast Accuracy Overview**
     - Categoría: Demand Planning
     - Descripción: Monitor forecast accuracy across products and customers

   - 📦 **Inventory Health Dashboard**
     - Categoría: Inventory Management
     - Descripción: Monitor inventory levels and turnover rates

   - 📈 **Demand Overview**
     - Categoría: Demand Planning
     - Descripción: Track total demand and fill rates

3. **Cada template debería tener dos botones:**
   - "Usar Template" (azul)
   - "Vista Previa" (outline)

### Test 3: Crear Dashboard desde Template

1. **Haz clic en "Usar Template"** en cualquier template

2. **Qué debería pasar:**
   - ✓ Mensaje de éxito: "Dashboard creado exitosamente"
   - ✓ La página cambia automáticamente a la tab "Mis Dashboards"
   - ✓ Deberías ver tu nuevo dashboard en la lista

3. **Verifica el dashboard creado:**
   - ✓ Nombre: "[Nombre del Template] (Copy)"
   - ✓ Descripción del template
   - ✓ Número de widgets
   - ✓ Fecha de creación
   - ✓ Botones: "Ver", editar, eliminar

### Test 4: Vista Previa de Dashboard

1. **Haz clic en "Ver"** en un dashboard o "Vista Previa" en un template

2. **Qué deberías ver:**
   - ✓ Tab "Vista Previa" se activa
   - ✓ Nombre del dashboard arriba
   - ✓ Botón "Guardar Cambios"
   - ✓ Widgets renderizados en grid

3. **Verifica los widgets:**
   - Cada widget debería tener:
     - ✓ Título
     - ✓ Descripción de la métrica
     - ✓ Área de contenido

4. **Comportamiento esperado:**
   - Si NO hay datos: "No hay datos disponibles"
   - Si HAY datos: Gráfico/KPI renderizado
   - Indicador "Live" (con punto verde pulsante) si realtime está activo

### Test 5: Verificar Métricas Disponibles

1. **Scroll hacia abajo** en Dashboard Studio

2. **Sección "Métricas Disponibles"**

3. **Deberías ver 2 categorías:**

   **Demand Planning:**
   - Forecast Accuracy
   - Total Demand
   - Fill Rate

   **Inventory Management:**
   - Inventory Turnover
   - Safety Stock Coverage

4. **Cada métrica muestra:**
   - Nombre
   - Descripción
   - Tags de dimensiones (product, customer, time, etc.)

---

## 🔍 Paso 5: Verificar Datos

### Importante: Verificar que existen datos en las tablas

Las métricas necesitan datos en estas tablas:
- `forecast_error_metrics` (para Forecast Accuracy)
- `current_inventory` (para Inventory Turnover, Safety Stock)
- `demand_history` (para Total Demand, Fill Rate)

**Cómo verificar:**

1. **Ve a Supabase Dashboard > SQL Editor**

2. **Ejecuta estas queries:**

```sql
-- Ver si hay datos de forecast
SELECT COUNT(*) FROM m8_schema.forecast_error_metrics;

-- Ver si hay inventario
SELECT COUNT(*) FROM m8_schema.current_inventory;

-- Ver si hay demanda
SELECT COUNT(*) FROM m8_schema.demand_history;
```

**Si no hay datos:**
- Los widgets mostrarán: "No hay datos disponibles" ✓ (esto es correcto)
- El semantic layer funciona, solo necesita datos

**Si hay datos:**
- Los widgets deberían renderizar gráficos ✓
- Verás valores reales en KPIs ✓

---

## 🐛 Posibles Problemas y Soluciones

### Problema 1: "Cannot read property 'map' of undefined"

**Causa:** No se aplicó la migración correctamente

**Solución:**
1. Ve a Supabase Dashboard > Table Editor
2. Verifica que existen las tablas `user_dashboards` y `dashboard_templates`
3. Re-ejecuta la migración SQL

### Problema 2: Templates no aparecen

**Causa:** No se insertaron los templates en la migración

**Solución:**
```sql
-- Ejecuta esto en SQL Editor
SELECT * FROM m8_schema.dashboard_templates;

-- Si está vacío, ejecuta el INSERT del archivo de migración
-- (líneas 213-320 del archivo de migración)
```

### Problema 3: "No hay datos disponibles" en todos los widgets

**Causa:** Las tablas de datos están vacías (esto es NORMAL)

**No es un error:** El semantic layer funciona correctamente
- Los widgets detectan que no hay datos
- Muestran un mensaje apropiado
- Cuando agregues datos, se mostrarán automáticamente

**Para probar con datos simulados:** (Opcional)
```sql
-- Insertar datos de prueba en forecast_error_metrics
INSERT INTO m8_schema.forecast_error_metrics
(product_id, customer_node_id, period_date, error_percentage)
VALUES
('TEST-001', 'CUST-001', CURRENT_DATE, 0.15),
('TEST-001', 'CUST-001', CURRENT_DATE - 1, 0.12),
('TEST-001', 'CUST-001', CURRENT_DATE - 2, 0.18);
```

### Problema 4: Error de compilación TypeScript

**Solución:**
```bash
# Limpia y reconstruye
npm run build
```

### Problema 5: No aparece "Dashboard Studio" en el sidebar

**Causa:** No se aplicaron los cambios en AppSidebar.tsx

**Solución:**
1. Reinicia el servidor de desarrollo (Ctrl+C y `npm run dev`)
2. Limpia el cache del navegador (Ctrl+Shift+R)

---

## 📊 Casos de Prueba Detallados

### Caso 1: Crear Dashboard Completo

1. ✓ Ir a Dashboard Studio
2. ✓ Click en "Templates"
3. ✓ Click en "Usar Template" en "Forecast Accuracy Overview"
4. ✓ Verificar que aparece en "Mis Dashboards"
5. ✓ Click en "Ver"
6. ✓ Verificar que se renderiza la vista previa
7. ✓ Verificar que hay 3 widgets visibles

### Caso 2: Eliminar Dashboard

1. ✓ Ir a "Mis Dashboards"
2. ✓ Click en el botón de papelera (🗑️)
3. ✓ Verificar mensaje "Dashboard eliminado"
4. ✓ Verificar que desapareció de la lista

### Caso 3: Ver Métricas por Categoría

1. ✓ Scroll hasta "Métricas Disponibles"
2. ✓ Verificar "Demand Planning" (3 métricas)
3. ✓ Verificar "Inventory Management" (2 métricas)
4. ✓ Hover sobre cada métrica
5. ✓ Verificar que muestra nombre, descripción y tags

---

## ✅ Checklist Final de Pruebas

- [ ] Migración aplicada en Supabase
- [ ] Servidor de desarrollo corriendo
- [ ] Página Dashboard Studio carga
- [ ] Se ven 3 templates
- [ ] Puedo crear dashboard desde template
- [ ] El dashboard aparece en "Mis Dashboards"
- [ ] Puedo ver vista previa del dashboard
- [ ] Los widgets se renderizan (aunque sin datos)
- [ ] Puedo eliminar un dashboard
- [ ] Se ve la sección "Métricas Disponibles"
- [ ] Se ven las 5 métricas organizadas por categoría

---

## 🎉 Siguiente Nivel: Probar con Datos Reales

Una vez que todo funcione, puedes:

1. **Agregar datos reales** a las tablas de forecast/inventario/demanda
2. **Los widgets se actualizarán automáticamente**
3. **Probar el tiempo real**:
   - Abre el dashboard
   - En otra pestaña, modifica datos en Supabase
   - El dashboard debería actualizarse solo (si realtime está activo)

---

## 📞 Si Necesitas Ayuda

**Revisa la consola del navegador:**
```
F12 > Console
```

**Busca errores de:**
- Network (llamadas a Supabase)
- JavaScript errors
- Mensajes de useMetric: [useMetric] ...

**Logs útiles:**
- `[useMetric] Setting up realtime subscription` - Tiempo real activado
- `[useMetric] Subscription status: SUBSCRIBED` - Suscripción exitosa
- `[useMetric] Received realtime update` - Datos actualizados

---

¡Listo para probar! 🚀
