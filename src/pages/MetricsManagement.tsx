import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useUserRole } from '@/hooks/useUserRole';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { MetricEditor } from '@/components/metrics/MetricEditor';
import { getAllMetrics, getMetricCategories } from '@/semantic-layer/registry';
import {
  Plus,
  Edit,
  Trash2,
  Database,
  TrendingUp,
  Package,
  Activity,
  CheckCircle,
  Shield,
  Lock
} from 'lucide-react';
import { toast } from 'sonner';

export default function MetricsManagement() {
  const { user } = useAuth();
  const { isAdministrator } = useUserRole();
  const [showEditor, setShowEditor] = useState(false);
  const [editingMetric, setEditingMetric] = useState<any>(null);

  // Fetch custom metrics
  const { data: customMetrics, isLoading, refetch } = useQuery({
    queryKey: ['custom-metrics', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .schema('m8_schema' as any)
        .from('custom_metrics' as any)
        .select('*')
        .eq('user_id', user?.id)
        .eq('is_system_metric', false)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data;
    },
    enabled: !!user?.id
  });

  // Fetch system metrics (admin only)
  const { data: systemMetrics, isLoading: loadingSystem, refetch: refetchSystem } = useQuery({
    queryKey: ['system-metrics'],
    queryFn: async () => {
      const { data, error } = await supabase
        .schema('m8_schema' as any)
        .from('custom_metrics' as any)
        .select('*')
        .eq('is_system_metric', true)
        .eq('is_public', true)
        .order('category');

      if (error) throw error;
      return data;
    },
    enabled: isAdministrator
  });

  // Get predefined metrics
  const predefinedMetrics = getAllMetrics();
  const categories = getMetricCategories();

  // Delete custom metric
  const deleteMetric = async (metricId: string) => {
    if (!confirm('¿Estás seguro de eliminar esta métrica?')) return;

    try {
      const { error } = await supabase
        .schema('m8_schema' as any)
        .from('custom_metrics' as any)
        .delete()
        .eq('id', metricId);

      if (error) throw error;

      toast.success('Métrica eliminada');
      refetch();
    } catch (error: any) {
      toast.error('Error al eliminar: ' + error.message);
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Demand Planning':
        return <TrendingUp className="h-5 w-5" />;
      case 'Inventory Management':
        return <Package className="h-5 w-5" />;
      case 'Supply Chain':
        return <Activity className="h-5 w-5" />;
      default:
        return <Database className="h-5 w-5" />;
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Database className="h-8 w-8" />
            Gestión de Métricas
          </h1>
          <p className="text-gray-500 mt-1">
            Administra métricas predefinidas y crea métricas personalizadas
          </p>
        </div>

        <Button onClick={() => {
          setEditingMetric(null);
          setShowEditor(true);
        }} className="gap-2">
          <Plus className="h-4 w-4" />
          Nueva Métrica
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Métricas Predefinidas</CardDescription>
            <CardTitle className="text-3xl">{predefinedMetrics.length}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-gray-500">
              {categories.length} categorías disponibles
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Métricas Personalizadas</CardDescription>
            <CardTitle className="text-3xl">{customMetrics?.length || 0}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-gray-500">
              Creadas por ti
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Total de Métricas</CardDescription>
            <CardTitle className="text-3xl">
              {predefinedMetrics.length + (customMetrics?.length || 0)}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-gray-500">
              Disponibles para usar
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="predefined">
        <TabsList>
          <TabsTrigger value="predefined">
            Métricas Predefinidas ({predefinedMetrics.length})
          </TabsTrigger>
          <TabsTrigger value="custom">
            Mis Métricas ({customMetrics?.length || 0})
          </TabsTrigger>
          {isAdministrator && (
            <TabsTrigger value="system">
              <Shield className="h-4 w-4 mr-1" />
              Sistema ({systemMetrics?.length || 0})
            </TabsTrigger>
          )}
        </TabsList>

        {/* Predefined Metrics */}
        <TabsContent value="predefined" className="space-y-4">
          {categories.map(category => {
            const categoryMetrics = predefinedMetrics.filter(m => m.category === category);

            return (
              <Card key={category}>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    {getCategoryIcon(category)}
                    <CardTitle className="text-lg">{category}</CardTitle>
                    <Badge variant="outline" className="ml-auto">
                      {categoryMetrics.length} métricas
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {categoryMetrics.map(metric => (
                      <div
                        key={metric.id}
                        className="border rounded-lg p-4 hover:bg-gray-50 transition-colors"
                      >
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1">
                            <h4 className="font-semibold text-sm">{metric.name}</h4>
                            <p className="text-xs text-gray-500 mt-1">{metric.description}</p>
                          </div>
                          {metric.realtime?.enabled && (
                            <Badge variant="outline" className="text-xs">
                              <Activity className="h-3 w-3 mr-1" />
                              Live
                            </Badge>
                          )}
                        </div>

                        <div className="flex flex-wrap gap-1 mt-3">
                          <Badge variant="secondary" className="text-xs">
                            {metric.type}
                          </Badge>
                          {metric.dimensions.slice(0, 3).map(dim => (
                            <Badge key={dim} variant="outline" className="text-xs">
                              {dim}
                            </Badge>
                          ))}
                        </div>

                        {/* Show query info */}
                        <details className="mt-3">
                          <summary className="text-xs text-blue-600 cursor-pointer hover:underline">
                            Ver detalles técnicos
                          </summary>
                          <div className="mt-2 text-xs bg-gray-50 p-2 rounded">
                            <div className="font-mono">
                              <span className="text-gray-600">ID:</span> {metric.id}
                            </div>
                            <div className="font-mono mt-1">
                              <span className="text-gray-600">Formato:</span> {metric.format(123.456)}
                            </div>
                            {metric.unit && (
                              <div className="font-mono mt-1">
                                <span className="text-gray-600">Unidad:</span> {metric.unit}
                              </div>
                            )}
                          </div>
                        </details>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </TabsContent>

        {/* Custom Metrics */}
        <TabsContent value="custom" className="space-y-4">
          {isLoading ? (
            <div className="text-center py-12">Cargando...</div>
          ) : !customMetrics || customMetrics.length === 0 ? (
            <Card>
              <CardContent className="py-12">
                <div className="text-center">
                  <Database className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    No tienes métricas personalizadas
                  </h3>
                  <p className="text-gray-500 mb-6">
                    Crea tu primera métrica personalizada para adaptarla a tus necesidades
                  </p>
                  <Button onClick={() => setShowEditor(true)} className="gap-2">
                    <Plus className="h-4 w-4" />
                    Crear Primera Métrica
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {customMetrics.map((metric: any) => (
                <Card key={metric.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-base">{metric.metric_name}</CardTitle>
                        <CardDescription className="mt-1">
                          {metric.metric_description || 'Sin descripción'}
                        </CardDescription>
                      </div>
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Badge>{metric.category}</Badge>
                    </div>

                    <div className="text-xs bg-gray-50 p-2 rounded">
                      <div className="font-mono">
                        <span className="text-gray-600">Tabla:</span>{' '}
                        {metric.metric_definition.table_name}
                      </div>
                      <div className="font-mono mt-1">
                        <span className="text-gray-600">Tipo:</span>{' '}
                        {metric.metric_definition.type}
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={() => {
                          setEditingMetric(metric);
                          setShowEditor(true);
                        }}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => deleteMetric(metric.id)}
                      >
                        <Trash2 className="h-4 w-4 text-red-600" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* System Metrics (Admin Only) */}
        {isAdministrator && (
          <TabsContent value="system" className="space-y-4">
            <Card className="bg-yellow-50 border-yellow-200">
              <CardContent className="pt-4">
                <div className="flex items-start gap-3">
                  <Shield className="h-5 w-5 text-yellow-700 mt-0.5" />
                  <div>
                    <h3 className="font-semibold text-yellow-900">Métricas del Sistema</h3>
                    <p className="text-sm text-yellow-700 mt-1">
                      Estas métricas son visibles para todos los usuarios. Solo administradores pueden editarlas.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {loadingSystem ? (
              <div className="text-center py-12">Cargando...</div>
            ) : !systemMetrics || systemMetrics.length === 0 ? (
              <Card>
                <CardContent className="py-12">
                  <div className="text-center">
                    <Database className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      No hay métricas del sistema
                    </h3>
                    <p className="text-gray-500 mb-6">
                      Ejecuta la migración para crear métricas del sistema
                    </p>
                    <code className="text-xs bg-gray-100 px-3 py-1 rounded">
                      20251216120000_add_system_metrics.sql
                    </code>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {systemMetrics.map((metric: any) => (
                  <Card key={metric.id} className="hover:shadow-lg transition-shadow border-blue-200">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="text-base flex items-center gap-2">
                            {metric.metric_name}
                            <Badge variant="outline" className="text-xs">
                              <Lock className="h-3 w-3 mr-1" />
                              Sistema
                            </Badge>
                          </CardTitle>
                          <CardDescription className="mt-1">
                            {metric.metric_description || 'Sin descripción'}
                          </CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <Badge>{metric.category}</Badge>
                      </div>

                      <div className="text-xs bg-blue-50 p-2 rounded border border-blue-200">
                        <div className="font-mono">
                          <span className="text-gray-600">Tabla:</span>{' '}
                          {metric.metric_definition.table_name}
                        </div>
                        <div className="font-mono mt-1">
                          <span className="text-gray-600">Tipo:</span>{' '}
                          {metric.metric_definition.type}
                        </div>
                        <div className="font-mono mt-1">
                          <span className="text-gray-600">Visible:</span> Todos los usuarios
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1"
                          onClick={() => {
                            setEditingMetric(metric);
                            setShowEditor(true);
                          }}
                        >
                          <Edit className="h-4 w-4 mr-1" />
                          Editar
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => deleteMetric(metric.id)}
                        >
                          <Trash2 className="h-4 w-4 text-red-600" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        )}
      </Tabs>

      {/* Editor Dialog */}
      <Dialog open={showEditor} onOpenChange={setShowEditor}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingMetric ? 'Editar Métrica' : 'Nueva Métrica Personalizada'}
            </DialogTitle>
          </DialogHeader>
          <MetricEditor
            metricId={editingMetric?.id}
            onSave={() => {
              setShowEditor(false);
              setEditingMetric(null);
              refetch();
            }}
            onCancel={() => {
              setShowEditor(false);
              setEditingMetric(null);
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
