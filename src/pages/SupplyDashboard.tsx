import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Package, 
  TrendingUp,
  TrendingDown,
  AlertCircle,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  ArrowDownRight,
  Brain,
  RefreshCw,
  Filter
} from 'lucide-react';
import { parseAIInsightsCSV, type AIInsight } from '@/data/aiInsightsData';

const SupplyDashboard: React.FC = () => {
  const [loading] = useState(false);
  const [filterType, setFilterType] = useState<string>('all');
  const [filterPriority, setFilterPriority] = useState<string>('all');

  // Mock data - replace with actual data fetching
  const supplyMetrics = {
    totalOrders: 1247,
    pendingOrders: 89,
    completedOrders: 1158,
    averageLeadTime: 5.2,
    onTimeDelivery: 94.5,
    stockouts: 12,
    overstock: 8
  };

  const recentAlerts = [
    { id: 1, type: 'warning', message: 'Stock bajo en producto ABC123', location: 'CDMX', priority: 'Alta' },
    { id: 2, type: 'info', message: 'Orden de compra pendiente de aprobación', location: 'GDL', priority: 'Media' },
    { id: 3, type: 'success', message: 'Suministro completado exitosamente', location: 'MTY', priority: 'Baja' },
  ];

  // AI Insights data from CSV
  const aiInsights: AIInsight[] = useMemo(() => {
    return parseAIInsightsCSV();
  }, []);

  const filteredInsights = useMemo(() => {
    return aiInsights.filter(insight => {
      const typeMatch = filterType === 'all' || 
        (filterType === 'alerta' && insight.tipo.includes('Alerta')) ||
        (filterType === 'oportunidad' && insight.tipo.includes('Oportunidad'));
      const priorityMatch = filterPriority === 'all' || insight.prioridad === filterPriority;
      return typeMatch && priorityMatch;
    });
  }, [aiInsights, filterType, filterPriority]);

  const groupedByDate = useMemo(() => {
    const grouped: { [key: string]: AIInsight[] } = {};
    filteredInsights.forEach(insight => {
      const date = insight.fechaAccion;
      if (!grouped[date]) {
        grouped[date] = [];
      }
      grouped[date].push(insight);
    });
    return grouped;
  }, [filteredInsights]);

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard de Suministro</h1>
          <p className="text-gray-600 mt-1">Vista general del estado de suministro y órdenes</p>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Órdenes</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{supplyMetrics.totalOrders.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground mt-1">
              <span className="text-green-600">+12%</span> vs mes anterior
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Órdenes Pendientes</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{supplyMetrics.pendingOrders}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Requieren atención
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Entrega a Tiempo</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{supplyMetrics.onTimeDelivery}%</div>
            <p className="text-xs text-muted-foreground mt-1">
              <span className="text-green-600">+2.3%</span> vs mes anterior
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tiempo Promedio</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{supplyMetrics.averageLeadTime} días</div>
            <p className="text-xs text-muted-foreground mt-1">
              <span className="text-red-600">-0.5 días</span> vs mes anterior
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Status Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Estado de Órdenes</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="h-5 w-5 text-green-600" />
                <span className="font-medium">Completadas</span>
              </div>
              <div className="text-right">
                <div className="text-xl font-bold text-green-600">{supplyMetrics.completedOrders}</div>
                <div className="text-xs text-gray-500">
                  {((supplyMetrics.completedOrders / supplyMetrics.totalOrders) * 100).toFixed(1)}%
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
              <div className="flex items-center gap-3">
                <Clock className="h-5 w-5 text-orange-600" />
                <span className="font-medium">Pendientes</span>
              </div>
              <div className="text-right">
                <div className="text-xl font-bold text-orange-600">{supplyMetrics.pendingOrders}</div>
                <div className="text-xs text-gray-500">
                  {((supplyMetrics.pendingOrders / supplyMetrics.totalOrders) * 100).toFixed(1)}%
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Alertas Recientes</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {recentAlerts.map((alert) => (
              <div 
                key={alert.id} 
                className="flex items-start justify-between p-3 border rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-start gap-3 flex-1">
                  {alert.type === 'warning' && <AlertCircle className="h-5 w-5 text-orange-600 mt-0.5" />}
                  {alert.type === 'info' && <Clock className="h-5 w-5 text-blue-600 mt-0.5" />}
                  {alert.type === 'success' && <CheckCircle2 className="h-5 w-5 text-green-600 mt-0.5" />}
                  <div className="flex-1">
                    <p className="text-sm font-medium">{alert.message}</p>
                    <p className="text-xs text-gray-500 mt-1">{alert.location}</p>
                  </div>
                </div>
                <Badge 
                  variant={
                    alert.priority === 'Alta' ? 'destructive' : 
                    alert.priority === 'Media' ? 'default' : 
                    'secondary'
                  }
                  className="ml-2"
                >
                  {alert.priority}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Additional Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Problemas de Inventario</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TrendingDown className="h-4 w-4 text-red-600" />
                <span className="text-sm">Stockouts</span>
              </div>
              <div className="text-lg font-bold text-red-600">{supplyMetrics.stockouts}</div>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-orange-600" />
                <span className="text-sm">Sobrestock</span>
              </div>
              <div className="text-lg font-bold text-orange-600">{supplyMetrics.overstock}</div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Acciones Rápidas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button variant="outline" className="w-full justify-start" asChild>
              <a href="/po-administration">
                <Package className="h-4 w-4 mr-2" />
                Administrar Órdenes de Compra
              </a>
            </Button>
            <Button variant="outline" className="w-full justify-start" asChild>
              <a href="/replenishment-dashboard">
                <TrendingUp className="h-4 w-4 mr-2" />
                Ver Plan de Reabastecimiento
              </a>
            </Button>
            <Button variant="outline" className="w-full justify-start" asChild>
              <a href="/active-alerts">
                <AlertCircle className="h-4 w-4 mr-2" />
                Ver Todas las Alertas
              </a>
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* REPORTE DEL ANALISTA VIRTUAL */}
      <Card className="mt-6">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Brain className="h-5 w-5 text-purple-600" />
              <CardTitle>REPORTE DEL ANALISTA VIRTUAL (Plan de Acción Diario)</CardTitle>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="px-3 py-1.5 text-sm border rounded-md bg-white"
              >
                <option value="all">Todos los tipos</option>
                <option value="alerta">Alertas</option>
                <option value="oportunidad">Oportunidades</option>
              </select>
              <select
                value={filterPriority}
                onChange={(e) => setFilterPriority(e.target.value)}
                className="px-3 py-1.5 text-sm border rounded-md bg-white"
              >
                <option value="all">Todas las prioridades</option>
                <option value="ALTA">Alta</option>
                <option value="MEDIA">Media</option>
              </select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {Object.keys(groupedByDate).length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No hay insights disponibles con los filtros seleccionados
            </div>
          ) : (
            <div className="space-y-6">
              {Object.entries(groupedByDate)
                .sort(([dateA], [dateB]) => dateB.localeCompare(dateA))
                .map(([date, insights]) => (
                  <div key={date} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-4 pb-2 border-b">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {new Date(date).toLocaleDateString('es-ES', { 
                          weekday: 'long', 
                          year: 'numeric', 
                          month: 'long', 
                          day: 'numeric' 
                        })}
                      </h3>
                      <Badge variant="outline" className="text-xs">
                        {insights.length} {insights.length === 1 ? 'insight' : 'insights'}
                      </Badge>
                    </div>
                    <div className="space-y-3">
                      {insights.map((insight, idx) => (
                        <div
                          key={`${date}-${idx}`}
                          className={`p-4 rounded-lg border-l-4 ${
                            insight.tipo.includes('Alerta')
                              ? 'bg-orange-50 border-orange-500'
                              : 'bg-blue-50 border-blue-500'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <span className="text-lg">{insight.tipo.includes('Alerta') ? '⚠️' : '🔄'}</span>
                                <Badge
                                  variant={insight.prioridad === 'ALTA' ? 'destructive' : 'default'}
                                  className="text-xs"
                                >
                                  {insight.prioridad}
                                </Badge>
                                <span className="text-sm font-medium text-gray-700">{insight.tipo}</span>
                              </div>
                              <p className="text-sm text-gray-800 mb-2 font-medium">{insight.mensaje}</p>
                              <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs text-gray-600">
                                <div>
                                  <span className="font-medium">SKU:</span> {insight.sku}
                                </div>
                                <div>
                                  <span className="font-medium">Impacto:</span> {insight.impacto}
                                </div>
                                <div>
                                  <span className="font-medium">Acción:</span> {insight.accionSugerida}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default SupplyDashboard;

