import { useState, Suspense, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { LiveWidget } from '@/components/live-dashboard';
import { DashboardBuilder } from '@/components/dashboard-builder';
import { ShareDashboardDialog } from '@/components/sharing';
import { WidgetConfig, DashboardConfig } from '@/semantic-layer/types';
import { getAllMetrics, getMetricCategories } from '@/semantic-layer/registry';
import { Skeleton } from '@/components/ui/skeleton';
import {
  LayoutDashboard,
  Plus,
  Save,
  Eye,
  Edit,
  Trash2,
  Copy,
  Share2,
  Star,
  Calendar,
  TrendingUp,
  Package,
  Users,
  ArrowLeft
} from 'lucide-react';
import { toast } from 'sonner';

export default function DashboardStudio() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'my-dashboards' | 'templates' | 'preview' | 'builder' | 'shared'>('my-dashboards');
  const [selectedDashboard, setSelectedDashboard] = useState<DashboardConfig | null>(null);
  const [editingDashboard, setEditingDashboard] = useState<DashboardConfig | null>(null);
  const [sharingDashboard, setSharingDashboard] = useState<{ id: string; name: string } | null>(null);

  // Fetch user's dashboards
  const { data: userDashboards, isLoading: loadingDashboards, refetch: refetchDashboards } = useQuery({
    queryKey: ['user-dashboards', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .schema('m8_schema' as any)
        .from('user_dashboards' as any)
        .select('*')
        .eq('user_id', user?.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data;
    },
    enabled: !!user?.id
  });

  // Fetch dashboard templates
  const { data: templates, isLoading: loadingTemplates, error: templatesError } = useQuery({
    queryKey: ['dashboard-templates'],
    queryFn: async () => {
      console.log('[DashboardStudio] Fetching templates...');
      const { data, error } = await supabase
        .schema('m8_schema' as any)
        .from('dashboard_templates' as any)
        .select('*')
        .eq('is_active', true)
        .order('category');

      if (error) {
        console.error('[DashboardStudio] Error fetching templates:', error);
        throw error;
      }

      console.log('[DashboardStudio] Templates loaded:', data?.length || 0);
      console.log('[DashboardStudio] Templates data:', data);
      return data;
    }
  });

  // Create dashboard from template
  const createFromTemplate = async (template: any) => {
    if (!user) return;

    try {
      const dashboardConfig = {
        ...template.template_config,
        name: `${template.template_config.name} (Copy)`,
        id: crypto.randomUUID()
      };

      const { error } = await supabase
        .schema('m8_schema' as any)
        .from('user_dashboards' as any)
        .insert({
          user_id: user.id,
          dashboard_name: dashboardConfig.name,
          dashboard_description: template.template_description,
          dashboard_config: dashboardConfig,
          is_public: false
        });

      if (error) throw error;

      toast.success('Dashboard creado exitosamente');
      refetchDashboards();
      setActiveTab('my-dashboards');
    } catch (error) {
      console.error('Error creating dashboard:', error);
      toast.error('Error al crear dashboard');
    }
  };

  // Delete dashboard
  const deleteDashboard = async (dashboardId: string) => {
    try {
      const { error } = await supabase
        .schema('m8_schema' as any)
        .from('user_dashboards' as any)
        .delete()
        .eq('id', dashboardId);

      if (error) throw error;

      toast.success('Dashboard eliminado');
      refetchDashboards();
    } catch (error) {
      console.error('Error deleting dashboard:', error);
      toast.error('Error al eliminar dashboard');
    }
  };

  // Preview dashboard
  const previewDashboard = (config: any) => {
    setSelectedDashboard(config);
    setActiveTab('preview');
  };

  // Open builder for new dashboard
  const openBuilder = () => {
    setEditingDashboard({
      id: crypto.randomUUID(),
      name: 'Nuevo Dashboard',
      widgets: [],
      layout: 'grid'
    });
    setActiveTab('builder');
  };

  // Open builder for editing existing dashboard
  const editDashboard = (dashboard: any) => {
    setEditingDashboard(dashboard.dashboard_config);
    setActiveTab('builder');
  };

  // Save dashboard from builder
  const saveDashboardFromBuilder = async (dashboard: DashboardConfig) => {
    if (!user) return;

    try {
      // Check if it's an update or new dashboard
      const existingDashboard = userDashboards?.find(
        (d: any) => d.dashboard_config.id === dashboard.id
      );

      if (existingDashboard) {
        // Update existing
        const { error } = await supabase
          .schema('m8_schema' as any)
          .from('user_dashboards' as any)
          .update({
            dashboard_config: dashboard,
            dashboard_name: dashboard.name,
            updated_at: new Date()
          })
          .eq('id', existingDashboard.id);

        if (error) throw error;
      } else {
        // Insert new
        const { error } = await supabase
          .schema('m8_schema' as any)
          .from('user_dashboards' as any)
          .insert({
            user_id: user.id,
            dashboard_name: dashboard.name,
            dashboard_config: dashboard,
            is_public: false
          });

        if (error) throw error;
      }

      toast.success('Dashboard guardado exitosamente');
      refetchDashboards();
      setActiveTab('my-dashboards');
    } catch (error: any) {
      console.error('Error saving dashboard:', error);
      toast.error('Error al guardar: ' + error.message);
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <LayoutDashboard className="h-8 w-8" />
            Dashboard Studio
          </h1>
          <p className="text-gray-500 mt-1">
            Crea y gestiona dashboards personalizados con métricas en tiempo real
          </p>
        </div>

        <Button className="gap-2" onClick={openBuilder}>
          <Plus className="h-4 w-4" />
          Nuevo Dashboard
        </Button>
      </div>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={(v: any) => setActiveTab(v)}>
        <TabsList>
          <TabsTrigger value="my-dashboards">Mis Dashboards</TabsTrigger>
          <TabsTrigger value="shared">
            <Users className="h-4 w-4 mr-1" />
            Compartidos
          </TabsTrigger>
          <TabsTrigger value="templates">Templates</TabsTrigger>
          <TabsTrigger value="builder" disabled={!editingDashboard}>
            Builder
          </TabsTrigger>
          <TabsTrigger value="preview" disabled={!selectedDashboard}>
            Vista Previa
          </TabsTrigger>
        </TabsList>

        {/* My Dashboards Tab */}
        <TabsContent value="my-dashboards" className="space-y-4">
          {loadingDashboards ? (
            <div className="text-center py-12">Cargando dashboards...</div>
          ) : userDashboards && userDashboards.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {userDashboards.map((dashboard: any) => (
                <DashboardCard
                  key={dashboard.id}
                  dashboard={dashboard}
                  onPreview={() => previewDashboard(dashboard.dashboard_config)}
                  onEdit={() => editDashboard(dashboard)}
                  onShare={() => setSharingDashboard({ id: dashboard.id, name: dashboard.dashboard_name })}
                  onDelete={() => deleteDashboard(dashboard.id)}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={LayoutDashboard}
              title="No tienes dashboards"
              description="Crea tu primer dashboard usando un template o desde cero"
              action={
                <Button onClick={() => setActiveTab('templates')} className="gap-2">
                  <Plus className="h-4 w-4" />
                  Explorar Templates
                </Button>
              }
            />
          )}
        </TabsContent>

        {/* Templates Tab */}
        <TabsContent value="templates" className="space-y-4">
          {loadingTemplates ? (
            <div className="text-center py-12">Cargando templates...</div>
          ) : templatesError ? (
            <div className="text-center py-12">
              <div className="text-red-600 mb-4">
                ❌ Error al cargar templates
              </div>
              <div className="text-sm text-gray-600 mb-4">
                {templatesError.message || 'Error desconocido'}
              </div>
              <div className="text-xs text-gray-500">
                Verifica que la migración de base de datos se aplicó correctamente.
                <br />
                Revisa la consola del navegador para más detalles.
              </div>
            </div>
          ) : !templates || templates.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-gray-600 mb-4">
                📋 No hay templates disponibles
              </div>
              <div className="text-sm text-gray-500">
                Ejecuta el script <code className="bg-gray-100 px-2 py-1 rounded">INSERT_TEMPLATES.sql</code> en Supabase
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-600">
                  {templates.length} templates disponibles
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {templates.map((template: any) => (
                  <TemplateCard
                    key={template.id}
                    template={template}
                    onUse={() => createFromTemplate(template)}
                    onPreview={() => previewDashboard(template.template_config)}
                  />
                ))}
              </div>
            </>
          )}
        </TabsContent>

        {/* Builder Tab */}
        <TabsContent value="builder" className="space-y-6">
          {editingDashboard && (
            <>
              <DashboardBuilder
                initialDashboard={editingDashboard}
                onSave={saveDashboardFromBuilder}
                onPreview={(dashboard) => {
                  setSelectedDashboard(dashboard);
                  setActiveTab('preview');
                }}
              />
              
              
            </>
          )}
        </TabsContent>

        {/* Preview Tab */}
        <TabsContent value="preview" className="space-y-4">
          {selectedDashboard && (
            <DashboardPreview 
              dashboard={selectedDashboard}
              onEdit={() => {
                // If we're previewing from builder, editingDashboard should already be set
                if (editingDashboard && editingDashboard.id === selectedDashboard.id) {
                  // Just switch back to builder tab
                  setActiveTab('builder');
                } else {
                  // Find the dashboard in userDashboards to get full data
                  const dashboardData = userDashboards?.find(
                    (d: any) => d.dashboard_config.id === selectedDashboard.id
                  );
                  if (dashboardData) {
                    editDashboard(dashboardData);
                  } else {
                    // If it's a new dashboard being previewed, set it as editing
                    setEditingDashboard(selectedDashboard);
                    setActiveTab('builder');
                  }
                }
              }}
            />
          )}
        </TabsContent>
      </Tabs>

      {/* Share Dialog */}
      {sharingDashboard && (
        <ShareDashboardDialog
          open={!!sharingDashboard}
          onOpenChange={(open) => !open && setSharingDashboard(null)}
          dashboardId={sharingDashboard.id}
          dashboardName={sharingDashboard.name}
        />
      )}
    </div>
  );
}

// Dashboard Card Component
function DashboardCard({ dashboard, onPreview, onDelete, onEdit, onShare }: any) {
  const config = dashboard.dashboard_config;
  const widgetCount = config.widgets?.length || 0;

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="flex items-center gap-2">
              {config.name || dashboard.dashboard_name}
              {dashboard.is_favorite && <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />}
            </CardTitle>
            <CardDescription className="mt-1">
              {dashboard.dashboard_description || 'Sin descripción'}
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-4 text-sm text-gray-600">
          <span className="flex items-center gap-1">
            <LayoutDashboard className="h-4 w-4" />
            {widgetCount} widgets
          </span>
          <span className="flex items-center gap-1">
            <Calendar className="h-4 w-4" />
            {new Date(dashboard.created_at).toLocaleDateString('es-MX')}
          </span>
        </div>

        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="flex-1" onClick={onPreview}>
            <Eye className="h-4 w-4 mr-1" />
            Ver
          </Button>
          <Button variant="outline" size="sm" onClick={onEdit}>
            <Edit className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="sm" onClick={onShare}>
            <Share2 className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="sm" onClick={onDelete}>
            <Trash2 className="h-4 w-4 text-red-600" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

// Template Card Component
function TemplateCard({ template, onUse, onPreview }: any) {
  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Demand Planning':
        return <TrendingUp className="h-5 w-5" />;
      case 'Inventory Management':
        return <Package className="h-5 w-5" />;
      default:
        return <LayoutDashboard className="h-5 w-5" />;
    }
  };

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <div className="flex items-center gap-2 text-blue-600 mb-2">
          {getCategoryIcon(template.category)}
          <span className="text-xs font-semibold uppercase">{template.category}</span>
        </div>
        <CardTitle>{template.template_name}</CardTitle>
        <CardDescription>{template.template_description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
        <Button className="w-full gap-2" onClick={onUse}>
          <Copy className="h-4 w-4" />
          Usar Template
        </Button>
        <Button variant="outline" className="w-full gap-2" onClick={onPreview}>
          <Eye className="h-4 w-4" />
          Vista Previa
        </Button>
      </CardContent>
    </Card>
  );
}

// Dashboard Preview Component with optimized rendering
function DashboardPreview({ dashboard, onEdit }: { dashboard: DashboardConfig; onEdit?: () => void }) {
  // Memoize widgets to prevent unnecessary re-renders
  const widgets = useMemo(() => dashboard.widgets || [], [dashboard.widgets]);
  const globalFilters = useMemo(() => dashboard.globalFilters, [dashboard.globalFilters]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">{dashboard.name}</h2>
          <p className="text-gray-500">{dashboard.description}</p>
        </div>
        <div className="flex gap-2">
          {onEdit && (
            <Button variant="outline" className="gap-2" onClick={onEdit}>
              <ArrowLeft className="h-4 w-4" />
              Volver a Editar
            </Button>
          )}
          <Button variant="outline" className="gap-2">
            <Save className="h-4 w-4" />
            Guardar Cambios
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-4">
        {widgets.map((widget: WidgetConfig) => (
          <WidgetWrapper
            key={widget.id}
            widget={widget}
            globalFilters={globalFilters}
          />
        ))}
      </div>
    </div>
  );
}

// Wrapper component for lazy loading widgets
function WidgetWrapper({ widget, globalFilters }: { widget: WidgetConfig; globalFilters?: Record<string, any> }) {
  const colSpan = widget.gridPosition?.w || 6;
  
  return (
    <div
      className={`col-span-${colSpan}`}
      style={{
        gridColumn: `span ${colSpan}`
      }}
    >
      <Suspense
        fallback={
          <Card className="h-full">
            <CardHeader>
              <Skeleton className="h-6 w-32" />
              <Skeleton className="h-4 w-48 mt-2" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-64 w-full" />
            </CardContent>
          </Card>
        }
      >
        <LiveWidget
          widget={widget}
          realtime={widget.realtime}
          globalFilters={globalFilters}
        />
      </Suspense>
    </div>
  );
}

// Metrics Overview Component
function MetricsOverview() {
  const metrics = getAllMetrics();
  const categories = getMetricCategories();

  return (
    <div className="space-y-4">
      {categories.map(category => {
        const categoryMetrics = metrics.filter(m => m.category === category);

        return (
          <div key={category}>
            <h3 className="font-semibold text-sm text-gray-700 mb-2">{category}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
              {categoryMetrics.map(metric => (
                <div
                  key={metric.id}
                  className="p-3 border rounded-lg hover:bg-gray-50 cursor-pointer"
                >
                  <div className="font-medium text-sm">{metric.name}</div>
                  <div className="text-xs text-gray-500 mt-1">{metric.description}</div>
                  <div className="flex gap-1 mt-2">
                    {metric.dimensions.slice(0, 3).map(dim => (
                      <span
                        key={dim}
                        className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded"
                      >
                        {dim}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// Shared Dashboards View Component
function SharedDashboardsView() {
  const { user } = useAuth();

  const { data: sharedDashboards, isLoading } = useQuery({
    queryKey: ['shared-dashboards', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .schema('m8_schema' as any)
        .from('dashboard_shares' as any)
        .select(`
          *,
          dashboard:user_dashboards!dashboard_id(
            id,
            dashboard_name,
            dashboard_description,
            dashboard_config,
            created_at,
            user_id
          ),
          shared_by:ab_user!shared_by_user_id(
            first_name,
            last_name,
            email
          )
        `)
        .eq('shared_with_user_id', user?.id)
        .order('shared_at', { ascending: false });

      if (error) {
        console.error('Error loading shared dashboards:', error);
        return [];
      }

      return data || [];
    },
    enabled: !!user?.id
  });

  if (isLoading) {
    return <div className="text-center py-12">Cargando...</div>;
  }

  if (!sharedDashboards || sharedDashboards.length === 0) {
    return (
      <EmptyState
        icon={Users}
        title="No hay dashboards compartidos contigo"
        description="Cuando alguien comparta un dashboard contigo, aparecerá aquí"
        action={null}
      />
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-600">
        {sharedDashboards.length} dashboards compartidos contigo
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {sharedDashboards.map((share: any) => {
          const dashboard = share.dashboard;
          const sharedBy = share.shared_by;

          return (
            <Card key={share.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-base">
                      {dashboard.dashboard_name}
                    </CardTitle>
                    <CardDescription className="mt-1">
                      {dashboard.dashboard_description || 'Sin descripción'}
                    </CardDescription>
                    <div className="mt-2 text-xs text-gray-500">
                      Compartido por {sharedBy?.first_name} {sharedBy?.last_name}
                    </div>
                  </div>
                  <Badge variant={share.permission_level === 'edit' ? 'default' : 'secondary'}>
                    {share.permission_level === 'edit' ? (
                      <>
                        <Edit className="h-3 w-3 mr-1" />
                        Editar
                      </>
                    ) : (
                      <>
                        <Eye className="h-3 w-3 mr-1" />
                        Ver
                      </>
                    )}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="flex-1">
                    <Eye className="h-4 w-4 mr-1" />
                    Ver
                  </Button>
                  {share.permission_level === 'edit' && (
                    <Button variant="outline" size="sm">
                      <Edit className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

// Empty State Component
function EmptyState({ icon: Icon, title, description, action }: any) {
  return (
    <div className="text-center py-12">
      <Icon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
      <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-500 mb-6">{description}</p>
      {action}
    </div>
  );
}
