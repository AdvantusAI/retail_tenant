import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { PlayCircle, Save, Eye, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

interface MetricEditorProps {
  metricId?: string;
  onSave?: () => void;
  onCancel?: () => void;
}

export function MetricEditor({ metricId, onSave, onCancel }: MetricEditorProps) {
  const [loading, setLoading] = useState(false);
  const [metricData, setMetricData] = useState({
    metric_name: '',
    metric_description: '',
    category: 'Custom',
    type: 'count',
    table_name: '',
    select_clause: '',
    where_clause: '',
    group_by: '',
    time_column: '',
    format_type: 'number',
    format_decimals: 2,
    dimensions: [] as string[],
    realtime_enabled: false,
    realtime_interval: 60000
  });

  // Load metric data if editing
  useEffect(() => {
    if (metricId) {
      loadMetricData();
    }
  }, [metricId]);

  const loadMetricData = async () => {
    if (!metricId) return;

    setLoading(true);
    try {
      const { data, error } = await supabase
        .schema('m8_schema' as any)
        .from('custom_metrics' as any)
        .select('*')
        .eq('id', metricId)
        .single();

      if (error) throw error;

      if (data) {
        const def = data.metric_definition;
        setMetricData({
          metric_name: data.metric_name,
          metric_description: data.metric_description || '',
          category: data.category || 'Custom',
          type: def.type || 'count',
          table_name: def.table_name || '',
          select_clause: def.select_clause || '',
          where_clause: def.where_clause || '',
          group_by: def.group_by || '',
          time_column: def.time_column || '',
          format_type: def.format_type || 'number',
          format_decimals: def.format_decimals || 2,
          dimensions: def.dimensions || [],
          realtime_enabled: def.realtime?.enabled || false,
          realtime_interval: def.realtime?.refreshInterval || 60000
        });
        console.log('[MetricEditor] Loaded metric data:', data);
      }
    } catch (error: any) {
      console.error('[MetricEditor] Error loading metric:', error);
      toast.error('Error al cargar métrica: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const [testResults, setTestResults] = useState<any>(null);
  const [testing, setTesting] = useState(false);
  const [saving, setSaving] = useState(false);

  // Test the query
  const testQuery = async () => {
    setTesting(true);
    setTestResults(null);

    try {
      const sql = buildSQL();
      console.log('[MetricEditor] Testing query:', sql);

      const { data, error } = await supabase
        .schema('m8_schema' as any)
        .rpc('execute_semantic_query' as any, {
          query_sql: sql
        });

      if (error) {
        console.error('[MetricEditor] Query error:', error);
        setTestResults({
          success: false,
          error: error.message,
          data: null
        });
        toast.error('Error en la query: ' + error.message);
      } else {
        console.log('[MetricEditor] Query results:', data);
        setTestResults({
          success: true,
          error: null,
          data: data,
          rowCount: data?.length || 0
        });
        toast.success(`Query exitosa: ${data?.length || 0} filas retornadas`);
      }
    } catch (error: any) {
      console.error('[MetricEditor] Test error:', error);
      setTestResults({
        success: false,
        error: error.message,
        data: null
      });
      toast.error('Error al probar query');
    } finally {
      setTesting(false);
    }
  };

  // Build SQL from form data
  const buildSQL = () => {
    let sql = `SELECT ${metricData.select_clause || '*'} FROM m8_schema.${metricData.table_name}`;

    if (metricData.where_clause) {
      sql += ` WHERE ${metricData.where_clause}`;
    }

    if (metricData.group_by) {
      sql += ` GROUP BY ${metricData.group_by}`;
    }

    sql += ` LIMIT 10`; // Limit for testing

    return sql;
  };

  // Save metric
  const saveMetric = async () => {
    if (!metricData.metric_name || !metricData.table_name || !metricData.select_clause) {
      toast.error('Completa los campos requeridos');
      return;
    }

    setSaving(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        toast.error('Usuario no autenticado');
        return;
      }

      const metricDefinition = {
        table_name: metricData.table_name,
        select_clause: metricData.select_clause,
        where_clause: metricData.where_clause,
        group_by: metricData.group_by,
        time_column: metricData.time_column,
        type: metricData.type,
        format_type: metricData.format_type,
        format_decimals: metricData.format_decimals,
        dimensions: metricData.dimensions,
        realtime: {
          enabled: metricData.realtime_enabled,
          subscribeTable: metricData.table_name,
          refreshInterval: metricData.realtime_interval
        }
      };

      if (metricId) {
        // UPDATE existing metric
        const { error } = await supabase
          .schema('m8_schema' as any)
          .from('custom_metrics' as any)
          .update({
            metric_name: metricData.metric_name,
            metric_description: metricData.metric_description,
            metric_definition: metricDefinition,
            category: metricData.category,
            updated_at: new Date()
          })
          .eq('id', metricId);

        if (error) throw error;
        toast.success('Métrica actualizada exitosamente');
      } else {
        // INSERT new metric
        const { error } = await supabase
          .schema('m8_schema' as any)
          .from('custom_metrics' as any)
          .insert({
            user_id: user.id,
            metric_name: metricData.metric_name,
            metric_description: metricData.metric_description,
            metric_definition: metricDefinition,
            category: metricData.category,
            is_public: false
          });

        if (error) throw error;
        toast.success('Métrica guardada exitosamente');
      }

      onSave?.();
    } catch (error: any) {
      console.error('[MetricEditor] Save error:', error);
      toast.error('Error al guardar: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600 mx-auto mb-2" />
          <p className="text-sm text-gray-500">Cargando métrica...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {metricId && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm">
          <span className="font-semibold text-blue-900">Editando métrica existente</span>
        </div>
      )}

      <Tabs defaultValue="basic">
        <TabsList>
          <TabsTrigger value="basic">Básico</TabsTrigger>
          <TabsTrigger value="query">Query SQL</TabsTrigger>
          <TabsTrigger value="advanced">Avanzado</TabsTrigger>
          <TabsTrigger value="test">Probar</TabsTrigger>
        </TabsList>

        {/* Basic Tab */}
        <TabsContent value="basic" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Información Básica</CardTitle>
              <CardDescription>Configura los datos básicos de la métrica</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="metric_name">Nombre de la Métrica *</Label>
                <Input
                  id="metric_name"
                  placeholder="Ej: Total de Ventas"
                  value={metricData.metric_name}
                  onChange={(e) => setMetricData({ ...metricData, metric_name: e.target.value })}
                />
              </div>

              <div>
                <Label htmlFor="metric_description">Descripción</Label>
                <Textarea
                  id="metric_description"
                  placeholder="Describe qué mide esta métrica"
                  value={metricData.metric_description}
                  onChange={(e) => setMetricData({ ...metricData, metric_description: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="category">Categoría</Label>
                  <Input
                    id="category"
                    placeholder="Ej: Ventas, Inventario"
                    value={metricData.category}
                    onChange={(e) => setMetricData({ ...metricData, category: e.target.value })}
                  />
                </div>

                <div>
                  <Label htmlFor="type">Tipo de Métrica</Label>
                  <Select
                    value={metricData.type}
                    onValueChange={(value) => setMetricData({ ...metricData, type: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="count">Count (Conteo)</SelectItem>
                      <SelectItem value="sum">Sum (Suma)</SelectItem>
                      <SelectItem value="average">Average (Promedio)</SelectItem>
                      <SelectItem value="ratio">Ratio (División)</SelectItem>
                      <SelectItem value="percentage">Percentage (Porcentaje)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Query Tab */}
        <TabsContent value="query" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Configuración de Query SQL</CardTitle>
              <CardDescription>Define cómo se obtienen los datos</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="table_name">Tabla *</Label>
                <Input
                  id="table_name"
                  placeholder="Ej: demand_history"
                  value={metricData.table_name}
                  onChange={(e) => setMetricData({ ...metricData, table_name: e.target.value })}
                />
                <p className="text-xs text-gray-500 mt-1">
                  Nota: Se agregará automáticamente el prefijo "m8_schema."
                </p>
              </div>

              <div>
                <Label htmlFor="select_clause">SELECT Clause *</Label>
                <Textarea
                  id="select_clause"
                  placeholder="Ej: product_id, SUM(demand_quantity) as value"
                  value={metricData.select_clause}
                  onChange={(e) => setMetricData({ ...metricData, select_clause: e.target.value })}
                  rows={3}
                />
                <p className="text-xs text-gray-500 mt-1">
                  La columna calculada debe llamarse "value"
                </p>
              </div>

              <div>
                <Label htmlFor="where_clause">WHERE Clause (opcional)</Label>
                <Textarea
                  id="where_clause"
                  placeholder="Ej: postdate >= '2024-01-01'"
                  value={metricData.where_clause}
                  onChange={(e) => setMetricData({ ...metricData, where_clause: e.target.value })}
                  rows={2}
                />
              </div>

              <div>
                <Label htmlFor="group_by">GROUP BY (opcional)</Label>
                <Input
                  id="group_by"
                  placeholder="Ej: product_id, customer_node_id"
                  value={metricData.group_by}
                  onChange={(e) => setMetricData({ ...metricData, group_by: e.target.value })}
                />
              </div>

              <div>
                <Label htmlFor="time_column">Columna de Tiempo (opcional)</Label>
                <Input
                  id="time_column"
                  placeholder="Ej: postdate, period_date"
                  value={metricData.time_column}
                  onChange={(e) => setMetricData({ ...metricData, time_column: e.target.value })}
                />
              </div>

              {/* SQL Preview */}
              <div className="border rounded p-4 bg-gray-50">
                <Label className="text-xs text-gray-600">Preview SQL:</Label>
                <pre className="text-xs mt-2 font-mono overflow-x-auto">
                  {buildSQL()}
                </pre>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Advanced Tab */}
        <TabsContent value="advanced" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Configuración Avanzada</CardTitle>
              <CardDescription>Formato y tiempo real</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="format_type">Tipo de Formato</Label>
                  <Select
                    value={metricData.format_type}
                    onValueChange={(value) => setMetricData({ ...metricData, format_type: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="number">Número</SelectItem>
                      <SelectItem value="currency">Moneda</SelectItem>
                      <SelectItem value="percentage">Porcentaje</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="format_decimals">Decimales</Label>
                  <Input
                    id="format_decimals"
                    type="number"
                    min="0"
                    max="10"
                    value={metricData.format_decimals}
                    onChange={(e) => setMetricData({ ...metricData, format_decimals: parseInt(e.target.value) })}
                  />
                </div>
              </div>

              <div>
                <Label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={metricData.realtime_enabled}
                    onChange={(e) => setMetricData({ ...metricData, realtime_enabled: e.target.checked })}
                  />
                  Habilitar Tiempo Real
                </Label>
              </div>

              {metricData.realtime_enabled && (
                <div>
                  <Label htmlFor="realtime_interval">Intervalo de Refresco (ms)</Label>
                  <Input
                    id="realtime_interval"
                    type="number"
                    min="5000"
                    step="1000"
                    value={metricData.realtime_interval}
                    onChange={(e) => setMetricData({ ...metricData, realtime_interval: parseInt(e.target.value) })}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Recomendado: 30000 (30 segundos) o más
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Test Tab */}
        <TabsContent value="test" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Probar Query</CardTitle>
              <CardDescription>Ejecuta la query para verificar que funciona</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button
                onClick={testQuery}
                disabled={testing || !metricData.table_name || !metricData.select_clause}
                className="w-full"
              >
                <PlayCircle className="h-4 w-4 mr-2" />
                {testing ? 'Probando...' : 'Probar Query'}
              </Button>

              {testResults && (
                <div className={`border rounded p-4 ${testResults.success ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
                  <div className="flex items-center gap-2 mb-2">
                    {testResults.success ? (
                      <>
                        <CheckCircle className="h-5 w-5 text-green-600" />
                        <span className="font-semibold text-green-900">Query Exitosa</span>
                        <Badge variant="outline" className="ml-auto">
                          {testResults.rowCount} filas
                        </Badge>
                      </>
                    ) : (
                      <>
                        <AlertCircle className="h-5 w-5 text-red-600" />
                        <span className="font-semibold text-red-900">Error</span>
                      </>
                    )}
                  </div>

                  {testResults.error && (
                    <div className="text-sm text-red-700 font-mono bg-red-100 p-2 rounded mt-2">
                      {testResults.error}
                    </div>
                  )}

                  {testResults.data && testResults.data.length > 0 && (
                    <div className="mt-4">
                      <Label className="text-xs text-gray-600 mb-2">Primeras filas:</Label>
                      <div className="overflow-x-auto">
                        <pre className="text-xs bg-white p-2 rounded border">
                          {JSON.stringify(testResults.data.slice(0, 3), null, 2)}
                        </pre>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Actions */}
      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button onClick={saveMetric} disabled={saving}>
          <Save className="h-4 w-4 mr-2" />
          {saving
            ? (metricId ? 'Actualizando...' : 'Guardando...')
            : (metricId ? 'Actualizar Métrica' : 'Guardar Métrica')
          }
        </Button>
      </div>
    </div>
  );
}
