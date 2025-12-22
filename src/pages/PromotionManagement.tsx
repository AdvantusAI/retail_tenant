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
  Tag, 
  Plus, 
  Edit, 
  Trash2, 
  Calendar, 
  TrendingUp, 
  Package, 
  MapPin,
  Save,
  X,
  Filter,
  Download
} from 'lucide-react';
import { FilterDropdown, LocationItem, DateRange } from '@/components/filters/FilterDropdown';
import { ProductHierarchyItem } from '@/types/productHierarchy';
import { useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { AreaChart, Area, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Brush } from 'recharts';
import { AgGridReact } from 'ag-grid-react';
import { ColDef, ValueFormatterParams } from 'ag-grid-community';
import { commonAgGridConfig, agGridContainerStyles } from '@/lib/ag-grid-config';
import { myTheme } from '@/styles/ag-grid-theme-m8.js';

interface Promotion {
  id: string;
  name: string;
  description: string;
  product_id?: string;
  location_id?: string;
  start_date: string;
  end_date: string;
  discount_percentage?: number;
  impact_multiplier?: number; // Multiplicador de demanda (ej: 1.5 = 50% más demanda)
  promotion_type: 'discount' | 'bogo' | 'volume' | 'seasonal' | 'other';
  status: 'active' | 'completed' | 'scheduled';
  created_at: string;
  updated_at: string;
}

/**
 * Promotion Management Component
 * 
 * Allows users to identify and register promotions applied in previous periods
 * to adjust demand forecasting models.
 */
export default function PromotionManagement() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState('list');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingPromotion, setEditingPromotion] = useState<Promotion | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<ProductHierarchyItem | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<LocationItem | null>(null);
  const [dateRange, setDateRange] = useState<DateRange | null>(null);

  // Form state
  const [formData, setFormData] = useState<Partial<Promotion>>({
    name: '',
    description: '',
    start_date: '',
    end_date: '',
    discount_percentage: 0,
    impact_multiplier: 1.0,
    promotion_type: 'discount',
    status: 'scheduled'
  });

  // Fetch promotions (only when product is selected)
  const { data: promotions, isLoading } = useQuery({
    queryKey: ['promotions', selectedProduct?.product_id, selectedLocation?.location_id],
    queryFn: async () => {
      let query = supabase
        .schema('m8_schema' as any)
        .from('promotions' as any)
        .select('*')
        .order('start_date', { ascending: false });

      if (selectedProduct?.product_id) {
        query = query.eq('product_id', selectedProduct.product_id);
      }

      if (selectedLocation?.location_id) {
        query = query.eq('location_id', selectedLocation.location_id);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Error fetching promotions:', error);
        return [];
      }

      return data || [];
    },
    enabled: !!user && !!selectedProduct?.product_id
  });

  // Create/Update promotion mutation
  const promotionMutation = useMutation({
    mutationFn: async (promotion: Partial<Promotion>) => {
      if (editingPromotion) {
        // Update
        const { error } = await supabase
          .schema('m8_schema' as any)
          .from('promotions' as any)
          .update({
            ...promotion,
            updated_at: new Date().toISOString()
          })
          .eq('id', editingPromotion.id);

        if (error) throw error;
      } else {
        // Create
        const { error } = await supabase
          .schema('m8_schema' as any)
          .from('promotions' as any)
          .insert({
            ...promotion,
            user_id: user?.id,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          });

        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['promotions'] });
      toast.success(editingPromotion ? 'Promoción actualizada' : 'Promoción creada');
      setIsDialogOpen(false);
      setEditingPromotion(null);
      resetForm();
    },
    onError: (error: any) => {
      toast.error('Error: ' + error.message);
    }
  });

  // Delete promotion mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .schema('m8_schema' as any)
        .from('promotions' as any)
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['promotions'] });
      toast.success('Promoción eliminada');
    },
    onError: (error: any) => {
      toast.error('Error: ' + error.message);
    }
  });

  const handleProductFilterChange = useCallback((product: ProductHierarchyItem | null) => {
    setSelectedProduct(product);
  }, []);

  const handleLocationFilterChange = useCallback((location: LocationItem | null) => {
    setSelectedLocation(location);
  }, []);

  const handleDateRangeChange = useCallback((range: DateRange | null) => {
    setDateRange(range);
  }, []);

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      start_date: '',
      end_date: '',
      discount_percentage: 0,
      impact_multiplier: 1.0,
      promotion_type: 'discount',
      status: 'scheduled'
    });
  };

  const openCreateDialog = () => {
    setEditingPromotion(null);
    resetForm();
    setIsDialogOpen(true);
  };

  const openEditDialog = (promotion: Promotion) => {
    setEditingPromotion(promotion);
    setFormData({
      name: promotion.name,
      description: promotion.description,
      product_id: promotion.product_id,
      location_id: promotion.location_id,
      start_date: promotion.start_date,
      end_date: promotion.end_date,
      discount_percentage: promotion.discount_percentage,
      impact_multiplier: promotion.impact_multiplier,
      promotion_type: promotion.promotion_type,
      status: promotion.status
    });
    setIsDialogOpen(true);
  };

  const handleSave = () => {
    if (!formData.name || !formData.start_date || !formData.end_date) {
      toast.error('Completa los campos requeridos');
      return;
    }

    promotionMutation.mutate({
      ...formData,
      product_id: selectedProduct?.product_id,
      location_id: selectedLocation?.location_id
    });
  };

  // Calculate promotion impact on demand
  const promotionImpactData = useMemo(() => {
    if (!promotions || promotions.length === 0) return [];

    // Generate sample demand data with promotion impacts and realistic seasonal patterns
    const data = [];
    const startDate = new Date('2024-01-01');
    const endDate = new Date('2024-12-31');
    const currentDate = new Date(startDate);

    // Start from the beginning of the week (Monday)
    const dayOfWeek = currentDate.getDay();
    const diff = currentDate.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
    currentDate.setDate(diff);

    while (currentDate <= endDate) {
      const dateStr = currentDate.toISOString().split('T')[0];
      const month = currentDate.getMonth() + 1; // 1-12
      
      // Base demand with seasonal variation (more realistic)
      let baseDemand = 50 * 7; // Weekly base (50 units/day * 7 days)
      
      // Apply seasonal pattern (similar to AIMLForecasting)
      let seasonalMultiplier = 1;
      if (month === 12) {
        // Strong peak in December (flu season)
        seasonalMultiplier = 3.5 + Math.random() * 1.5; // 3.5x to 5x
      } else if (month === 11) {
        // Slight increase in November
        seasonalMultiplier = 1.3 + Math.random() * 0.4; // 1.3x to 1.7x
      } else if (month === 1) {
        // Still elevated in January
        seasonalMultiplier = 2.0 + Math.random() * 0.8; // 2.0x to 2.8x
      } else if (month === 2) {
        // Gradual decline in February
        seasonalMultiplier = 1.5 + Math.random() * 0.5; // 1.5x to 2.0x
      } else if (month >= 6 && month <= 8) {
        // Lower demand in summer months
        seasonalMultiplier = 0.6 + Math.random() * 0.3; // 0.6x to 0.9x
      }
      
      // Add some random variation for realism
      const randomVariation = 0.85 + Math.random() * 0.3; // 0.85x to 1.15x
      
      // Calculate base demand with seasonality
      baseDemand = Math.round(baseDemand * seasonalMultiplier * randomVariation);
      
      // Check if there's a promotion on this date
      const activePromotion = promotions.find((p: Promotion) => {
        return dateStr >= p.start_date && dateStr <= p.end_date;
      });

      let multiplier = 1.0;
      let actualDemand = baseDemand;
      
      if (activePromotion) {
        // Apply promotion impact on top of seasonal demand
        multiplier = activePromotion.impact_multiplier || 1.0;
        actualDemand = Math.round(baseDemand * multiplier);
      }

      data.push({
        date: dateStr,
        baseDemand: baseDemand,
        actualDemand: actualDemand,
        promotion: activePromotion ? activePromotion.name : null,
        impact: activePromotion ? ((multiplier - 1) * 100).toFixed(0) + '%' : '0%',
        hasPromotion: !!activePromotion,
        promotionImpact: activePromotion ? actualDemand - baseDemand : 0
      });

      currentDate.setDate(currentDate.getDate() + 7); // Weekly
    }

    return data;
  }, [promotions]);

  // Column definitions for AG Grid
  const columnDefs: ColDef[] = useMemo(() => [
    {
      headerName: 'Fecha',
      field: 'date',
      width: 120,
      valueFormatter: (params: ValueFormatterParams) => {
        try {
          const date = new Date(params.value);
          return date.toLocaleDateString('es-MX');
        } catch {
          return params.value;
        }
      },
      pinned: 'left',
      sort: 'desc'
    },
    {
      headerName: 'Demanda Base',
      field: 'baseDemand',
      width: 130,
      valueFormatter: (params: ValueFormatterParams) => {
        return params.value?.toLocaleString('es-MX') || '0';
      },
      cellStyle: { color: '#64748b' }
    },
    {
      headerName: 'Demanda con Promoción',
      field: 'actualDemand',
      width: 180,
      valueFormatter: (params: ValueFormatterParams) => {
        return params.value?.toLocaleString('es-MX') || '0';
      },
      cellStyle: { color: '#3b82f6', fontWeight: 'bold' }
    },
    {
      headerName: 'Impacto Adicional',
      field: 'promotionImpact',
      width: 150,
      valueFormatter: (params: ValueFormatterParams) => {
        const value = params.value || 0;
        return value > 0 ? `+${value.toLocaleString('es-MX')}` : '0';
      },
      cellStyle: (params: any) => {
        return params.value > 0 
          ? { color: '#ef4444', fontWeight: 'bold' }
          : { color: '#94a3b8' };
      }
    },
    {
      headerName: 'Impacto %',
      field: 'impact',
      width: 120,
      cellStyle: (params: any) => {
        const impact = parseFloat(params.value?.replace('%', '') || '0');
        return impact > 0 
          ? { color: '#10b981', fontWeight: 'bold' }
          : { color: '#94a3b8' };
      }
    },
    {
      headerName: 'Promoción',
      field: 'promotion',
      width: 200,
      cellStyle: (params: any) => {
        return params.value 
          ? { color: '#ef4444', fontWeight: 'bold' }
          : { color: '#94a3b8', fontStyle: 'italic' };
      },
      valueFormatter: (params: ValueFormatterParams) => {
        return params.value || 'Sin promoción';
      }
    }
  ], []);

  // Calculate promotion metrics
  const promotionMetrics = useMemo(() => {
    if (!promotions || promotions.length === 0) return null;

    // Calculate total sales increase in dollars
    // Assuming average unit price of $10 (adjust based on your data)
    const averageUnitPrice = 10;
    let totalSalesIncrease = 0;
    let totalBaseDemand = 0;

    promotions.forEach((promo: Promotion) => {
      const startDate = new Date(promo.start_date);
      const endDate = new Date(promo.end_date);
      const daysDiff = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
      const weeks = Math.ceil(daysDiff / 7);
      
      // Estimate base demand for the promotion period
      const month = startDate.getMonth() + 1;
      let seasonalMultiplier = 1;
      if (month === 12) seasonalMultiplier = 4.0;
      else if (month === 11) seasonalMultiplier = 1.5;
      else if (month === 1) seasonalMultiplier = 2.4;
      else if (month === 2) seasonalMultiplier = 1.75;
      else if (month >= 6 && month <= 8) seasonalMultiplier = 0.75;
      
      const weeklyBaseDemand = 50 * 7 * seasonalMultiplier; // Weekly base demand
      const baseDemandForPeriod = weeklyBaseDemand * weeks;
      
      // Calculate additional demand from promotion
      const multiplier = promo.impact_multiplier || 1.0;
      const additionalDemand = baseDemandForPeriod * (multiplier - 1);
      const additionalSales = additionalDemand * averageUnitPrice;
      
      totalSalesIncrease += additionalSales;
      totalBaseDemand += baseDemandForPeriod;
    });

    // Calculate average promotion duration
    const totalDuration = promotions.reduce((sum: number, promo: Promotion) => {
      const start = new Date(promo.start_date);
      const end = new Date(promo.end_date);
      const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
      return sum + days;
    }, 0);
    const averageDuration = totalDuration / promotions.length;

    // Calculate total additional units sold
    const totalAdditionalUnits = totalSalesIncrease / averageUnitPrice;

    return {
      totalSalesIncrease,
      averageDuration,
      totalPromotions: promotions.length,
      totalAdditionalUnits
    };
  }, [promotions]);

  const getPromotionTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      discount: 'Descuento',
      bogo: 'Compra 1 Lleva 2',
      volume: 'Volumen',
      seasonal: 'Estacional',
      other: 'Otro'
    };
    return labels[type] || type;
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive'> = {
      active: 'default',
      completed: 'secondary',
      scheduled: 'secondary'
    };
    return variants[status] || 'secondary';
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Tag className="h-8 w-8 text-orange-600" />
            Gestión de Promociones
          </h1>
          <p className="text-gray-500 mt-1">
            Identifica y registra promociones para ajustar los modelos de pronóstico
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="gap-2">
            <Download className="h-4 w-4" />
            Exportar
          </Button>
          <Button className="gap-2" onClick={openCreateDialog}>
            <Plus className="h-4 w-4" />
            Nueva Promoción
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
          <TabsTrigger value="list">Lista de Promociones</TabsTrigger>
          <TabsTrigger value="impact">Impacto en Demanda</TabsTrigger>
        </TabsList>

        {/* Promotions List Tab */}
        <TabsContent value="list" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Promociones Registradas</CardTitle>
              <CardDescription>
                {selectedProduct ? (
                  `${promotions?.length || 0} promociones encontradas`
                ) : (
                  'Selecciona un producto para ver las promociones'
                )}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {!selectedProduct ? (
                <div className="text-center py-12 text-gray-400">
                  <Package className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p className="mb-2">Selecciona un producto para ver las promociones</p>
                  <p className="text-sm">Usa los filtros arriba para seleccionar un producto</p>
                </div>
              ) : isLoading ? (
                <div className="text-center py-12 text-gray-400">Cargando...</div>
              ) : !promotions || promotions.length === 0 ? (
                <div className="text-center py-12 text-gray-400">
                  <Tag className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No hay promociones registradas para este producto</p>
                  <Button className="mt-4" onClick={openCreateDialog}>
                    <Plus className="h-4 w-4 mr-2" />
                    Crear Primera Promoción
                  </Button>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nombre</TableHead>
                      <TableHead>Tipo</TableHead>
                      <TableHead>Período</TableHead>
                      <TableHead>Impacto</TableHead>
                      <TableHead>Estado</TableHead>
                      <TableHead className="text-right">Acciones</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {promotions.map((promotion: Promotion) => (
                      <TableRow key={promotion.id}>
                        <TableCell className="font-medium">{promotion.name}</TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {getPromotionTypeLabel(promotion.promotion_type)}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            <div>{new Date(promotion.start_date).toLocaleDateString('es-MX')}</div>
                            <div className="text-gray-500">
                              hasta {new Date(promotion.end_date).toLocaleDateString('es-MX')}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          {promotion.impact_multiplier ? (
                            <span className="text-green-600 font-semibold">
                              +{((promotion.impact_multiplier - 1) * 100).toFixed(0)}%
                            </span>
                          ) : promotion.discount_percentage ? (
                            <span className="text-blue-600 font-semibold">
                              -{promotion.discount_percentage}%
                            </span>
                          ) : (
                            <span className="text-gray-400">-</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge variant={getStatusBadge(promotion.status)}>
                            {promotion.status === 'active' ? 'Activa' : 
                             promotion.status === 'completed' ? 'Completada' : 'Programada'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => openEditDialog(promotion)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => deleteMutation.mutate(promotion.id)}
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

        {/* Impact Tab */}
        <TabsContent value="impact" className="space-y-4">
          {!selectedProduct ? (
            <Card>
              <CardHeader>
                <CardTitle>Impacto de Promociones en la Demanda</CardTitle>
                <CardDescription>
                  Visualización del efecto de las promociones sobre la demanda proyectada
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12 text-gray-400">
                  <Package className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p className="mb-2">Selecciona un producto para ver el impacto de las promociones</p>
                  <p className="text-sm">Usa los filtros arriba para seleccionar un producto</p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <>
              {/* Metrics Cards */}
              {promotionMetrics && (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <Card className="bg-green-50 border-green-200">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium text-green-900">
                        Incremento en Ventas
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold text-green-700">
                        ${promotionMetrics.totalSalesIncrease.toLocaleString('es-MX', { 
                          minimumFractionDigits: 0, 
                          maximumFractionDigits: 0 
                        })}
                      </div>
                      <p className="text-xs text-green-600 mt-1">
                        Total adicional por promociones
                      </p>
                    </CardContent>
                  </Card>

                  <Card className="bg-blue-50 border-blue-200">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium text-blue-900">
                        Unidades Adicionales
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold text-blue-700">
                        {promotionMetrics.totalAdditionalUnits.toLocaleString('es-MX', { 
                          minimumFractionDigits: 0, 
                          maximumFractionDigits: 0 
                        })}
                      </div>
                      <p className="text-xs text-blue-600 mt-1">
                        Unidades vendidas adicionales
                      </p>
                    </CardContent>
                  </Card>

                  <Card className="bg-purple-50 border-purple-200">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium text-purple-900">
                        Duración Promedio
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold text-purple-700">
                        {promotionMetrics.averageDuration.toFixed(1)} días
                      </div>
                      <p className="text-xs text-purple-600 mt-1">
                        Promedio de duración de promociones
                      </p>
                    </CardContent>
                  </Card>

                  <Card className="bg-orange-50 border-orange-200">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium text-orange-900">
                        Total Promociones
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold text-orange-700">
                        {promotionMetrics.totalPromotions}
                      </div>
                      <p className="text-xs text-orange-600 mt-1">
                        Promociones registradas
                      </p>
                    </CardContent>
                  </Card>
                </div>
              )}

              {/* Chart */}
              <Card>
                <CardHeader>
                  <CardTitle>Impacto de Promociones en la Demanda</CardTitle>
                  <CardDescription>
                    Visualización del efecto de las promociones sobre la demanda proyectada
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {promotionImpactData.length > 0 ? (
                    <>
                      <div className="h-96 mb-6">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={promotionImpactData}>
                            <defs>
                              <linearGradient id="colorBase" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#94a3b8" stopOpacity={0.8}/>
                                <stop offset="95%" stopColor="#94a3b8" stopOpacity={0.1}/>
                              </linearGradient>
                              <linearGradient id="colorActual" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.1}/>
                              </linearGradient>
                              <linearGradient id="colorPromotion" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                                <stop offset="95%" stopColor="#ef4444" stopOpacity={0.05}/>
                              </linearGradient>
                            </defs>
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
                              formatter={(value: any, name: string) => {
                                if (name === 'Demanda Base') {
                                  return [`${value.toLocaleString('es-MX')} unidades`, 'Demanda Base'];
                                }
                                if (name === 'Demanda con Promoción') {
                                  return [`${value.toLocaleString('es-MX')} unidades`, 'Demanda con Promoción'];
                                }
                                return value;
                              }}
                            />
                            <Legend />
                            <Area
                              type="monotone"
                              dataKey="baseDemand"
                              stroke="#94a3b8"
                              fillOpacity={1}
                              fill="url(#colorBase)"
                              name="Demanda Base"
                            />
                            <Area
                              type="monotone"
                              dataKey="actualDemand"
                              stroke="#3b82f6"
                              strokeWidth={2}
                              fillOpacity={1}
                              fill="url(#colorActual)"
                              name="Demanda con Promoción"
                            />
                            {/* Highlight promotion peaks with red shading */}
                            <Area
                              type="monotone"
                              dataKey="promotionImpact"
                              stroke="none"
                              fill="#ef4444"
                              fillOpacity={0.4}
                              name="Período de Promoción"
                              stackId="promo"
                            />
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
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                      
                      {/* AG Grid with chart data */}
                      <div className="mt-6">
                        <h3 className="text-lg font-semibold mb-3">Datos Detallados de la Serie</h3>
                        <div className={agGridContainerStyles}>
                          <AgGridReact
                            rowData={promotionImpactData}
                            columnDefs={columnDefs}
                            theme={myTheme}
                            {...commonAgGridConfig}
                            paginationPageSize={20}
                          />
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="text-center py-12 text-gray-400">
                      <TrendingUp className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>No hay datos de impacto disponibles</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </>
          )}
        </TabsContent>
      </Tabs>

      {/* Create/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingPromotion ? 'Editar Promoción' : 'Nueva Promoción'}
            </DialogTitle>
            <DialogDescription>
              Registra una promoción para ajustar los modelos de pronóstico
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nombre de la Promoción *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Ej: Black Friday 2024"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="type">Tipo de Promoción</Label>
                <select
                  id="type"
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  value={formData.promotion_type}
                  onChange={(e) => setFormData({ ...formData, promotion_type: e.target.value as any })}
                >
                  <option value="discount">Descuento</option>
                  <option value="bogo">Compra 1 Lleva 2</option>
                  <option value="volume">Volumen</option>
                  <option value="seasonal">Estacional</option>
                  <option value="other">Otro</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Descripción</Label>
              <Input
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Descripción detallada de la promoción"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="start_date">Fecha Inicio *</Label>
                <Input
                  id="start_date"
                  type="date"
                  value={formData.start_date}
                  onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="end_date">Fecha Fin *</Label>
                <Input
                  id="end_date"
                  type="date"
                  value={formData.end_date}
                  onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="discount">Descuento (%)</Label>
                <Input
                  id="discount"
                  type="number"
                  min="0"
                  max="100"
                  value={formData.discount_percentage || 0}
                  onChange={(e) => setFormData({ ...formData, discount_percentage: parseFloat(e.target.value) })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="impact">Multiplicador de Demanda</Label>
                <Input
                  id="impact"
                  type="number"
                  min="0.1"
                  max="5"
                  step="0.1"
                  value={formData.impact_multiplier || 1.0}
                  onChange={(e) => setFormData({ ...formData, impact_multiplier: parseFloat(e.target.value) })}
                  placeholder="1.5 = 50% más demanda"
                />
                <p className="text-xs text-gray-500">
                  Ej: 1.5 = 50% más demanda, 2.0 = 100% más demanda
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">Estado</Label>
              <select
                id="status"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
              >
                <option value="scheduled">Programada</option>
                <option value="active">Activa</option>
                <option value="completed">Completada</option>
              </select>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <p className="text-sm text-blue-900">
                <strong>Nota:</strong> La promoción se aplicará automáticamente al producto y ubicación seleccionados en los filtros.
                {selectedProduct && (
                  <span className="block mt-1">
                    Producto: {selectedProduct.product_name || selectedProduct.category_name}
                  </span>
                )}
                {selectedLocation && (
                  <span className="block">
                    Ubicación: {selectedLocation.description}
                  </span>
                )}
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              <X className="h-4 w-4 mr-2" />
              Cancelar
            </Button>
            <Button onClick={handleSave} disabled={promotionMutation.isPending}>
              <Save className="h-4 w-4 mr-2" />
              {promotionMutation.isPending ? 'Guardando...' : 'Guardar'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

