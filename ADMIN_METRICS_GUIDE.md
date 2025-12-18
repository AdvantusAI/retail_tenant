# 🛡️ Guía: Métricas del Sistema (Solo Administradores)

## ✅ ¿Qué Se Implementó?

### Sistema de Métricas para Administradores:

1. **✅ Tab "Sistema" en Gestión de Métricas**
   - Visible solo para administradores
   - Icono de escudo (Shield)
   - Lista de métricas del sistema

2. **✅ Editar Métricas Predefinidas**
   - Los admins pueden editar métricas del sistema
   - Cambiar tablas, queries, formato
   - Probar antes de guardar
   - Los cambios afectan a todos los usuarios

3. **✅ Políticas RLS para Admins**
   - Solo admins pueden editar métricas del sistema
   - Todos pueden ver métricas del sistema
   - Usuarios normales solo ven, no editan

4. **✅ Métricas del Sistema en BD**
   - Campo `is_system_metric`
   - Migración automática de métricas predefinidas
   - Persistencia en base de datos

---

## 🚀 Cómo Usar (Administradores)

### Paso 1: Ejecutar Migración

**En Supabase SQL Editor, ejecuta:**
```
supabase/migrations/20251216120000_add_system_metrics.sql
```

Esto:
- ✅ Agrega campo `is_system_metric`
- ✅ Crea políticas RLS para admins
- ✅ Inserta 2 métricas del sistema:
  - Forecast Value
  - Total Forecast

### Paso 2: Acceder a Métricas del Sistema

1. **Ve a Gestión de Métricas**
2. **Tab "Sistema"** (solo visible para admins)
3. **Verás:**
   - Banner amarillo de advertencia
   - Lista de métricas del sistema
   - Badge "Sistema" en cada métrica

### Paso 3: Editar Métrica del Sistema

1. **Click "Editar"** en una métrica del sistema
2. **Modifica:**
   - Tabla
   - Query SQL
   - Formato
   - Configuración

3. **Tab "Probar"**
   - Prueba la query modificada
   - Verifica que retorna datos

4. **Guardar**
   - Los cambios afectan a TODOS los usuarios
   - La métrica se actualiza globalmente

---

## ⚠️ Advertencias Importantes

### Métricas del Sistema son Globales

**Cuando editas una métrica del sistema:**
- ⚠️ Afecta a TODOS los usuarios
- ⚠️ Dashboards existentes que usan esa métrica se actualizan
- ⚠️ Puede romper dashboards si la query falla

**Antes de editar:**
1. ✅ Prueba la query exhaustivamente
2. ✅ Verifica que retorna datos
3. ✅ Considera el impacto en usuarios
4. ✅ Documenta los cambios

### Solo Administradores

**Requisitos:**
- Debes tener rol "Admin" en `ab_role`
- `isAdministrator` debe ser `true`
- RLS policies verifican tu rol

---

## 💡 Casos de Uso

### Caso 1: Actualizar Tabla de una Métrica

```
Escenario:
- Migraste datos a nueva tabla
- Métrica "Total Forecast" usa tabla vieja

Solución:
1. Admin → Gestión Métricas → Sistema
2. Editar "Total Forecast"
3. Cambiar tabla de "forecast_old" a "forecast_new"
4. Probar query
5. Guardar
→ Todos los usuarios ven datos de tabla nueva
```

### Caso 2: Agregar Nueva Métrica Global

```
Escenario:
- Quieres que todos usen métrica "Inventory Value"

Solución:
1. Admin → Nueva Métrica
2. Configurar query
3. Marcar como "Sistema" (si hay toggle)
4. is_public = true
5. Guardar
→ Todos los usuarios la ven
```

### Caso 3: Optimizar Query de Métrica

```
Escenario:
- Métrica "Forecast Value" es lenta

Solución:
1. Admin → Editar métrica
2. Optimizar SELECT (agregar índices, cambiar JOIN)
3. Probar performance
4. Guardar
→ Todos experimentan mejora
```

---

## 🔒 Seguridad (RLS Policies)

### Políticas Creadas:

```sql
-- SELECT: Todos pueden ver métricas del sistema
is_system_metric = true AND is_public = true

-- UPDATE: Solo admins pueden editar
is_system_metric = true AND user es Admin

-- INSERT: Admins pueden crear métricas del sistema
is_system_metric = true AND user es Admin

-- DELETE: Admins pueden eliminar métricas del sistema
is_system_metric = true AND user es Admin
```

---

## 📊 Diferencias: Sistema vs Personalizada vs Predefinida

| Característica | Predefinida (Código) | Personalizada | Sistema (Admin) |
|----------------|---------------------|---------------|-----------------|
| **Editable** | ❌ No (código) | ✅ Sí (por creador) | ✅ Sí (solo admins) |
| **Visible para** | Todos | Solo creador | **Todos** |
| **Se guarda en** | Código | BD (custom_metrics) | BD (is_system=true) |
| **Quien edita** | Desarrollador | Usuario individual | **Administrador** |
| **Afecta a** | Todos | Solo al creador | **Todos** |

---

## 🎯 Flujo Completo

### Como Administrador:

1. **Ejecutar migración**
   ```sql
   -- 20251216120000_add_system_metrics.sql
   ```

2. **Ver métricas del sistema**
   ```
   Gestión Métricas → Tab "Sistema"
   ```

3. **Editar métrica global**
   ```
   Click "Editar" →
   Modificar query →
   Probar →
   Guardar →
   ¡Todos los usuarios ven cambios!
   ```

### Como Usuario Normal:

1. **No ves tab "Sistema"**
   - Solo ves "Predefinidas" y "Mis Métricas"

2. **Pero SÍ ves las métricas del sistema**
   - En Dashboard Builder
   - En el configurador
   - Como si fueran predefinidas

---

## 📁 Archivos Creados/Modificados

```
✅ supabase/migrations/
   └── 20251216120000_add_system_metrics.sql  # Nueva migración

✅ src/pages/
   └── MetricsManagement.tsx                  # Tab Sistema agregada

✅ Documentación:
   └── ADMIN_METRICS_GUIDE.md                 # Esta guía
```

---

## 🧪 Prueba Como Admin

1. **Ejecuta migración SQL**
2. **Refresca app** (Ctrl+Shift+R)
3. **Gestión de Métricas**
4. **Deberías ver tab "Sistema"** (con icono Shield)
5. **2 métricas del sistema**:
   - Forecast Value
   - Total Forecast

6. **Click "Editar"** en una
7. **Modifica algo** (ej: descripción)
8. **Guardar**
9. **Verifica:** Métrica actualizada para todos

---

## 🎉 Beneficios

✅ **Centralización**
- Métricas críticas en BD, no en código
- Admins las actualizan sin deployments

✅ **Flexibilidad**
- Adapta métricas según cambie el negocio
- No necesitas desarrollador

✅ **Control**
- Solo admins editan
- Todos se benefician de mejoras

✅ **Auditoría**
- Cambios tracked en BD
- `updated_at` timestamp

---

## 🚀 ¡Listo!

**Ejecuta la migración y prueba:**

```
1. Supabase → SQL Editor
2. Ejecuta: 20251216120000_add_system_metrics.sql
3. Refresca app
4. Gestión Métricas → Tab "Sistema"
5. ¡Edita métricas globales!
```

¡El sistema ahora es 100% administrable por usuarios! 🎊
