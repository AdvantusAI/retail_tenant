import { useState } from 'react';
import { Layout } from 'react-grid-layout';
import { DashboardConfig, WidgetConfig } from '@/semantic-layer/types';
import { WidgetLibrary, WidgetType } from './WidgetLibrary';
import { WidgetConfigurator } from './WidgetConfigurator';
import { DashboardCanvas } from './DashboardCanvas';
import { GlobalFilters, GlobalFiltersValue } from '@/components/filters';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Save, Eye, Undo2, Redo2, Download, ChevronDown, ChevronUp } from 'lucide-react';
import { toast } from 'sonner';

interface DashboardBuilderProps {
  initialDashboard?: DashboardConfig;
  onSave?: (dashboard: DashboardConfig) => void;
  onPreview?: (dashboard: DashboardConfig) => void;
}

export function DashboardBuilder({
  initialDashboard,
  onSave,
  onPreview
}: DashboardBuilderProps) {
  const [dashboard, setDashboard] = useState<DashboardConfig>(
    initialDashboard || {
      id: crypto.randomUUID(),
      name: 'Nuevo Dashboard',
      widgets: [],
      layout: 'grid'
    }
  );

  const [selectedWidgetId, setSelectedWidgetId] = useState<string | null>(null);
  const [history, setHistory] = useState<DashboardConfig[]>([dashboard]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [showFilters, setShowFilters] = useState(true);

  // Add widget
  const addWidget = (widgetType: WidgetType) => {
    const newWidget: WidgetConfig = {
      id: `widget-${Date.now()}`,
      title: widgetType.name,
      metricId: 'forecast_accuracy', // Default metric
      chartType: widgetType.type,
      chartConfig: {
        height: 300,
        showGrid: true,
        showLegend: true
      },
      gridPosition: {
        x: (dashboard.widgets.length * 2) % 12,
        y: Infinity, // Auto-place at bottom
        w: widgetType.defaultSize.w,
        h: widgetType.defaultSize.h,
        minW: 2,
        minH: 2
      },
      realtime: false
    };

    updateDashboard({
      widgets: [...dashboard.widgets, newWidget]
    });

    setSelectedWidgetId(newWidget.id);
    toast.success('Widget agregado');
  };

  // Update widget
  const updateWidget = (widgetId: string, updates: Partial<WidgetConfig>) => {
    updateDashboard({
      widgets: dashboard.widgets.map(w =>
        w.id === widgetId ? { ...w, ...updates } : w
      )
    });
  };

  // Delete widget
  const deleteWidget = (widgetId: string) => {
    updateDashboard({
      widgets: dashboard.widgets.filter(w => w.id !== widgetId)
    });

    if (selectedWidgetId === widgetId) {
      setSelectedWidgetId(null);
    }

    toast.success('Widget eliminado');
  };

  // Duplicate widget
  const duplicateWidget = (widgetId: string) => {
    const widget = dashboard.widgets.find(w => w.id === widgetId);
    if (!widget) return;

    const newWidget: WidgetConfig = {
      ...widget,
      id: `widget-${Date.now()}`,
      title: `${widget.title} (Copia)`,
      gridPosition: {
        ...widget.gridPosition!,
        x: (widget.gridPosition!.x + 2) % 12,
        y: widget.gridPosition!.y + 1
      }
    };

    updateDashboard({
      widgets: [...dashboard.widgets, newWidget]
    });

    toast.success('Widget duplicado');
  };

  // Handle layout change from grid
  const handleLayoutChange = (layout: Layout[]) => {
    const updatedWidgets = dashboard.widgets.map(widget => {
      const layoutItem = layout.find(l => l.i === widget.id);
      if (layoutItem) {
        return {
          ...widget,
          gridPosition: {
            x: layoutItem.x,
            y: layoutItem.y,
            w: layoutItem.w,
            h: layoutItem.h,
            minW: widget.gridPosition?.minW || 2,
            minH: widget.gridPosition?.minH || 2
          }
        };
      }
      return widget;
    });

    setDashboard(prev => ({
      ...prev,
      widgets: updatedWidgets
    }));
  };

  // Handle drop from widget library
  const handleDrop = (layout: Layout[], layoutItem: Layout, event: DragEvent) => {
    const widgetTypeData = event.dataTransfer?.getData('widgetType');
    if (widgetTypeData) {
      const widgetType: WidgetType = JSON.parse(widgetTypeData);
      addWidget(widgetType);
    }
  };

  // Update dashboard with history
  const updateDashboard = (updates: Partial<DashboardConfig>) => {
    const newDashboard = { ...dashboard, ...updates };

    // Update history
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(newDashboard);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);

    setDashboard(newDashboard);
  };

  // Undo
  const undo = () => {
    if (historyIndex > 0) {
      setHistoryIndex(historyIndex - 1);
      setDashboard(history[historyIndex - 1]);
      toast.info('Deshacer');
    }
  };

  // Redo
  const redo = () => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(historyIndex + 1);
      setDashboard(history[historyIndex + 1]);
      toast.info('Rehacer');
    }
  };

  // Save dashboard
  const saveDashboard = () => {
    if (onSave) {
      onSave(dashboard);
      toast.success('Dashboard guardado');
    }
  };

  // Preview dashboard
  const previewDashboard = () => {
    if (onPreview) {
      onPreview(dashboard);
    }
  };

  // Export dashboard config
  const exportDashboard = () => {
    const dataStr = JSON.stringify(dashboard, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
    const exportFileDefaultName = `dashboard-${dashboard.name.toLowerCase().replace(/\s+/g, '-')}.json`;

    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();

    toast.success('Dashboard exportado');
  };

  const selectedWidget = dashboard.widgets.find(w => w.id === selectedWidgetId);

  return (
    <div className="h-screen flex flex-col">
      {/* Header */}
      <div className="border-b bg-white px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4 flex-1">
          <Input
            value={dashboard.name}
            onChange={(e) => updateDashboard({ name: e.target.value })}
            className="max-w-md font-semibold"
            placeholder="Nombre del Dashboard"
          />
          <span className="text-sm text-gray-500">
            {dashboard.widgets.length} widgets
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* History buttons */}
          <div className="flex gap-1 border-r pr-2 mr-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={undo}
              disabled={historyIndex === 0}
            >
              <Undo2 className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={redo}
              disabled={historyIndex === history.length - 1}
            >
              <Redo2 className="h-4 w-4" />
            </Button>
          </div>

          {/* Action buttons */}
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowFilters(!showFilters)}
            className="gap-2"
          >
            {showFilters ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            Filtros
          </Button>
          <Button variant="outline" size="sm" onClick={exportDashboard}>
            <Download className="h-4 w-4 mr-2" />
            Exportar
          </Button>
          <Button variant="outline" size="sm" onClick={previewDashboard}>
            <Eye className="h-4 w-4 mr-2" />
            Vista Previa
          </Button>
          <Button size="sm" onClick={saveDashboard}>
            <Save className="h-4 w-4 mr-2" />
            Guardar
          </Button>
        </div>
      </div>

      {/* Global Filters */}
      {showFilters && (
        <div className="px-4 pb-2">
          <GlobalFilters
            value={{
              dateRange: dashboard.globalFilters?.dateRange || null,
              productIds: dashboard.globalFilters?.productIds || [],
              locationIds: dashboard.globalFilters?.locationIds || [],
              customerIds: dashboard.globalFilters?.customerIds || []
            }}
            onChange={(filters) => {
              updateDashboard({
                globalFilters: filters
              });
            }}
          />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Widget Library */}
        <WidgetLibrary onAddWidget={addWidget} />

        {/* Canvas */}
        <DashboardCanvas
          widgets={dashboard.widgets}
          selectedWidgetId={selectedWidgetId}
          onSelectWidget={setSelectedWidgetId}
          onLayoutChange={handleLayoutChange}
          onDeleteWidget={deleteWidget}
          onDuplicateWidget={duplicateWidget}
          onDrop={handleDrop}
          globalFilters={dashboard.globalFilters}
        />

        {/* Widget Configurator */}
        <WidgetConfigurator
          widget={selectedWidget || null}
          onUpdate={(updates) => {
            if (selectedWidgetId) {
              updateWidget(selectedWidgetId, updates);
            }
          }}
          onClose={() => setSelectedWidgetId(null)}
        />
      </div>

      {/* Footer */}
      
    </div>
  );
}
