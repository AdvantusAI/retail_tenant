# 👋 Guía de Onboarding - M8 Platform Analytics

## Bienvenido al Sistema de Dashboards y Análisis

Esta guía te enseñará a usar la plataforma de análisis M8 en 30 minutos.

---

## 📚 Índice

1. [Conceptos Básicos](#conceptos-básicos)
2. [Tu Primer Dashboard](#tu-primer-dashboard)
3. [Usar Filtros](#usar-filtros)
4. [Análisis Profundo (Drill-Down)](#análisis-profundo)
5. [Compartir con tu Equipo](#compartir-con-tu-equipo)
6. [Tips y Trucos](#tips-y-trucos)

---

## 🎯 Conceptos Básicos

### ¿Qué es un Dashboard?

Un **dashboard** es un tablero visual que muestra información importante de tu negocio en tiempo real.

**Ejemplo:**
```
┌──────────────────────────────────────┐
│ Dashboard de Ventas                  │
├─────────────┬────────────┬───────────┤
│ Total Ventas│ Clientes   │ Productos │
│   $125,450  │    342     │    1,247  │
├─────────────┴────────────┴───────────┤
│     📈 Tendencia de Ventas           │
│     (Gráfico de líneas)              │
└──────────────────────────────────────┘
```

### ¿Qué es una Métrica?

Una **métrica** es un valor que mides (ej: Total Forecast, Inventory Turnover).

### ¿Qué es un Widget?

Un **widget** es un componente visual (gráfico, tabla, KPI) que muestra una métrica.

---

## 🚀 Tu Primer Dashboard (10 minutos)

### Paso 1: Acceder al Dashboard Studio

1. **Inicia sesión** en la plataforma
2. **En el menú lateral**, busca **"Dashboard Studio"**
3. **Haz click** para abrir

### Paso 2: Usar un Template

La forma más fácil de empezar es usar un template predefinido.

1. **Click en la pestaña "Templates"**
2. **Verás 3 opciones:**
   - 📊 Forecast Accuracy Overview
   - 📦 Inventory Health Dashboard
   - 📈 Demand Overview

3. **Selecciona uno** (ej: "Demand Overview")
4. **Click en "Usar Template"**

**¡Listo!** Se creó tu primer dashboard.

### Paso 3: Ver tu Dashboard

1. **La página cambia a "Mis Dashboards"**
2. **Verás tu nuevo dashboard** en una card
3. **Click en el botón "Ver"** (icono de ojo 👁️)

**Ahora ves:**
- Gráficos con tus datos
- KPIs con valores actuales
- Todo actualizado en tiempo real

---

## 🎨 Crear Dashboard Personalizado (15 minutos)

### Paso 1: Abrir el Builder

1. **Dashboard Studio**
2. **Click en "Nuevo Dashboard"** (botón azul arriba)

**Se abre el Builder con 3 paneles:**
```
┌──────────┬─────────────────┬──────────┐
│ Widgets  │     Canvas      │ Config   │
│ (Izq)    │    (Centro)     │ (Der)    │
└──────────┴─────────────────┴──────────┘
```

### Paso 2: Agregar tu Primer Widget

**Opción A: Arrastrando**
1. Panel izquierdo: Encuentra "KPI Card"
2. **Arrastra** al canvas (centro)
3. **Suelta** donde quieras

**Opción B: Haciendo Click**
1. **Click en "KPI Card"**
2. Se agrega automáticamente al canvas

### Paso 3: Configurar el Widget

1. **Click en el widget** que agregaste
2. **Panel derecho se activa**

**Tab "Datos":**
- **Título**: "Total Forecast del Mes"
- **Métrica**: Selecciona "Total Forecast"
- **Tiempo Real**: ✅ Activar

**Tab "Estilo":**
- **Altura**: 300px
- **Color**: Elige un color (azul, verde, etc.)

### Paso 4: Agregar Más Widgets

**Agrega un gráfico de tendencia:**

1. **Arrastra "Line Chart"** al canvas
2. **Configuración:**
   - Título: "Tendencia de Forecast"
   - Métrica: Total Forecast
   - Altura: 400px
   - Show Grid: ✅

3. **Redimensiona:** Arrastra desde las esquinas
4. **Reordena:** Arrastra desde el header

### Paso 5: Guardar

1. **Edita el nombre** del dashboard (arriba izquierda)
2. **Click en "Guardar"** (botón verde)
3. **Mensaje:** "Dashboard guardado exitosamente"

**¡Tu dashboard personalizado está listo!**

---

## 🔍 Usar Filtros (5 minutos)

Los **filtros globales** te permiten enfocarte en datos específicos.

### Aplicar Filtros

1. **En el Builder**, verás **"Filtros Globales"** arriba del canvas

2. **Filtro de Fecha:**
   - Click en "Rango de Fechas"
   - Selecciona "Últimos 30 días"
   - ✅ Todos los widgets se filtran a ese período

3. **Filtro de Productos:**
   - Click en "Productos"
   - Busca productos específicos
   - Marca checkboxes
   - ✅ Solo verás datos de esos productos

4. **Combinar Filtros:**
   - Fecha: Últimos 30 días
   - Productos: 3 productos seleccionados
   - ✅ Widgets muestran solo esos datos

### Limpiar Filtros

**Opción A:** Click en "Limpiar" (arriba a la derecha)
**Opción B:** Click en la "X" al lado de cada filtro

---

## 🔬 Análisis Profundo con Drill-Down (5 minutos)

**Drill-down** te permite hacer click en gráficos para ver más detalles.

### Cómo Usar

1. **Abre un dashboard** con gráficos
2. **Observa el icono de mouse** 🖱️ en el header del widget
3. **Click en cualquier punto** del gráfico:
   - En líneas: Click en un punto
   - En barras: Click en una barra
   - En tablas: Click en una fila

4. **Se abre un modal** con:
   - **Tab "Resumen":** KPIs del punto seleccionado
   - **Tab "Datos Detallados":** Tabla completa

5. **En la tabla detallada:**
   - 🔍 Buscar datos
   - ⬆️⬇️ Ordenar por columnas (click en headers)
   - 📥 Exportar a CSV (botón "Exportar")

**Ejemplo:**
```
Gráfico de ventas →
Click en pico del 15 de marzo →
Modal muestra:
  - Valor: $45,230
  - Productos vendidos: 234
  - Tabla con desglose por producto
→ Exportar a CSV para análisis en Excel
```

---

## 🤝 Compartir con tu Equipo (5 minutos)

### Compartir un Dashboard

1. **Mis Dashboards**
2. **Encuentra el dashboard** que quieres compartir
3. **Click en el botón "Compartir"** (icono Share2)

4. **En el dialog:**
   - **Tab "Usuarios"**
   - Busca y selecciona un usuario
   - **Elige permiso:**
     - **Ver**: Solo puede visualizar
     - **Editar**: Puede modificar el dashboard
   - Click **"Compartir"**

5. **El usuario recibirá acceso** inmediatamente

### Ver Dashboards Compartidos Contigo

1. **Dashboard Studio**
2. **Tab "Compartidos"** (icono de usuarios)
3. **Verás todos los dashboards** compartidos contigo
4. **Badge indica tu permiso:** Ver o Editar

### Link Público (Opcional)

Si quieres compartir con personas sin acceso:

1. **Tab "Link Público"**
2. **Activa el toggle**
3. **Se genera URL única**
4. **Click "Copiar"**
5. **Comparte esa URL** (por email, Slack, etc.)

---

## 💡 Tips y Trucos

### 1. Usa Templates para Empezar

❌ **No:** Crear dashboard desde cero
✅ **Sí:** Usar template y personalizarlo

### 2. Duplica en Lugar de Recrear

Si necesitas widgets similares:
1. Click en icono de copiar 📄 en el widget
2. Se crea una copia
3. Solo cambia lo necesario

### 3. Aplica Filtros Antes de Compartir

Si siempre analizas los últimos 30 días:
1. Aplica filtro "Últimos 30 días"
2. Guarda el dashboard
3. **Los filtros se guardan también**
4. Cuando compartas, otros verán el mismo filtro

### 4. Usa Drill-Down para Investigar

Cuando veas algo interesante:
1. Click en ese punto del gráfico
2. Investiga los datos subyacentes
3. Exporta a CSV si necesitas

### 5. Organiza tus Dashboards

Usa nombres descriptivos:
- ✅ "Ventas Región Norte - Semanal"
- ❌ "Dashboard 1"

---

## 🎓 Flujo de Trabajo Recomendado

### Para Análisis Diario:

```
1. Abrir Dashboard Studio
2. Ir a "Mis Dashboards"
3. Abrir dashboard favorito
4. Aplicar filtros de fecha (hoy, esta semana)
5. Revisar KPIs
6. Si algo llama atención → Drill-down
7. Exportar datos si es necesario
```

### Para Reportes Semanales:

```
1. Crear dashboard específico
2. Aplicar filtros: "Últimos 7 días"
3. Agregar widgets relevantes
4. Compartir con gerente (permiso: Ver)
5. Actualizar semanalmente
```

### Para Colaboración:

```
1. Crear dashboard
2. Compartir con equipo (permiso: Editar)
3. Todos pueden agregar/modificar widgets
4. Dashboard evoluciona con el equipo
```

---

## ❓ Preguntas Frecuentes

### ¿Puedo tener múltiples dashboards?

**Sí**, ilimitados. Crea uno por área, proyecto, o período.

### ¿Los dashboards se actualizan automáticamente?

**Sí**, si el widget tiene tiempo real activado (badge "Live" verde).

### ¿Puedo deshacer cambios?

**Sí**, en el Builder hay botones Undo/Redo (↶ ↷).

### ¿Puedo compartir con personas fuera de la empresa?

**Sí**, usa el Link Público. No necesitan login.

### ¿Los filtros afectan a todos los widgets?

**Sí**, los filtros globales se aplican a todo el dashboard.

### ¿Puedo exportar datos?

**Sí**, desde el drill-down puedes exportar a CSV.

---

## 🆘 ¿Necesitas Ayuda?

### Si un widget dice "No hay datos disponibles":

1. Verifica que hay datos en ese período
2. Prueba cambiar el filtro de fecha
3. Pregunta a tu admin si la métrica está bien configurada

### Si no puedes editar un dashboard:

1. Verifica que tengas permiso "Editar" (no solo "Ver")
2. Mira el badge en "Dashboards Compartidos"

### Si un dashboard no se guarda:

1. Asegúrate de tener al menos un widget
2. Dale un nombre al dashboard
3. Si persiste, contacta a soporte técnico

---

## 🎯 Próximos Pasos

Ahora que conoces lo básico:

1. **Crea tu primer dashboard** (usa un template)
2. **Personalízalo** con filtros
3. **Compártelo** con un compañero
4. **Explora drill-down** haciendo click en gráficos

---

## 📖 Recursos Adicionales

**Para usuarios avanzados:**
- METRICS_MANAGEMENT_GUIDE.md - Crear métricas personalizadas
- DASHBOARD_BUILDER_GUIDE.md - Features avanzados del builder
- GLOBAL_FILTERS_GUIDE.md - Filtros avanzados

**Para administradores:**
- ADMIN_METRICS_GUIDE.md - Gestión de métricas del sistema
- SHARING_GUIDE.md - Gestión de permisos

---

## ✅ Checklist de Primer Uso

Completa estas tareas para familiarizarte:

- [ ] Abre Dashboard Studio
- [ ] Ve los templates disponibles
- [ ] Crea dashboard desde template
- [ ] Abre el dashboard creado
- [ ] Aplica un filtro de fecha
- [ ] Haz drill-down en un gráfico
- [ ] Exporta datos a CSV
- [ ] Comparte con un compañero
- [ ] Ve tab "Compartidos"
- [ ] Crea dashboard desde cero en Builder
- [ ] Arrastra 3 widgets
- [ ] Configura cada widget
- [ ] Guarda tu dashboard

---

## 🎉 ¡Listo para Empezar!

**Empieza aquí:**
```
1. Ve a: Dashboard Studio
2. Click: "Templates"
3. Click: "Usar Template" en cualquiera
4. Click: "Ver"
5. ¡Explora tu primer dashboard!
```

**Tiempo estimado:** 2 minutos para ver resultados

---

## 🌟 Mejores Prácticas

### DO ✅

- Usa nombres descriptivos para dashboards
- Aplica filtros antes de compartir
- Usa templates como punto de partida
- Guarda múltiples versiones (exportar JSON)
- Comparte dashboards relevantes con equipo

### DON'T ❌

- No crees widgets sin configurar la métrica
- No compartas sin verificar que funciona
- No olvides aplicar filtros si son importantes
- No uses "Dashboard 1, Dashboard 2" como nombres

---

## 💪 Te Convertirás en Experto

Después de usar el sistema 1 semana:

**Podrás:**
- ✅ Crear dashboards en 5 minutos
- ✅ Aplicar filtros complejos
- ✅ Hacer análisis profundo con drill-down
- ✅ Compartir insights con equipo
- ✅ Exportar datos para reportes

**Y si quieres más:**
- ✅ Crear métricas personalizadas
- ✅ Personalizar visualizaciones
- ✅ Automatizar reportes

---

## 🎓 Ejercicio Práctico

**Tarea:** Crea un dashboard de análisis de forecast

1. Dashboard Studio → Nuevo Dashboard
2. Nombre: "Mi Análisis de Forecast"
3. Filtros: Últimos 30 días
4. Widgets:
   - KPI: Total Forecast
   - Line: Tendencia diaria
   - Bar: Por producto (top 10)
5. Guardar
6. Compartir con tu manager (permiso: Ver)

**Tiempo:** 10 minutos

---

## 🎊 ¡Bienvenido a M8 Analytics!

Tienes acceso a una plataforma profesional de análisis.

**Empieza creando tu primer dashboard ahora** 👇

```
Dashboard Studio → Templates → "Demand Overview" → Usar Template → Ver
```

¡Éxito! 🚀
