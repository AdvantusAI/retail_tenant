# 🎨 Guía: Dashboard Builder con Drag & Drop

## ✅ Fase 2 Completada - Dashboard Builder Interactivo

### Lo que se implementó:

1. **✅ Editor Visual con Drag & Drop**
   - Arrastra widgets desde la librería
   - Reordena widgets en el canvas
   - Redimensiona widgets usando las esquinas
   - Grid layout responsive de 12 columnas

2. **✅ Librería de Widgets**
   - 6 tipos de widgets disponibles
   - Preview visual de cada tipo
   - Drag & drop o click para agregar

3. **✅ Configurador de Widgets**
   - Panel derecho para configurar widget seleccionado
   - Cambiar métrica en vivo
   - Ajustar tipo de gráfico
   - Configurar colores y estilos
   - Habilitar tiempo real

4. **✅ Sistema de Guardado de Layouts**
   - Guardar posiciones y tamaños
   - Actualizar dashboards existentes
   - Historial de cambios (Undo/Redo)

5. **✅ Funcionalidades Extra**
   - Duplicar widgets
   - Eliminar widgets
   - Deshacer/rehacer cambios (Undo/Redo)
   - Exportar configuración a JSON
   - Vista previa antes de guardar

---

## 🚀 Cómo Usar el Dashboard Builder

### Método 1: Crear Dashboard Nuevo

1. **Ve a Dashboard Studio**
   - http://localhost:5173/dashboard-studio

2. **Click en "Nuevo Dashboard"** (botón azul arriba a la derecha)

3. **Se abrirá el Builder** con 3 paneles:
   - **Izquierda**: Widget Library (biblioteca de widgets)
   - **Centro**: Canvas (donde construyes el dashboard)
   - **Derecha**: Widget Configurator (para configurar widgets)

### Método 2: Editar Dashboard Existente

1. **Ve a "Mis Dashboards"**
2. **Click en el botón de lápiz (Edit)** en cualquier dashboard
3. **Se abrirá el Builder** con el dashboard cargado

---

## 📚 Tutorial Paso a Paso

### Paso 1: Agregar Tu Primer Widget

**Opción A: Arrastrando**
1. En el panel izquierdo, encuentra "Widget Library"
2. Arrastra un widget (ej: "KPI Card") al canvas
3. Suéltalo donde quieras

**Opción B: Click**
1. Haz click en cualquier widget de la librería
2. Se agregará automáticamente al canvas

### Paso 2: Configurar el Widget

1. **Click en el widget** que agregaste (aparecerá con borde azul)
2. **El panel derecho se activará** mostrando opciones

**Tab "Datos":**
- **Título**: Dale un nombre descriptivo
- **Métrica**: Selecciona qué quieres medir
  - Forecast Accuracy
  - Inventory Turnover
  - Total Demand
  - Fill Rate
  - Safety Stock Coverage
  - O cualquier métrica personalizada
- **Tipo de Visualización**: Cambia el tipo de gráfico
- **Dimensiones**: Selecciona cómo segmentar los datos
- **Tiempo Real**: Activa para actualizaciones automáticas

**Tab "Estilo":**
- **Altura**: Ajusta la altura del gráfico (px)
- **Mostrar Grid**: Toggle para mostrar/ocultar grid
- **Mostrar Leyenda**: Toggle para leyenda
- **Color Primario**: Selecciona color del gráfico
- **Etiquetas de Ejes**: Para gráficos line/bar/area

### Paso 3: Organizar el Dashboard

**Reordenar Widgets:**
1. Arrastra el header del widget (donde está el nombre)
2. Muévelo a otra posición
3. Otros widgets se ajustarán automáticamente

**Redimensionar Widgets:**
1. Arrastra desde cualquier esquina del widget
2. El widget se redimensionará
3. Min size: 2x2 columnas/filas

**Duplicar Widget:**
1. Click en el icono de copiar (📄) en el header del widget
2. Se creará una copia del widget
3. La copia aparecerá al lado

**Eliminar Widget:**
1. Click en el icono de papelera (🗑️) en el header
2. El widget se eliminará inmediatamente
3. Usa Undo si fue un error

### Paso 4: Guardar el Dashboard

1. **Edita el nombre** del dashboard (arriba a la izquierda)
2. **Click en "Guardar"** (botón verde arriba a la derecha)
3. **Verás**: "Dashboard guardado exitosamente"
4. **Regresarás automáticamente** a "Mis Dashboards"

---

## 🎯 Tipos de Widgets Disponibles

### 1. KPI Card
- **Tamaño default**: 3x3
- **Mejor para**: Métricas únicas con valor grande
- **Muestra**:
  - Valor actual grande
  - Tendencia vs valor anterior
  - Mini sparkline

### 2. Line Chart
- **Tamaño default**: 6x4
- **Mejor para**: Tendencias temporales
- **Configurable**:
  - Múltiples líneas
  - Grid y leyenda
  - Etiquetas de ejes

### 3. Bar Chart
- **Tamaño default**: 6x4
- **Mejor para**: Comparaciones entre categorías
- **Configurable**:
  - Barras verticales
  - Grid y leyenda
  - Colores personalizados

### 4. Area Chart
- **Tamaño default**: 6x4
- **Mejor para**: Volumen temporal
- **Configurable**:
  - Área rellena
  - Opacidad
  - Stack mode

### 5. Pie Chart
- **Tamaño default**: 4x4
- **Mejor para**: Distribución porcentual
- **Configurable**:
  - Colores de segmentos
  - Leyenda
  - Labels

### 6. Table
- **Tamaño default**: 12x4 (ancho completo)
- **Mejor para**: Datos tabulares detallados
- **Muestra**:
  - Todas las columnas de datos
  - Scroll si es necesario

---

## ⌨️ Atajos y Tips

### Atajos de Teclado

Actualmente estos están implementados a nivel de UI:

- **Undo**: Click en el botón ↶
- **Redo**: Click en el botón ↷

### Tips de Productividad

1. **Duplica en lugar de crear**
   - Si varios widgets usan la misma métrica
   - Duplica uno y solo cambia los detalles

2. **Usa el sistema de grid**
   - 12 columnas de ancho
   - Widgets se ajustan automáticamente
   - Min 2 columnas de ancho

3. **Configura antes de duplicar**
   - Configura completamente un widget
   - Luego duplica para crear variaciones

4. **Preview frecuentemente**
   - Click en "Vista Previa" para ver el resultado
   - Verifica que todo se vea bien
   - Regresa al builder si necesitas ajustes

5. **Guarda versiones**
   - Exporta configuración JSON
   - Guarda diferentes versiones
   - Útil para backups

---

## 🎨 Diseño de Layout

### Sistema de Grid

El builder usa un grid de **12 columnas**:

```
┌─────┬─────┬─────┬─────┬─────┬─────┬─────┬─────┬─────┬─────┬─────┬─────┐
│  1  │  2  │  3  │  4  │  5  │  6  │  7  │  8  │  9  │ 10  │ 11  │ 12  │
└─────┴─────┴─────┴─────┴─────┴─────┴─────┴─────┴─────┴─────┴─────┴─────┘
```

**Ejemplos de layouts comunes:**

**Layout 1: 3 KPIs + 1 Gráfico**
```
┌─────────────┬─────────────┬─────────────┐
│  KPI (4x3)  │  KPI (4x3)  │  KPI (4x3)  │
├─────────────┴─────────────┴─────────────┤
│           Chart (12x4)                    │
└───────────────────────────────────────────┘
```

**Layout 2: 2 Gráficos Side by Side**
```
┌────────────────────────┬────────────────────────┐
│   Chart 1 (6x4)        │   Chart 2 (6x4)        │
└────────────────────────┴────────────────────────┘
```

**Layout 3: Métricas Dashboard**
```
┌────────┬────────┬────────┬────────┐
│KPI(3x3)│KPI(3x3)│KPI(3x3)│KPI(3x3)│
├────────┴────────┴────────┴────────┤
│        Line Chart (12x4)           │
├───────────────┬────────────────────┤
│ Bar (6x4)     │  Pie (6x4)         │
└───────────────┴────────────────────┘
```

---

## 📊 Ejemplo Completo: Dashboard de Ventas

### Paso 1: Estructura

1. **Click en "Nuevo Dashboard"**
2. **Cambia el nombre** a "Dashboard de Ventas"

### Paso 2: Agregar KPIs (fila superior)

1. **Arrastra "KPI Card"** al canvas (3 veces)
2. **Configura el primero**:
   - Título: "Total Demand"
   - Métrica: Total Demand
   - Tiempo Real: ✅ Activado

3. **Duplica** el KPI 2 veces
4. **Cambia métricas** en los duplicados:
   - KPI 2: Fill Rate
   - KPI 3: Forecast Accuracy

### Paso 3: Agregar Gráfico de Tendencia

1. **Arrastra "Line Chart"** debajo de los KPIs
2. **Redimensiona** a ancho completo (12 columnas)
3. **Configura**:
   - Título: "Tendencia de Demanda"
   - Métrica: Total Demand
   - Dimensiones: time
   - Altura: 400px
   - Show Grid: ✅
   - X Axis Label: "Fecha"
   - Y Axis Label: "Cantidad"

### Paso 4: Agregar Comparativos

1. **Arrastra "Bar Chart"**
2. **Configura**:
   - Título: "Demanda por Producto"
   - Métrica: Total Demand
   - Dimensiones: product
   - Tamaño: 6x4

3. **Arrastra "Pie Chart"** al lado
4. **Configura**:
   - Título: "Distribución Fill Rate"
   - Métrica: Fill Rate
   - Tamaño: 6x4

### Paso 5: Guardar

1. **Click en "Guardar"**
2. **Listo!** Tu dashboard está creado

---

## 🔄 Funcionalidades Avanzadas

### Historial de Cambios (Undo/Redo)

Cada cambio que hagas se guarda en el historial:

1. **Undo** (↶): Deshace el último cambio
2. **Redo** (↷): Rehace el cambio deshecho
3. **Contador**: Muestra posición actual en el historial (ej: 5/10)

**Se registran cambios de:**
- Agregar widget
- Eliminar widget
- Mover widget
- Redimensionar widget
- Configurar widget
- Cambiar nombre del dashboard

### Exportar Dashboard

1. **Click en "Exportar"** (botón con icono de descarga)
2. **Se descarga** un archivo JSON con toda la configuración
3. **Usa este archivo** para:
   - Backup
   - Compartir con otros
   - Version control
   - Migrar entre ambientes

**Formato del archivo:**
```json
{
  "id": "dashboard-uuid",
  "name": "Mi Dashboard",
  "widgets": [...],
  "layout": "grid"
}
```

### Vista Previa

1. **Click en "Vista Previa"**
2. **Se abre** la tab de preview
3. **Verás** el dashboard renderizado
4. **Los widgets mostrarán datos reales** (si las métricas tienen datos)
5. **Regresa al Builder** para seguir editando

---

## 🐛 Troubleshooting

### Problema: No puedo arrastrar widgets

**Solución:**
1. Asegúrate de arrastrar desde el icono de grip (≡) en el header
2. Si arrastra desde la librería, arrastra el card completo

### Problema: Widget no se configura

**Causa:** No está seleccionado

**Solución:**
1. Click directamente en el widget
2. Debería aparecer con borde azul
3. El panel derecho se activará

### Problema: Los widgets se solapan

**Solución:**
1. El grid ajusta automáticamente
2. Si se solapan, redimensiona o mueve uno
3. El sistema empujará los demás hacia abajo

### Problema: No puedo hacer Undo

**Causa:** Estás al inicio del historial

**Solución:**
- El botón Undo se desactiva si no hay cambios previos
- Haz un cambio primero

### Problema: El dashboard no se guarda

**Verificar:**
1. ¿Estás autenticado?
2. ¿La tabla `user_dashboards` existe en Supabase?
3. ¿Hay errores en la consola? (F12)

---

## 💡 Mejores Prácticas

### 1. Organización

- **Agrupa widgets relacionados** visualmente
- **Usa KPIs arriba** para métricas clave
- **Gráficos detallados abajo** para drill-down

### 2. Performance

- **No agregues demasiados widgets** (max 10-12)
- **Desactiva tiempo real** en widgets que no lo necesitan
- **Usa tamaños razonables** (no muy pequeños)

### 3. UX

- **Nombres descriptivos** para cada widget
- **Colores consistentes** en todo el dashboard
- **Dimensiones coherentes** (todos los KPIs del mismo tamaño)

### 4. Mantenimiento

- **Exporta frecuentemente** tu configuración
- **Guarda versiones** antes de cambios grandes
- **Usa templates** para dashboards similares

---

## 🎉 ¡Listo para Crear!

Ahora tienes un Dashboard Builder completamente funcional con:

✅ Drag & Drop
✅ Redimensionar
✅ Configuración completa
✅ Undo/Redo
✅ Exportar
✅ Vista Previa
✅ Guardar en base de datos

**¡Ve a Dashboard Studio y crea tu primer dashboard!** 🚀

---

## 📁 Archivos Implementados

```
src/components/dashboard-builder/
├── DashboardBuilder.tsx      # Componente principal
├── WidgetLibrary.tsx          # Panel de widgets
├── WidgetConfigurator.tsx     # Panel de configuración
├── DashboardCanvas.tsx        # Canvas con grid layout
└── index.ts

Actualizado:
src/pages/DashboardStudio.tsx  # Integración del builder
```

---

## 🔮 Próximas Mejoras Sugeridas

Aunque no están en esta fase, podrías agregar:

- [ ] Import de dashboards desde JSON
- [ ] Compartir dashboards con otros usuarios
- [ ] Dashboard público con URL única
- [ ] Filtros globales aplicables a todos los widgets
- [ ] Temas de color predefinidos
- [ ] Snap to grid más preciso
- [ ] Keyboard shortcuts para acciones comunes
- [ ] Mobile responsive builder

¡Pero lo que tienes ahora es 100% funcional! 🎊
