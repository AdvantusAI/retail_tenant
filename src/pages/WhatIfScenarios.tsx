import { useState, useCallback, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { 
  GitBranch, 
  Plus, 
  Edit, 
  Trash2, 
  Play,
  Download,
  Copy,
  TrendingUp,
  Package,
  Save,
  X
} from 'lucide-react';
import { FilterDropdown, LocationItem, DateRange } from '@/components/filters/FilterDropdown';
import { ProductHierarchyItem } from '@/types/productHierarchy';
import { useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  Brush
} from 'recharts';
import { AgGridReact } from 'ag-grid-react';
import { ColDef, ValueFormatterParams, ICellRendererParams } from 'ag-grid-community';
import { commonAgGridConfig, agGridContainerStyles } from '@/lib/ag-grid-config';
import { myTheme } from '@/styles/ag-grid-theme-m8.js';

interface WhatIfScenario {
  id: string;
  name: string;
  description: string;
  product_id?: number;
  location_id?: number;
  base_demand_multiplier: number;
  promotion_impact_multiplier: number;
  seasonality_adjustment: number;
  trend_adjustment: number;
  start_date: string;
  end_date: string;
  status: 'draft' | 'active' | 'archived';
  created_at: string;
  updated_at: string;
}

export default function WhatIfScenarios() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState('scenarios');
  const [selectedProduct, setSelectedProduct] = useState<ProductHierarchyItem | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<LocationItem | null>(null);
  const [dateRange, setDateRange] = useState<DateRange | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingScenario, setEditingScenario] = useState<WhatIfScenario | null>(null);
  const [selectedScenarios, setSelectedScenarios] = useState<string[]>([]);
  
  // Form state
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    base_demand_multiplier: 1.0,
    promotion_impact_multiplier: 1.0,
    seasonality_adjustment: 0,
    trend_adjustment: 0,
    start_date: '',
    end_date: '',
    status: 'draft' as 'draft' | 'active' | 'archived'
  });

  const handleProductFilterChange = useCallback((product: ProductHierarchyItem | null) => {
    const newParams = new URLSearchParams(searchParams);
    if (product) {
      const productId = product.product_id || product.class_id || product.subcategory_id || product.category_id || '';
      if (productId) {
        newParams.set('productId', productId);
      }
      setSelectedProduct(product);
    } else {
      newParams.delete('productId');
      setSelectedProduct(null);
    }
    setSearchParams(newParams);
  }, [searchParams, setSearchParams]);

  const handleLocationFilterChange = useCallback((location: LocationItem | null) => {
    const newParams = new URLSearchParams(searchParams);
    if (location) {
      newParams.set('locationId', location.location_id);
      setSelectedLocation(location);
    } else {
      newParams.delete('locationId');
      setSelectedLocation(null);
    }
    setSearchParams(newParams);
  }, [searchParams, setSearchParams]);

  const handleDateRangeChange = useCallback((dateRange: DateRange | null) => {
    setDateRange(dateRange);
  }, []);

  // Fetch scenarios
  const { data: scenarios, isLoading } = useQuery({
    queryKey: ['what-if-scenarios', selectedProduct?.product_id, selectedLocation?.location_id],
    queryFn: async () => {
      // For now, return mock data. In production, fetch from database
      return [
        {
          id: '1',
          name: 'Escenario: Promoción Navideña',
          description: 'Aumento del 50% en demanda base durante diciembre',
          product_id: selectedProduct?.product_id ? Number(selectedProduct.product_id) : undefined,
          location_id: selectedLocation?.location_id ? Number(selectedLocation.location_id) : undefined,
          base_demand_multiplier: 1.5,
          promotion_impact_multiplier: 1.2,
          seasonality_adjustment: 0.3,
          trend_adjustment: 0,
          start_date: '2024-12-01',
          end_date: '2024-12-31',
          status: 'active' as const,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        },
        {
          id: '2',
          name: 'Escenario: Reducción de Inventario',
          description: 'Reducción del 20% en demanda base',
          product_id: selectedProduct?.product_id ? Number(selectedProduct.product_id) : undefined,
          location_id: selectedLocation?.location_id ? Number(selectedLocation.location_id) : undefined,
          base_demand_multiplier: 0.8,
          promotion_impact_multiplier: 1.0,
          seasonality_adjustment: 0,
          trend_adjustment: -0.1,
          start_date: '2024-11-01',
          end_date: '2024-12-31',
          status: 'draft' as const,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }
      ] as WhatIfScenario[];
    },
    enabled: !!user
  });

  // Generate comparison data for selected scenarios (for chart)
  const comparisonData = useMemo(() => {
    if (!selectedScenarios.length || !scenarios) return [];

    const data = [];
    const startDate = new Date('2024-01-01');
    const endDate = new Date('2024-12-31');
    const currentDate = new Date(startDate);

    // Start from the beginning of the week
    const dayOfWeek = currentDate.getDay();
    const diff = currentDate.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
    currentDate.setDate(diff);

    while (currentDate <= endDate) {
      const dateStr = currentDate.toISOString().split('T')[0];
      const month = currentDate.getMonth() + 1;
      
      // Base demand with seasonality
      let baseDemand = 50 * 7; // Weekly base
      let seasonalMultiplier = 1;
      if (month === 12) seasonalMultiplier = 3.5 + Math.random() * 1.5;
      else if (month === 11) seasonalMultiplier = 1.3 + Math.random() * 0.4;
      else if (month === 1) seasonalMultiplier = 2.0 + Math.random() * 0.8;
      else if (month === 2) seasonalMultiplier = 1.5 + Math.random() * 0.5;
      else if (month >= 6 && month <= 8) seasonalMultiplier = 0.6 + Math.random() * 0.3;
      
      const randomVariation = 0.85 + Math.random() * 0.3;
      baseDemand = Math.round(baseDemand * seasonalMultiplier * randomVariation);

      const point: any = {
        date: dateStr,
        base: baseDemand
      };

      // Calculate demand for each selected scenario
      selectedScenarios.forEach((scenarioId) => {
        const scenario = scenarios.find(s => s.id === scenarioId);
        if (scenario) {
          const scenarioDate = new Date(dateStr);
          const startDate = new Date(scenario.start_date);
          const endDate = new Date(scenario.end_date);
          
          if (scenarioDate >= startDate && scenarioDate <= endDate) {
            // Apply scenario adjustments
            let adjustedDemand = baseDemand;
            adjustedDemand *= scenario.base_demand_multiplier;
            adjustedDemand *= (1 + scenario.seasonality_adjustment);
            adjustedDemand *= (1 + scenario.trend_adjustment);
            
            point[scenario.name] = Math.round(adjustedDemand);
          } else {
            point[scenario.name] = baseDemand;
          }
        }
      });

      data.push(point);
      currentDate.setDate(currentDate.getDate() + 7);
    }

    return data;
  }, [selectedScenarios, scenarios]);

  // Transform data for grid: scenarios as rows, dates as columns
  const gridData = useMemo(() => {
    if (!comparisonData.length || !scenarios) return [];

    const rows: any[] = [];
    
    // Add base demand row
    const baseRow: any = {
      scenario: 'Demanda Base',
      type: 'base'
    };
    comparisonData.forEach((point) => {
      baseRow[point.date] = point.base;
    });
    rows.push(baseRow);

    // Add scenario rows
    selectedScenarios.forEach((scenarioId) => {
      const scenario = scenarios.find(s => s.id === scenarioId);
      if (scenario) {
        const scenarioRow: any = {
          scenario: scenario.name,
          type: 'scenario',
          scenarioId: scenarioId
        };
        comparisonData.forEach((point) => {
          scenarioRow[point.date] = point[scenario.name] || point.base;
        });
        rows.push(scenarioRow);
      }
    });

    return rows;
  }, [comparisonData, selectedScenarios, scenarios]);

  // Cell renderer component for scenario cells
  const ScenarioCellRenderer = (params: ICellRendererParams & { dateStr: string }) => {
    if (!params.value) return <span>0</span>;
    const value = params.value.toLocaleString('es-MX');
    
    if (params.data.type === 'scenario') {
      const baseRow = gridData.find((r: any) => r.type === 'base');
      const baseValue = baseRow?.[params.dateStr] || 0;
      const diff = params.value - baseValue;
      const diffPercent = baseValue > 0 ? ((diff / baseValue) * 100).toFixed(1) : '0';
      const diffColor = diff > 0 ? '#10b981' : diff < 0 ? '#ef4444' : '#64748b';
      
      return (
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <span>{value}</span>
          <span style={{ color: diffColor, fontSize: '0.75rem' }}>
            {diff > 0 ? '+' : ''}{diff.toLocaleString('es-MX')} ({diffPercent}%)
          </span>
        </div>
      );
    }
    
    return <span>{value}</span>;
  };

  // Column definitions for AG Grid (transposed: dates as columns)
  const columnDefs: ColDef[] = useMemo(() => {
    const cols: ColDef[] = [
      {
        headerName: 'Escenario',
        field: 'scenario',
        width: 200,
        pinned: 'left',
        cellStyle: (params: any) => {
          if (params.data.type === 'base') {
            return { color: '#64748b', fontWeight: 'bold' };
          }
          const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];
          const scenarioIndex = selectedScenarios.indexOf(params.data.scenarioId);
          return { 
            color: colors[scenarioIndex % colors.length], 
            fontWeight: 'bold' 
          };
        }
      }
    ];

    // Add columns for each date
    if (comparisonData.length > 0) {
      comparisonData.forEach((point) => {
        const dateStr = point.date;
        try {
          const date = new Date(dateStr);
          const headerName = date.toLocaleDateString('es-MX', { 
            month: 'short', 
            day: 'numeric',
            year: '2-digit'
          });
          
          cols.push({
            headerName: headerName,
            field: dateStr,
            width: 120,
            valueFormatter: (params: ValueFormatterParams) => {
              return params.value?.toLocaleString('es-MX') || '0';
            },
            cellStyle: (params: any) => {
              if (params.data.type === 'base') {
                return { color: '#64748b' };
              }
              // Calculate difference from base for scenarios
              const baseRow = gridData.find((r: any) => r.type === 'base');
              const baseValue = baseRow?.[dateStr] || 0;
              const scenarioValue = params.value || 0;
              const diff = scenarioValue - baseValue;
              
              if (diff !== 0) {
                // Cells with changes get orange background
                if (diff > 0) {
                  return { 
                    color: '#10b981', 
                    fontWeight: 'bold',
                    backgroundColor: '#fff7ed'
                  };
                } else {
                  return { 
                    color: '#ef4444', 
                    fontWeight: 'bold',
                    backgroundColor: '#fff7ed'
                  };
                }
              }
              return { color: '#64748b' };
            },
            cellRenderer: (params: ICellRendererParams) => {
              return <ScenarioCellRenderer {...params} dateStr={dateStr} />;
            }
          });
        } catch (e) {
          // Skip invalid dates
        }
      });
    }

    return cols;
  }, [comparisonData, selectedScenarios, gridData]);

  const openCreateDialog = () => {
    setEditingScenario(null);
    setFormData({
      name: '',
      description: '',
      base_demand_multiplier: 1.0,
      promotion_impact_multiplier: 1.0,
      seasonality_adjustment: 0,
      trend_adjustment: 0,
      start_date: '',
      end_date: '',
      status: 'draft'
    });
    setIsDialogOpen(true);
  };

  const openEditDialog = (scenario: WhatIfScenario) => {
    setEditingScenario(scenario);
    setFormData({
      name: scenario.name,
      description: scenario.description,
      base_demand_multiplier: scenario.base_demand_multiplier,
      promotion_impact_multiplier: scenario.promotion_impact_multiplier,
      seasonality_adjustment: scenario.seasonality_adjustment,
      trend_adjustment: scenario.trend_adjustment,
      start_date: scenario.start_date,
      end_date: scenario.end_date,
      status: scenario.status
    });
    setIsDialogOpen(true);
  };

  const saveMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      // TODO: Implement save to database
      return { id: editingScenario?.id || Date.now().toString(), ...data };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['what-if-scenarios'] });
      setIsDialogOpen(false);
      toast.success(editingScenario ? 'Escenario actualizado' : 'Escenario creado');
    },
    onError: () => {
      toast.error('Error al guardar el escenario');
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      // TODO: Implement delete from database
      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['what-if-scenarios'] });
      toast.success('Escenario eliminado');
    },
    onError: () => {
      toast.error('Error al eliminar el escenario');
    }
  });

  const duplicateMutation = useMutation({
    mutationFn: async (scenario: WhatIfScenario) => {
      // TODO: Implement duplicate in database
      return { ...scenario, id: Date.now().toString(), name: `${scenario.name} (Copia)` };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['what-if-scenarios'] });
      toast.success('Escenario duplicado');
    },
    onError: () => {
      toast.error('Error al duplicar el escenario');
    }
  });

  const toggleScenarioSelection = (scenarioId: string) => {
    setSelectedScenarios(prev => 
      prev.includes(scenarioId)
        ? prev.filter(id => id !== scenarioId)
        : [...prev, scenarioId]
    );
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive'> = {
      active: 'default',
      draft: 'secondary',
      archived: 'secondary'
    };
    return variants[status] || 'secondary';
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <GitBranch className="h-8 w-8 text-blue-600" />
            Escenarios What-If
          </h1>
          <p className="text-gray-500 mt-1">
            Crea y compara escenarios hipotéticos para evaluar diferentes estrategias de demanda
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="gap-2">
            <Download className="h-4 w-4" />
            Exportar
          </Button>
          <Button className="gap-2" onClick={openCreateDialog}>
            <Plus className="h-4 w-4" />
            Nuevo Escenario
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Filtros</CardTitle>
        </CardHeader>
        <CardContent>
          <FilterDropdown
            onProductFilterChange={handleProductFilterChange}
            onLocationFilterChange={handleLocationFilterChange}
            onDateRangeChange={handleDateRangeChange}
          />
        </CardContent>
      </Card>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="scenarios">Escenarios</TabsTrigger>
          <TabsTrigger value="comparison">Comparación</TabsTrigger>
        </TabsList>

        {/* Scenarios Tab */}
        <TabsContent value="scenarios" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Escenarios What-If</CardTitle>
              <CardDescription>
                {selectedProduct ? (
                  `${scenarios?.length || 0} escenarios encontrados`
                ) : (
                  'Selecciona un producto para ver los escenarios'
                )}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {!selectedProduct ? (
                <div className="text-center py-12 text-gray-400">
                  <Package className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p className="mb-2">Selecciona un producto para ver los escenarios</p>
                  <p className="text-sm">Usa los filtros arriba para seleccionar un producto</p>
                </div>
              ) : isLoading ? (
                <div className="text-center py-12 text-gray-400">Cargando...</div>
              ) : !scenarios || scenarios.length === 0 ? (
                <div className="text-center py-12 text-gray-400">
                  <GitBranch className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No hay escenarios registrados para este producto</p>
                  <Button className="mt-4" onClick={openCreateDialog}>
                    <Plus className="h-4 w-4 mr-2" />
                    Crear Primer Escenario
                  </Button>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-12"></TableHead>
                      <TableHead>Nombre</TableHead>
                      <TableHead>Descripción</TableHead>
                      <TableHead>Multiplicador Demanda Base</TableHead>
                      <TableHead>Ajuste Estacionalidad</TableHead>
                      <TableHead>Período</TableHead>
                      <TableHead>Estado</TableHead>
                      <TableHead className="text-right">Acciones</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {scenarios.map((scenario) => (
                      <TableRow key={scenario.id}>
                        <TableCell>
                          <input
                            type="checkbox"
                            checked={selectedScenarios.includes(scenario.id)}
                            onChange={() => toggleScenarioSelection(scenario.id)}
                            className="rounded"
                          />
                        </TableCell>
                        <TableCell className="font-medium">{scenario.name}</TableCell>
                        <TableCell>{scenario.description}</TableCell>
                        <TableCell>
                          <span className={scenario.base_demand_multiplier > 1 ? 'text-green-600' : 'text-red-600'}>
                            {scenario.base_demand_multiplier > 1 ? '+' : ''}
                            {((scenario.base_demand_multiplier - 1) * 100).toFixed(0)}%
                          </span>
                        </TableCell>
                        <TableCell>
                          {scenario.seasonality_adjustment > 0 ? '+' : ''}
                          {(scenario.seasonality_adjustment * 100).toFixed(0)}%
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            <div>{new Date(scenario.start_date).toLocaleDateString('es-MX')}</div>
                            <div className="text-gray-500">
                              hasta {new Date(scenario.end_date).toLocaleDateString('es-MX')}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={getStatusBadge(scenario.status)}>
                            {scenario.status === 'active' ? 'Activo' : 
                             scenario.status === 'draft' ? 'Borrador' : 'Archivado'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => duplicateMutation.mutate(scenario)}
                            >
                              <Copy className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => openEditDialog(scenario)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => deleteMutation.mutate(scenario.id)}
                            >
                              <Trash2 className="h-4 w-4 text-red-600" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Comparison Tab */}
        <TabsContent value="comparison" className="space-y-4">
          {!selectedProduct ? (
            <Card>
              <CardHeader>
                <CardTitle>Comparación de Escenarios</CardTitle>
                <CardDescription>
                  Compara múltiples escenarios para evaluar diferentes estrategias
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12 text-gray-400">
                  <Package className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p className="mb-2">Selecciona un producto para comparar escenarios</p>
                  <p className="text-sm">Usa los filtros arriba para seleccionar un producto</p>
                </div>
              </CardContent>
            </Card>
          ) : selectedScenarios.length === 0 ? (
            <Card>
              <CardHeader>
                <CardTitle>Comparación de Escenarios</CardTitle>
                <CardDescription>
                  Selecciona al menos un escenario en la pestaña "Escenarios" para comparar
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12 text-gray-400">
                  <GitBranch className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No hay escenarios seleccionados para comparar</p>
                  <Button className="mt-4" onClick={() => setActiveTab('scenarios')}>
                    Ir a Escenarios
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>Comparación de Escenarios</CardTitle>
                <CardDescription>
                  Comparación de {selectedScenarios.length} escenario(s) seleccionado(s)
                </CardDescription>
              </CardHeader>
              <CardContent>
                {comparisonData.length > 0 ? (
                  <>
                    <div className="h-96 mb-6">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={comparisonData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis 
                            dataKey="date"
                            tickFormatter={(value) => {
                              try {
                                const date = new Date(value);
                                return `${date.getMonth() + 1}/${date.getFullYear().toString().slice(-2)}`;
                              } catch {
                                return '';
                              }
                            }}
                          />
                          <YAxis label={{ value: 'Demanda', angle: -90, position: 'insideLeft' }} />
                          <Tooltip 
                            contentStyle={{ 
                              backgroundColor: 'white', 
                              border: '1px solid #e5e7eb',
                              borderRadius: '8px'
                            }}
                            labelFormatter={(value) => {
                              try {
                                const date = new Date(value);
                                return `Fecha: ${date.toLocaleDateString('es-MX')}`;
                              } catch {
                                return `Fecha: ${value}`;
                              }
                            }}
                            formatter={(value: any) => `${value.toLocaleString('es-MX')} unidades`}
                          />
                          <Legend />
                          <Line
                            type="monotone"
                            dataKey="base"
                            stroke="#94a3b8"
                            strokeWidth={2}
                            name="Demanda Base"
                            strokeDasharray="5 5"
                          />
                          {selectedScenarios.map((scenarioId, index) => {
                            const scenario = scenarios?.find(s => s.id === scenarioId);
                            if (!scenario) return null;
                            
                            const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];
                            return (
                              <Line
                                key={scenarioId}
                                type="monotone"
                                dataKey={scenario.name}
                                stroke={colors[index % colors.length]}
                                strokeWidth={2}
                                name={scenario.name}
                              />
                            );
                          })}
                          <Brush
                            dataKey="date"
                            height={30}
                            stroke="#94a3b8"
                            tickFormatter={(value) => {
                              try {
                                const date = new Date(value);
                                return `${date.getMonth() + 1}/${date.getFullYear().toString().slice(-2)}`;
                              } catch {
                                return '';
                              }
                            }}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                    
                    {/* AG Grid with comparison data (transposed) */}
                    <div className="mt-6">
                      <h3 className="text-lg font-semibold mb-3">Datos Detallados de la Comparación</h3>
                      <div className={agGridContainerStyles} style={{ height: '500px' }}>
                        <style>{`
                          .ag-header-group-cell {
                            background-color: #f3f4f6 !important;
                            font-weight: 600 !important;
                            text-align: center !important;
                            border-bottom: 2px solid #d1d5db !important;
                          }
                          .year-header {
                            background-color: #e5e7eb !important;
                            font-weight: 700 !important;
                            color: #374151 !important;
                          }
                        `}</style>
                        <AgGridReact
                          rowData={gridData}
                          columnDefs={columnDefs}
                          defaultColDef={{
                            resizable: true,
                            sortable: true,
                            filter: true,
                          }}
                          {...commonAgGridConfig}
                          theme={myTheme}
                          pagination={false}
                          suppressHorizontalScroll={false}
                        />
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="text-center py-12 text-gray-400">
                    <TrendingUp className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No hay datos de comparación disponibles</p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>

      {/* Create/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingScenario ? 'Editar Escenario' : 'Nuevo Escenario What-If'}
            </DialogTitle>
            <DialogDescription>
              Define los parámetros del escenario para simular diferentes condiciones de demanda
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nombre del Escenario</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Ej: Promoción Navideña 2024"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Descripción</Label>
              <Input
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe el escenario y su propósito"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="base_demand_multiplier">
                  Multiplicador Demanda Base
                </Label>
                <Input
                  id="base_demand_multiplier"
                  type="number"
                  step="0.1"
                  value={formData.base_demand_multiplier}
                  onChange={(e) => setFormData({ ...formData, base_demand_multiplier: parseFloat(e.target.value) || 1.0 })}
                />
                <p className="text-xs text-gray-500">
                  1.0 = sin cambio, 1.5 = +50%, 0.8 = -20%
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="promotion_impact_multiplier">
                  Multiplicador Impacto Promoción
                </Label>
                <Input
                  id="promotion_impact_multiplier"
                  type="number"
                  step="0.1"
                  value={formData.promotion_impact_multiplier}
                  onChange={(e) => setFormData({ ...formData, promotion_impact_multiplier: parseFloat(e.target.value) || 1.0 })}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="seasonality_adjustment">
                  Ajuste Estacionalidad (%)
                </Label>
                <Input
                  id="seasonality_adjustment"
                  type="number"
                  step="0.1"
                  value={formData.seasonality_adjustment}
                  onChange={(e) => setFormData({ ...formData, seasonality_adjustment: parseFloat(e.target.value) || 0 })}
                />
                <p className="text-xs text-gray-500">
                  Ajuste porcentual a la estacionalidad (ej: 0.3 = +30%)
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="trend_adjustment">
                  Ajuste Tendencia (%)
                </Label>
                <Input
                  id="trend_adjustment"
                  type="number"
                  step="0.1"
                  value={formData.trend_adjustment}
                  onChange={(e) => setFormData({ ...formData, trend_adjustment: parseFloat(e.target.value) || 0 })}
                />
                <p className="text-xs text-gray-500">
                  Ajuste porcentual a la tendencia (ej: -0.1 = -10%)
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="start_date">Fecha Inicio</Label>
                <Input
                  id="start_date"
                  type="date"
                  value={formData.start_date}
                  onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="end_date">Fecha Fin</Label>
                <Input
                  id="end_date"
                  type="date"
                  value={formData.end_date}
                  onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="status">Estado</Label>
              <select
                id="status"
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as 'draft' | 'active' | 'archived' })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              >
                <option value="draft">Borrador</option>
                <option value="active">Activo</option>
                <option value="archived">Archivado</option>
              </select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={() => saveMutation.mutate(formData)}>
              <Save className="h-4 w-4 mr-2" />
              {editingScenario ? 'Actualizar' : 'Crear'} Escenario
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

