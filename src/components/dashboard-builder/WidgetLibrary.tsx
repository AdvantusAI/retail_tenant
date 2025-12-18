import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { getAllMetrics } from '@/semantic-layer/registry';
import {
  BarChart3,
  LineChart as LineChartIcon,
  PieChart as PieChartIcon,
  Activity,
  Table,
  TrendingUp,
  AreaChart as AreaChartIcon,
  Sparkles
} from 'lucide-react';

interface WidgetLibraryProps {
  onAddWidget: (widgetType: WidgetType) => void;
}

export type WidgetType = {
  type: 'kpi' | 'line' | 'bar' | 'area' | 'pie' | 'table';
  name: string;
  description: string;
  icon: React.ElementType;
  defaultSize: { w: number; h: number };
};

const widgetTypes: WidgetType[] = [
  {
    type: 'kpi',
    name: 'KPI Card',
    description: 'Valor grande con tendencia',
    icon: Activity,
    defaultSize: { w: 3, h: 3 }
  },
  {
    type: 'line',
    name: 'Line Chart',
    description: 'Gráfico de líneas temporal',
    icon: LineChartIcon,
    defaultSize: { w: 6, h: 4 }
  },
  {
    type: 'bar',
    name: 'Bar Chart',
    description: 'Gráfico de barras',
    icon: BarChart3,
    defaultSize: { w: 6, h: 4 }
  },
  {
    type: 'area',
    name: 'Area Chart',
    description: 'Gráfico de área',
    icon: AreaChartIcon,
    defaultSize: { w: 6, h: 4 }
  },
  {
    type: 'pie',
    name: 'Pie Chart',
    description: 'Gráfico circular',
    icon: PieChartIcon,
    defaultSize: { w: 4, h: 4 }
  },
  {
    type: 'table',
    name: 'Table',
    description: 'Tabla de datos',
    icon: Table,
    defaultSize: { w: 12, h: 4 }
  }
];

export function WidgetLibrary({ onAddWidget }: WidgetLibraryProps) {
  const { user } = useAuth();
  const predefinedMetrics = getAllMetrics();

  // Fetch custom metrics
  const { data: customMetrics } = useQuery({
    queryKey: ['custom-metrics', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .schema('m8_schema' as any)
        .from('custom_metrics' as any)
        .select('*')
        .eq('user_id', user?.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    },
    enabled: !!user?.id
  });

  // Combine predefined and custom metrics
  const allMetrics = [
    ...predefinedMetrics,
    ...(customMetrics || []).map((cm: any) => ({
      id: cm.id,
      name: cm.metric_name,
      description: cm.metric_description || '',
      category: cm.category || 'Custom',
      type: cm.metric_definition.type || 'count',
      dimensions: cm.metric_definition.dimensions || [],
      realtime: cm.metric_definition.realtime,
      isCustom: true
    }))
  ];

  return (
    <div className="w-80 border-r bg-gray-50 flex flex-col h-full">
      <div className="p-4 border-b bg-white">
        <h2 className="font-semibold text-lg">Widget Library</h2>
        <p className="text-sm text-gray-500">Arrastra o haz click para agregar</p>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4 space-y-8">
          {/* Widget Types */}
          <div>
            <h3 className="font-semibold text-sm mb-3 text-gray-700 pb-2 border-b">
              Tipos de Widgets
            </h3>
            <div className="space-y-2 mt-3">
              {widgetTypes.map((widgetType) => (
                <Card
                  key={widgetType.type}
                  className="cursor-pointer hover:shadow-md hover:border-blue-500 transition-all"
                  onClick={() => onAddWidget(widgetType)}
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData('widgetType', JSON.stringify(widgetType));
                  }}
                >
                  <CardContent className="p-3">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center">
                        <widgetType.icon className="h-5 w-5 text-blue-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-sm">{widgetType.name}</div>
                        <div className="text-xs text-gray-500 truncate">
                          {widgetType.description}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="pt-4 border-t">
            <h3 className="font-semibold text-sm mb-3 text-gray-700 pb-2 border-b">
              Métricas Disponibles
            </h3>
            <div className="space-y-2 mt-3">
              {/* Show custom metrics first if any */}
              {customMetrics && customMetrics.length > 0 && (
                <>
                  <div className="text-xs text-purple-600 font-semibold flex items-center gap-1">
                    <Sparkles className="h-3 w-3" />
                    Personalizadas
                  </div>
                  {customMetrics.slice(0, 3).map((metric: any) => (
                    <div
                      key={metric.id}
                      className="p-2 border rounded-lg bg-purple-50 hover:bg-purple-100 cursor-pointer text-xs border-purple-200"
                      onClick={() => onAddWidget({ ...widgetTypes[0], type: 'kpi' })}
                    >
                      <div className="font-medium flex items-center gap-1">
                        <Sparkles className="h-3 w-3 text-purple-600" />
                        {metric.metric_name}
                      </div>
                      <div className="text-gray-600 flex gap-1 mt-1">
                        <Badge variant="secondary" className="text-xs">
                          {metric.metric_definition.type}
                        </Badge>
                        {metric.metric_definition.realtime?.enabled && (
                          <Badge variant="outline" className="text-xs">
                            Live
                          </Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </>
              )}

              {/* Predefined metrics */}
              <div className="text-xs text-gray-600 font-semibold mt-3">
                Predefinidas
              </div>
              {predefinedMetrics.slice(0, 5).map((metric) => (
                <div
                  key={metric.id}
                  className="p-2 border rounded-lg bg-white hover:bg-blue-50 cursor-pointer text-xs"
                  onClick={() => onAddWidget({ ...widgetTypes[0], type: 'kpi' })}
                >
                  <div className="font-medium">{metric.name}</div>
                  <div className="text-gray-500 flex gap-1 mt-1">
                    <Badge variant="secondary" className="text-xs">
                      {metric.type}
                    </Badge>
                    {metric.realtime?.enabled && (
                      <Badge variant="outline" className="text-xs">
                        Live
                      </Badge>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Tips */}
          
        </div>
      </ScrollArea>
    </div>
  );
}
