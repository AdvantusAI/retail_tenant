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
import { DimensionEditor } from '@/components/dimensions';
import { getAllDimensions } from '@/semantic-layer/registry';
import {
  Plus,
  Edit,
  Trash2,
  Layers,
  Shield,
  CheckCircle
} from 'lucide-react';
import { toast } from 'sonner';

export default function DimensionsManagement() {
  const { user } = useAuth();
  const { isAdministrator } = useUserRole();
  const [showEditor, setShowEditor] = useState(false);
  const [editingDimension, setEditingDimension] = useState<any>(null);

  // Fetch custom dimensions
  const { data: customDimensions, isLoading, refetch } = useQuery({
    queryKey: ['custom-dimensions', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .schema('m8_schema' as any)
        .from('custom_dimensions' as any)
        .select('*')
        .eq('user_id', user?.id)
        .eq('is_system_dimension', false)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data;
    },
    enabled: !!user?.id
  });

  // Fetch system dimensions
  const { data: systemDimensions, isLoading: loadingSystem } = useQuery({
    queryKey: ['system-dimensions'],
    queryFn: async () => {
      const { data, error } = await supabase
        .schema('m8_schema' as any)
        .from('custom_dimensions' as any)
        .select('*')
        .eq('is_system_dimension', true)
        .order('dimension_name');

      if (error) throw error;
      return data;
    },
    enabled: isAdministrator
  });

  const predefinedDimensions = getAllDimensions();

  const deleteDimension = async (dimensionId: string) => {
    if (!confirm('¿Eliminar esta dimensión?')) return;

    try {
      const { error } = await supabase
        .schema('m8_schema' as any)
        .from('custom_dimensions' as any)
        .delete()
        .eq('id', dimensionId);

      if (error) throw error;

      toast.success('Dimensión eliminada');
      refetch();
    } catch (error: any) {
      toast.error('Error: ' + error.message);
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Layers className="h-8 w-8" />
            Gestión de Dimensiones
          </h1>
          <p className="text-gray-500 mt-1">
            Administra dimensiones para filtros y análisis
          </p>
        </div>

        <Button onClick={() => {
          setEditingDimension(null);
          setShowEditor(true);
        }} className="gap-2">
          <Plus className="h-4 w-4" />
          Nueva Dimensión
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Dimensiones Predefinidas</CardDescription>
            <CardTitle className="text-3xl">{predefinedDimensions.length}</CardTitle>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Dimensiones Personalizadas</CardDescription>
            <CardTitle className="text-3xl">{customDimensions?.length || 0}</CardTitle>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Total Disponibles</CardDescription>
            <CardTitle className="text-3xl">
              {predefinedDimensions.length + (customDimensions?.length || 0) + (systemDimensions?.length || 0)}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="predefined">
        <TabsList>
          <TabsTrigger value="predefined">
            Predefinidas ({predefinedDimensions.length})
          </TabsTrigger>
          <TabsTrigger value="custom">
            Personalizadas ({customDimensions?.length || 0})
          </TabsTrigger>
          {isAdministrator && (
            <TabsTrigger value="system">
              <Shield className="h-4 w-4 mr-1" />
              Sistema ({systemDimensions?.length || 0})
            </TabsTrigger>
          )}
        </TabsList>

        {/* Predefined */}
        <TabsContent value="predefined">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {predefinedDimensions.map(dim => (
              <Card key={dim.id}>
                <CardHeader>
                  <CardTitle className="text-base">{dim.name}</CardTitle>
                  <CardDescription>{dim.table}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-xs space-y-1">
                    <div><span className="font-semibold">ID:</span> {dim.primaryKey}</div>
                    <div><span className="font-semibold">Display:</span> {dim.displayField}</div>
                    {dim.attributes && (
                      <div className="mt-2">
                        <span className="font-semibold">Atributos:</span>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {dim.attributes.map(attr => (
                            <Badge key={attr.id} variant="outline" className="text-xs">
                              {attr.name}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Custom */}
        <TabsContent value="custom">
          {!customDimensions || customDimensions.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <Layers className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No tienes dimensiones personalizadas</h3>
                <p className="text-gray-500 mb-4">Crea tu primera dimensión</p>
                <Button onClick={() => setShowEditor(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Nueva Dimensión
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {customDimensions.map((dim: any) => (
                <Card key={dim.id}>
                  <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2">
                      {dim.dimension_name}
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    </CardTitle>
                    <CardDescription>
                      {dim.dimension_description || 'Sin descripción'}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="text-xs bg-gray-50 p-2 rounded">
                      <div><span className="font-semibold">Tabla:</span> {dim.dimension_definition.table}</div>
                      <div><span className="font-semibold">ID:</span> {dim.dimension_definition.id_column}</div>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={() => {
                          setEditingDimension(dim);
                          setShowEditor(true);
                        }}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => deleteDimension(dim.id)}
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

        {/* System (Admin Only) */}
        {isAdministrator && (
          <TabsContent value="system">
            <Card className="bg-yellow-50 border-yellow-200 mb-4">
              <CardContent className="pt-4">
                <div className="flex items-start gap-3">
                  <Shield className="h-5 w-5 text-yellow-700" />
                  <div>
                    <h3 className="font-semibold text-yellow-900">Dimensiones del Sistema</h3>
                    <p className="text-sm text-yellow-700 mt-1">
                      Visibles para todos. Solo admins pueden editar.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {loadingSystem ? (
              <div className="text-center py-12">Cargando...</div>
            ) : !systemDimensions || systemDimensions.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <h3 className="font-semibold mb-2">No hay dimensiones del sistema</h3>
                  <p className="text-sm text-gray-500">Ejecuta la migración 20251217120000</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {systemDimensions.map((dim: any) => (
                  <Card key={dim.id} className="border-blue-200">
                    <CardHeader>
                      <CardTitle className="text-base flex items-center gap-2">
                        {dim.dimension_name}
                        <Badge variant="outline" className="text-xs">
                          <Shield className="h-3 w-3 mr-1" />
                          Sistema
                        </Badge>
                      </CardTitle>
                      <CardDescription>{dim.dimension_description}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="text-xs bg-blue-50 p-2 rounded">
                        <div><span className="font-semibold">Tabla:</span> {dim.dimension_definition.table}</div>
                        <div><span className="font-semibold">ID:</span> {dim.dimension_definition.id_column}</div>
                      </div>

                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full"
                        onClick={() => {
                          setEditingDimension(dim);
                          setShowEditor(true);
                        }}
                      >
                        <Edit className="h-4 w-4 mr-1" />
                        Editar
                      </Button>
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
              {editingDimension ? 'Editar Dimensión' : 'Nueva Dimensión'}
            </DialogTitle>
          </DialogHeader>
          <DimensionEditor
            dimensionId={editingDimension?.id}
            onSave={() => {
              setShowEditor(false);
              setEditingDimension(null);
              refetch();
            }}
            onCancel={() => {
              setShowEditor(false);
              setEditingDimension(null);
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
