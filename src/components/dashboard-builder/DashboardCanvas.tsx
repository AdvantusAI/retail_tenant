import { useRef } from 'react';
import GridLayout, { Layout } from 'react-grid-layout';
import { WidgetConfig } from '@/semantic-layer/types';
import { LiveWidget } from '@/components/live-dashboard';
import { Button } from '@/components/ui/button';
import { Copy, Trash2, GripVertical } from 'lucide-react';
import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';

interface DashboardCanvasProps {
  widgets: WidgetConfig[];
  selectedWidgetId: string | null;
  onSelectWidget: (widgetId: string) => void;
  onLayoutChange: (layout: Layout[]) => void;
  onDeleteWidget: (widgetId: string) => void;
  onDuplicateWidget: (widgetId: string) => void;
  onDrop: (layout: Layout[], layoutItem: Layout, event: DragEvent) => void;
  globalFilters?: Record<string, any>;
}

export function DashboardCanvas({
  widgets,
  selectedWidgetId,
  onSelectWidget,
  onLayoutChange,
  onDeleteWidget,
  onDuplicateWidget,
  onDrop,
  globalFilters
}: DashboardCanvasProps) {
  const canvasRef = useRef<HTMLDivElement>(null);

  // Convert widgets to layout format
  const layout: Layout[] = widgets.map((widget) => ({
    i: widget.id,
    x: widget.gridPosition?.x || 0,
    y: widget.gridPosition?.y || 0,
    w: widget.gridPosition?.w || 6,
    h: widget.gridPosition?.h || 4,
    minW: widget.gridPosition?.minW || 2,
    minH: widget.gridPosition?.minH || 2
  }));

  const handleDrop = (layout: Layout[], layoutItem: Layout, event: DragEvent) => {
    event.preventDefault();
    onDrop(layout, layoutItem, event);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  };

  if (widgets.length === 0) {
    return (
      <div
        ref={canvasRef}
        className="flex-1 flex items-center justify-center bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg m-4"
        onDragOver={handleDragOver}
        onDrop={(e) => {
          const widgetTypeData = e.dataTransfer.getData('widgetType');
          if (widgetTypeData) {
            // This will be handled by parent component
            console.log('[Canvas] Widget dropped:', widgetTypeData);
          }
        }}
      >
        <div className="text-center p-8">
          <GripVertical className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-700 mb-2">
            Canvas Vacío
          </h3>
          <p className="text-gray-500 mb-4">
            Arrastra widgets desde la librería o haz click para agregar
          </p>
          <div className="text-sm text-gray-400">
            💡 Los widgets se pueden redimensionar y reordenar
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={canvasRef}
      className="flex-1 p-4 bg-gray-50 overflow-auto"
      onDragOver={handleDragOver}
    >
      <GridLayout
        className="layout"
        layout={layout}
        cols={12}
        rowHeight={60}
        width={canvasRef.current?.offsetWidth || 1200}
        onLayoutChange={onLayoutChange}
        onDrop={handleDrop}
        isDroppable={true}
        compactType="vertical"
        preventCollision={false}
        draggableHandle=".widget-drag-handle"
      >
        {widgets.map((widget) => (
          <div
            key={widget.id}
            className={`bg-white rounded-lg shadow-sm border-2 transition-all ${
              selectedWidgetId === widget.id
                ? 'border-blue-500 shadow-lg'
                : 'border-gray-200 hover:border-gray-300'
            }`}
            onClick={(e) => {
              e.stopPropagation();
              onSelectWidget(widget.id);
            }}
          >
            {/* Widget Header */}
            <div className="flex items-center justify-between p-2 border-b bg-gray-50">
              <div className="flex items-center gap-2 flex-1">
                <div className="widget-drag-handle cursor-move p-1 hover:bg-gray-200 rounded">
                  <GripVertical className="h-4 w-4 text-gray-400" />
                </div>
                <span className="text-sm font-medium truncate">
                  {widget.title || 'Widget Sin Título'}
                </span>
              </div>
              <div className="flex gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 w-6 p-0"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDuplicateWidget(widget.id);
                  }}
                >
                  <Copy className="h-3 w-3" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 w-6 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteWidget(widget.id);
                  }}
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            </div>

            {/* Widget Content */}
            <div className="p-2 h-[calc(100%-40px)] overflow-hidden">
              <LiveWidget
                widget={widget}
                realtime={widget.realtime}
                globalFilters={globalFilters}
              />
            </div>
          </div>
        ))}
      </GridLayout>
    </div>
  );
}
