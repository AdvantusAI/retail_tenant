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
import { PlayCircle, Save, Loader2, Plus, X, CheckCircle, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

interface DimensionEditorProps {
  dimensionId?: string;
  onSave?: () => void;
  onCancel?: () => void;
}

export function DimensionEditor({ dimensionId, onSave, onCancel }: DimensionEditorProps) {
  const [loading, setLoading] = useState(false);
  const [dimensionData, setDimensionData] = useState({
    dimension_name: '',
    dimension_description: '',
    table_name: '',
    id_column: '',
    display_column: '',
    type: 'standard',
    attributes: [] as Array<{ id: string; name: string; type: string }>,
    use_custom_query: false,
    custom_query: '',
    granularities: [] as Array<{ id: string; name: string }>
  });

  const [testResults, setTestResults] = useState<any>(null);
  const [testing, setTesting] = useState(false);
  const [saving, setSaving] = useState(false);

  // Load dimension if editing
  useEffect(() => {
    if (dimensionId) {
      loadDimensionData();
    }
  }, [dimensionId]);

  const loadDimensionData = async () => {
    if (!dimensionId) return;

    setLoading(true);
    try {
      const { data, error } = await supabase
        .schema('m8_schema' as any)
        .from('custom_dimensions' as any)
        .select('*')
        .eq('id', dimensionId)
        .single();

      if (error) throw error;

      if (data) {
        const def = data.dimension_definition;
        setDimensionData({
          dimension_name: data.dimension_name,
          dimension_description: data.dimension_description || '',
          table_name: def.table || '',
          id_column: def.id_column || '',
          display_column: def.display_column || '',
          type: def.type || 'standard',
          attributes: def.attributes || [],
          use_custom_query: def.use_custom_query || false,
          custom_query: def.custom_query || '',
          granularities: def.granularities || []
        });
      }
    } catch (error: any) {
      toast.error('Error al cargar dimensión: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  // Test the dimension query
  const testDimension = async () => {
    setTesting(true);
    setTestResults(null);

    try {
      let sql = '';

      if (dimensionData.use_custom_query && dimensionData.custom_query) {
        // Make sure custom query has LIMIT
        sql = dimensionData.custom_query.trim();
        if (!sql.toUpperCase().includes('LIMIT')) {
          sql += ' LIMIT 5';
        }
      } else {
        // Always use m8_schema prefix
        const tableName = dimensionData.table_name.includes('.')
          ? dimensionData.table_name
          : `m8_schema.${dimensionData.table_name}`;

        sql = `SELECT ${dimensionData.id_column}, ${dimensionData.display_column} FROM ${tableName} LIMIT 5`;
      }

      console.log('[DimensionEditor] Testing query:', sql);

      const { data, error } = await supabase
        .schema('m8_schema' as any)
        .rpc('execute_semantic_query' as any, {
          query_sql: sql
        });

      if (error) {
        setTestResults({
          success: false,
          error: error.message,
          data: null
        });
        toast.error('Error en la query');
      } else {
        const parsedData = (data || []).map((row: any) => row.result || row);
        setTestResults({
          success: true,
          error: null,
          data: parsedData,
          rowCount: parsedData.length
        });
        toast.success(`Query exitosa: ${parsedData.length} filas`);
      }
    } catch (error: any) {
      setTestResults({
        success: false,
        error: error.message,
        data: null
      });
      toast.error('Error al probar dimensión');
    } finally {
      setTesting(false);
    }
  };

  // Save dimension
  const saveDimension = async () => {
    if (!dimensionData.dimension_name || !dimensionData.table_name || !dimensionData.id_column) {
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

      const dimensionDefinition = {
        table: dimensionData.table_name,
        id_column: dimensionData.id_column,
        display_column: dimensionData.display_column,
        type: dimensionData.type,
        attributes: dimensionData.attributes,
        use_custom_query: dimensionData.use_custom_query,
        custom_query: dimensionData.custom_query,
        granularities: dimensionData.type === 'temporal' ? dimensionData.granularities : undefined
      };

      if (dimensionId) {
        // UPDATE
        const { error } = await supabase
          .schema('m8_schema' as any)
          .from('custom_dimensions' as any)
          .update({
            dimension_name: dimensionData.dimension_name,
            dimension_description: dimensionData.dimension_description,
            dimension_definition: dimensionDefinition,
            updated_at: new Date()
          })
          .eq('id', dimensionId);

        if (error) throw error;
        toast.success('Dimensión actualizada');
      } else {
        // INSERT
        const { error } = await supabase
          .schema('m8_schema' as any)
          .from('custom_dimensions' as any)
          .insert({
            user_id: user.id,
            dimension_name: dimensionData.dimension_name,
            dimension_description: dimensionData.dimension_description,
            dimension_definition: dimensionDefinition,
            is_public: false
          });

        if (error) throw error;
        toast.success('Dimensión guardada');
      }

      onSave?.();
    } catch (error: any) {
      toast.error('Error al guardar: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {dimensionId && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm">
          <span className="font-semibold text-blue-900">Editando dimensión existente</span>
        </div>
      )}

      <Tabs defaultValue="basic">
        <TabsList>
          <TabsTrigger value="basic">Básico</TabsTrigger>
          <TabsTrigger value="query">Configuración</TabsTrigger>
          <TabsTrigger value="test">Probar</TabsTrigger>
        </TabsList>

        {/* Basic Tab */}
        <TabsContent value="basic" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Información Básica</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Nombre de la Dimensión *</Label>
                <Input
                  placeholder="Ej: Región, Categoría, Vendedor"
                  value={dimensionData.dimension_name}
                  onChange={(e) => setDimensionData({ ...dimensionData, dimension_name: e.target.value })}
                />
              </div>

              <div>
                <Label>Descripción</Label>
                <Textarea
                  placeholder="Describe esta dimensión"
                  value={dimensionData.dimension_description}
                  onChange={(e) => setDimensionData({ ...dimensionData, dimension_description: e.target.value })}
                />
              </div>

              <div>
                <Label>Tipo</Label>
                <Select
                  value={dimensionData.type}
                  onValueChange={(v) => setDimensionData({ ...dimensionData, type: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="standard">Estándar</SelectItem>
                    <SelectItem value="temporal">Temporal (Fecha/Tiempo)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Granularities for Temporal Dimensions */}
              {dimensionData.type === 'temporal' && (
                <Card className="bg-blue-50 border-blue-200">
                  <CardHeader>
                    <CardTitle className="text-sm">Granularidades Temporales</CardTitle>
                    <CardDescription className="text-xs">
                      Niveles de agregación disponibles (Día, Semana, Mes, Año)
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {['day', 'week', 'month', 'quarter', 'year'].map(gran => {
                      const isSelected = dimensionData.granularities.some(g => g.id === gran);
                      const granNames: Record<string, string> = {
                        day: 'Día',
                        week: 'Semana',
                        month: 'Mes',
                        quarter: 'Trimestre',
                        year: 'Año'
                      };

                      return (
                        <div key={gran} className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setDimensionData({
                                  ...dimensionData,
                                  granularities: [...dimensionData.granularities, { id: gran, name: granNames[gran] }]
                                });
                              } else {
                                setDimensionData({
                                  ...dimensionData,
                                  granularities: dimensionData.granularities.filter(g => g.id !== gran)
                                });
                              }
                            }}
                            className="h-4 w-4"
                          />
                          <Label className="cursor-pointer" onClick={() => {
                            const checkbox = document.getElementById(`gran-${gran}`) as HTMLInputElement;
                            if (checkbox) checkbox.click();
                          }}>
                            {granNames[gran]}
                          </Label>
                        </div>
                      );
                    })}

                    {dimensionData.granularities.length === 0 && (
                      <p className="text-xs text-gray-500">
                        Selecciona al menos una granularidad
                      </p>
                    )}
                  </CardContent>
                </Card>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Query Tab */}
        <TabsContent value="query" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Configuración de Tabla</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={dimensionData.use_custom_query}
                  onChange={(e) => setDimensionData({ ...dimensionData, use_custom_query: e.target.checked })}
                  className="h-4 w-4"
                />
                <Label>Usar Query Personalizada (JOIN, etc.)</Label>
              </div>

              {!dimensionData.use_custom_query ? (
                <>
                  <div>
                    <Label>Tabla *</Label>
                    <Input
                      placeholder="Ej: products, customers"
                      value={dimensionData.table_name}
                      onChange={(e) => setDimensionData({ ...dimensionData, table_name: e.target.value })}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Columna ID *</Label>
                      <Input
                        placeholder="Ej: product_id"
                        value={dimensionData.id_column}
                        onChange={(e) => setDimensionData({ ...dimensionData, id_column: e.target.value })}
                      />
                    </div>

                    <div>
                      <Label>Columna Display *</Label>
                      <Input
                        placeholder="Ej: product_name"
                        value={dimensionData.display_column}
                        onChange={(e) => setDimensionData({ ...dimensionData, display_column: e.target.value })}
                      />
                    </div>
                  </div>
                </>
              ) : (
                <div>
                  <Label>Query SQL Personalizada</Label>
                  <Textarea
                    placeholder="SELECT id, name FROM ..."
                    value={dimensionData.custom_query}
                    onChange={(e) => setDimensionData({ ...dimensionData, custom_query: e.target.value })}
                    rows={6}
                    className="font-mono text-xs"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Debe retornar columnas con los nombres especificados en "Columna ID" y "Columna Display"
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
              <CardTitle>Probar Dimensión</CardTitle>
              <CardDescription>Verifica que la query retorna datos</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button
                onClick={testDimension}
                disabled={testing}
                className="w-full"
              >
                <PlayCircle className="h-4 w-4 mr-2" />
                {testing ? 'Probando...' : 'Probar Dimensión'}
              </Button>

              {testResults && (
                <div className={`border rounded p-4 ${testResults.success ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
                  <div className="flex items-center gap-2 mb-2">
                    {testResults.success ? (
                      <>
                        <CheckCircle className="h-5 w-5 text-green-600" />
                        <span className="font-semibold text-green-900">Query Exitosa</span>
                        <Badge variant="outline" className="ml-auto">
                          {testResults.rowCount} valores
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
                      <Label className="text-xs text-gray-600 mb-2">Valores encontrados:</Label>
                      <div className="overflow-x-auto">
                        <pre className="text-xs bg-white p-2 rounded border max-h-48 overflow-y-auto">
                          {JSON.stringify(testResults.data, null, 2)}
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
        <Button onClick={saveDimension} disabled={saving}>
          <Save className="h-4 w-4 mr-2" />
          {saving
            ? (dimensionId ? 'Actualizando...' : 'Guardando...')
            : (dimensionId ? 'Actualizar Dimensión' : 'Guardar Dimensión')
          }
        </Button>
      </div>
    </div>
  );
}
