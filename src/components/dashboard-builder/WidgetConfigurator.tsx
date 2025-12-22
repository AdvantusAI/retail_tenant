import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { WidgetConfig, MetricSeries } from '@/semantic-layer/types';
import { getAllMetrics, getMetricCategories } from '@/semantic-layer/registry';
import { X, Settings, Sparkles, Plus, Trash2 } from 'lucide-react';

interface WidgetConfiguratorProps {
  widget: WidgetConfig | null;
  onUpdate: (updates: Partial<WidgetConfig>) => void;
  onClose: () => void;
}

export function WidgetConfigurator({ widget, onUpdate, onClose }: WidgetConfiguratorProps) {
  const { user } = useAuth();
  const [localConfig, setLocalConfig] = useState<Partial<WidgetConfig>>(widget || {});
  const predefinedMetrics = getAllMetrics();
  const predefinedCategories = getMetricCategories();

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
      realtime: cm.metric_definition.realtime
    }))
  ];

  // Get all categories (predefined + custom)
  const allCategories = Array.from(
    new Set([
      ...predefinedCategories,
      ...(customMetrics || []).map((cm: any) => cm.category || 'Custom')
    ])
  );

  useEffect(() => {
    if (widget) {
      setLocalConfig(widget);
    }
  }, [widget]);

  if (!widget) {
    return (
      <div className="w-80 border-l bg-gray-50 flex items-center justify-center p-8 text-center">
        <div className="text-gray-400">
          <Settings className="h-12 w-12 mx-auto mb-3" />
          <p className="text-sm">Selecciona un widget para configurar</p>
        </div>
      </div>
    );
  }

  const handleUpdate = (key: keyof WidgetConfig, value: any) => {
    const updates = { [key]: value };
    setLocalConfig(prev => ({ ...prev, ...updates }));
    onUpdate(updates);
  };

  const selectedMetric = allMetrics.find(m => m.id === localConfig.metricId);

  return (
    <div className="w-80 border-l bg-white flex flex-col h-full">
      <div className="p-4 border-b flex items-center justify-between">
        <h2 className="font-semibold text-lg">Widget Config</h2>
        <Button variant="ghost" size="sm" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4">
          <Tabs defaultValue="data">
            <TabsList className="w-full">
              <TabsTrigger value="data" className="flex-1">Datos</TabsTrigger>
              <TabsTrigger value="style" className="flex-1">Estilo</TabsTrigger>
            </TabsList>

            {/* Data Tab */}
            <TabsContent value="data" className="space-y-4 mt-4">
              {/* Widget Title */}
              <div>
                <Label htmlFor="title">Título del Widget</Label>
                <Input
                  id="title"
                  value={localConfig.title || ''}
                  onChange={(e) => handleUpdate('title', e.target.value)}
                  placeholder="Ej: Ventas Totales"
                />
              </div>

              {/* Metric Selection */}
              <div>
                <Label>Métrica</Label>
                <Select
                  value={localConfig.metricId}
                  onValueChange={(value) => handleUpdate('metricId', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecciona una métrica" />
                  </SelectTrigger>
                  <SelectContent>
                    {allCategories.map(category => {
                      const categoryMetrics = allMetrics.filter(m => m.category === category);
                      if (categoryMetrics.length === 0) return null;

                      return (
                        <div key={category}>
                          <div className="px-2 py-1 text-xs font-semibold text-gray-500 flex items-center gap-1">
                            {category}
                            {category === 'Custom' && (
                              <Sparkles className="h-3 w-3 text-purple-500" />
                            )}
                          </div>
                          {categoryMetrics.map(metric => (
                            <SelectItem key={metric.id} value={metric.id}>
                              {metric.name}
                            </SelectItem>
                          ))}
                        </div>
                      );
                    })}
                  </SelectContent>
                </Select>
                {selectedMetric && (
                  <div className="mt-1">
                    <p className="text-xs text-gray-500">
                      {selectedMetric.description}
                    </p>
                    {!predefinedMetrics.find(m => m.id === selectedMetric.id) && (
                      <Badge variant="outline" className="text-xs mt-1">
                        <Sparkles className="h-3 w-3 mr-1" />
                        Métrica Personalizada
                      </Badge>
                    )}
                  </div>
                )}
              </div>

              {/* Chart Type */}
              <div>
                <Label>Tipo de Visualización</Label>
                <Select
                  value={localConfig.chartType}
                  onValueChange={(value: any) => handleUpdate('chartType', value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="kpi">KPI Card</SelectItem>
                    <SelectItem value="line">Line Chart</SelectItem>
                    <SelectItem value="bar">Bar Chart</SelectItem>
                    <SelectItem value="area">Area Chart</SelectItem>
                    <SelectItem value="pie">Pie Chart</SelectItem>
                    <SelectItem value="table">Table</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Multiple Series Configuration */}
              {(localConfig.chartType === 'line' || localConfig.chartType === 'bar' || localConfig.chartType === 'area') && (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <Label>Series (Múltiples Métricas)</Label>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const currentSeries = localConfig.metricIds || [];
                        
                        // Add new series - always add just one
                        const newSeries: MetricSeries = {
                          metricId: localConfig.metricId || 'forecast_accuracy',
                          name: undefined,
                          chartType: localConfig.chartType || 'line' // Default to widget's chart type
                        };
                        
                        handleUpdate('metricIds', [...currentSeries, newSeries]);
                      }}
                      className="h-7 px-2"
                    >
                      <Plus className="h-3 w-3 mr-1" />
                      Agregar Serie
                    </Button>
                  </div>
                  
                  {localConfig.metricIds && localConfig.metricIds.length > 0 ? (
                    <div className="space-y-2">
                      {localConfig.metricIds.map((series, index) => {
                        const seriesMetric = allMetrics.find(m => m.id === series.metricId);
                        return (
                          <div key={index} className="p-2 border rounded-lg space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-medium">Serie {index + 1}</span>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  const updated = localConfig.metricIds!.filter((_, i) => i !== index);
                                  handleUpdate('metricIds', updated.length > 0 ? updated : undefined);
                                }}
                                className="h-6 w-6 p-0 text-red-600"
                              >
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </div>
                            <Select
                              value={series.metricId}
                              onValueChange={(value) => {
                                const updated = [...(localConfig.metricIds || [])];
                                updated[index] = { ...updated[index], metricId: value };
                                handleUpdate('metricIds', updated);
                              }}
                            >
                              <SelectTrigger className="h-8">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {allCategories.map(category => {
                                  const categoryMetrics = allMetrics.filter(m => m.category === category);
                                  if (categoryMetrics.length === 0) return null;
                                  return (
                                    <div key={category}>
                                      <div className="px-2 py-1 text-xs font-semibold text-gray-500">
                                        {category}
                                      </div>
                                      {categoryMetrics.map(metric => (
                                        <SelectItem key={metric.id} value={metric.id}>
                                          {metric.name}
                                        </SelectItem>
                                      ))}
                                    </div>
                                  );
                                })}
                              </SelectContent>
                            </Select>
                            <Input
                              placeholder="Nombre personalizado (opcional)"
                              value={series.name || ''}
                              onChange={(e) => {
                                const updated = [...(localConfig.metricIds || [])];
                                updated[index] = { ...updated[index], name: e.target.value || undefined };
                                handleUpdate('metricIds', updated);
                              }}
                              className="h-8"
                            />
                            <div>
                              <Label className="text-xs">Tipo de Visualización</Label>
                              <Select
                                value={series.chartType || localConfig.chartType || 'line'}
                                onValueChange={(value: any) => {
                                  const updated = [...(localConfig.metricIds || [])];
                                  updated[index] = { ...updated[index], chartType: value as any };
                                  handleUpdate('metricIds', updated);
                                }}
                              >
                                <SelectTrigger className="h-8">
                                  <SelectValue placeholder="Tipo de visualización" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="line">Línea</SelectItem>
                                  <SelectItem value="bar">Barras</SelectItem>
                                  <SelectItem value="area">Área</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-xs text-gray-500">
                      Usa una sola métrica o agrega múltiples series para comparar métricas en el mismo gráfico
                    </p>
                  )}
                </div>
              )}

              {/* Dimensions */}
              {selectedMetric && selectedMetric.dimensions.length > 0 && (
                <div>
                  <Label>Dimensiones</Label>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {selectedMetric.dimensions.map(dim => {
                      const isSelected = localConfig.dimensions?.includes(dim);
                      return (
                        <Badge
                          key={dim}
                          variant={isSelected ? 'default' : 'outline'}
                          className="cursor-pointer"
                          onClick={() => {
                            const current = localConfig.dimensions || [];
                            const updated = isSelected
                              ? current.filter(d => d !== dim)
                              : [...current, dim];
                            handleUpdate('dimensions', updated);
                          }}
                        >
                          {dim}
                        </Badge>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Realtime */}
              <div className="flex items-center justify-between">
                <Label>Tiempo Real</Label>
                <input
                  type="checkbox"
                  checked={localConfig.realtime || false}
                  onChange={(e) => handleUpdate('realtime', e.target.checked)}
                  className="h-4 w-4"
                />
              </div>

              {localConfig.realtime && (
                <div>
                  <Label>Intervalo de Refresco (ms)</Label>
                  <Input
                    type="number"
                    value={localConfig.refreshInterval || 30000}
                    onChange={(e) => handleUpdate('refreshInterval', parseInt(e.target.value))}
                    min="5000"
                    step="5000"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Mínimo: 5000ms (5 segundos)
                  </p>
                </div>
              )}
            </TabsContent>

            {/* Style Tab */}
            <TabsContent value="style" className="space-y-4 mt-4">
              {/* Chart Height */}
              <div>
                <Label>Altura del Gráfico (px)</Label>
                <Input
                  type="number"
                  value={localConfig.chartConfig?.height || 300}
                  onChange={(e) =>
                    handleUpdate('chartConfig', {
                      ...localConfig.chartConfig,
                      height: parseInt(e.target.value)
                    })
                  }
                  min="200"
                  max="800"
                  step="50"
                />
              </div>

              {/* Show Grid */}
              <div className="flex items-center justify-between">
                <Label>Mostrar Grid</Label>
                <input
                  type="checkbox"
                  checked={localConfig.chartConfig?.showGrid !== false}
                  onChange={(e) =>
                    handleUpdate('chartConfig', {
                      ...localConfig.chartConfig,
                      showGrid: e.target.checked
                    })
                  }
                  className="h-4 w-4"
                />
              </div>

              {/* Show Legend */}
              <div className="flex items-center justify-between">
                <Label>Mostrar Leyenda</Label>
                <input
                  type="checkbox"
                  checked={localConfig.chartConfig?.showLegend !== false}
                  onChange={(e) =>
                    handleUpdate('chartConfig', {
                      ...localConfig.chartConfig,
                      showLegend: e.target.checked
                    })
                  }
                  className="h-4 w-4"
                />
              </div>

              {/* Colors */}
              <div>
                <Label>Color Primario</Label>
                <div className="flex gap-2 mt-2">
                  {['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'].map(color => (
                    <div
                      key={color}
                      className="h-8 w-8 rounded cursor-pointer border-2"
                      style={{
                        backgroundColor: color,
                        borderColor: localConfig.chartConfig?.colors?.[0] === color ? '#000' : '#e5e7eb'
                      }}
                      onClick={() =>
                        handleUpdate('chartConfig', {
                          ...localConfig.chartConfig,
                          colors: [color]
                        })
                      }
                    />
                  ))}
                </div>
              </div>

              {/* Axis Labels */}
              {(localConfig.chartType === 'line' || localConfig.chartType === 'bar' || localConfig.chartType === 'area') && (
                <>
                  <div>
                    <Label>Etiqueta Eje X</Label>
                    <Input
                      value={localConfig.chartConfig?.xAxisLabel || ''}
                      onChange={(e) =>
                        handleUpdate('chartConfig', {
                          ...localConfig.chartConfig,
                          xAxisLabel: e.target.value
                        })
                      }
                      placeholder="Ej: Fecha"
                    />
                  </div>

                  <div>
                    <Label>Etiqueta Eje Y</Label>
                    <Input
                      value={localConfig.chartConfig?.yAxisLabel || ''}
                      onChange={(e) =>
                        handleUpdate('chartConfig', {
                          ...localConfig.chartConfig,
                          yAxisLabel: e.target.value
                        })
                      }
                      placeholder="Ej: Cantidad"
                    />
                  </div>
                </>
              )}
            </TabsContent>
          </Tabs>

          {/* Widget Info */}
          <div className="mt-6 p-3 bg-gray-50 rounded-lg text-xs">
            <div className="font-semibold mb-1">Widget ID</div>
            <div className="text-gray-500 font-mono">{widget.id}</div>
            {localConfig.gridPosition && (
              <>
                <div className="font-semibold mt-2 mb-1">Posición</div>
                <div className="text-gray-500">
                  x: {localConfig.gridPosition.x}, y: {localConfig.gridPosition.y}
                  <br />
                  w: {localConfig.gridPosition.w}, h: {localConfig.gridPosition.h}
                </div>
              </>
            )}
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}
