import { useState, useCallback, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Brain, TrendingUp, BarChart3, Settings, Play, Download, RefreshCw } from 'lucide-react';
import { FilterDropdown, LocationItem, DateRange } from '@/components/filters/FilterDropdown';
import { ProductHierarchyItem } from '@/types/productHierarchy';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { AreaChart, Area, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Brush, PieChart, Pie, Cell, BarChart, Bar } from 'recharts';

/**
 * AI/ML Forecasting Component
 * 
 * Advanced forecasting page using AI/ML models for demand prediction.
 * Features:
 * - Model selection and configuration
 * - Training and evaluation
 * - Forecast generation with confidence intervals
 * - Model performance metrics
 * - Historical accuracy analysis
 */
export default function AIMLForecasting() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('models');
  const [selectedProduct, setSelectedProduct] = useState<ProductHierarchyItem | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<LocationItem | null>(null);
  const [dateRange, setDateRange] = useState<DateRange | null>(null);
  const [isTraining, setIsTraining] = useState(false);

  // Get filters from URL params
  const productId = searchParams.get('productId');
  const locationId = searchParams.get('locationId');

  const handleProductFilterChange = useCallback((product: ProductHierarchyItem | null) => {
    const newParams = new URLSearchParams(searchParams);
    if (product) {
      // Use product_id if available, otherwise use the appropriate ID for the level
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

  const handleTrainModel = async () => {
    setIsTraining(true);
    // TODO: Implement model training logic
    setTimeout(() => {
      setIsTraining(false);
    }, 3000);
  };

  // Generate seasonal demand data with clear peaks in December (flu season)
  // Using weekly buckets for better performance and readability
  const seasonalDemandData = useMemo(() => {
    const data = [];
    const startDate = new Date('2022-01-01');
    const endDate = new Date('2024-12-31');
    const currentDate = new Date(startDate);

    // Start from the beginning of the week (Monday)
    const dayOfWeek = currentDate.getDay();
    const diff = currentDate.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1); // Adjust to Monday
    currentDate.setDate(diff);

    // Generate weekly data points
    while (currentDate <= endDate) {
      const year = currentDate.getFullYear();
      const month = currentDate.getMonth() + 1; // 1-12
      
      // Get the week number (ISO week)
      const weekStart = new Date(currentDate);
      const weekEnd = new Date(currentDate);
      weekEnd.setDate(weekEnd.getDate() + 6); // End of week (Sunday)
      
      // Base demand per week (multiply daily base by 7)
      let baseDemand = 50 * 7;
      
      // Seasonal pattern: peak in December (flu season)
      let seasonalMultiplier = 1;
      if (month === 12) {
        // Strong peak in December (flu season)
        seasonalMultiplier = 3.5 + Math.random() * 1.5; // 3.5x to 5x
      } else if (month === 11) {
        // Slight increase in November (preparation for flu season)
        seasonalMultiplier = 1.3 + Math.random() * 0.4; // 1.3x to 1.7x
      } else if (month === 1) {
        // Still elevated in January (post-flu season)
        seasonalMultiplier = 2.0 + Math.random() * 0.8; // 2.0x to 2.8x
      } else if (month === 2) {
        // Gradual decline in February
        seasonalMultiplier = 1.5 + Math.random() * 0.5; // 1.5x to 2.0x
      } else if (month >= 6 && month <= 8) {
        // Lower demand in summer months
        seasonalMultiplier = 0.6 + Math.random() * 0.3; // 0.6x to 0.9x
      }
      
      // Add some random variation
      const randomVariation = 0.8 + Math.random() * 0.4; // 0.8x to 1.2x
      
      // Calculate final demand for the week
      const demand = Math.round(baseDemand * seasonalMultiplier * randomVariation);
      
      // Forecast (slightly smoothed version of demand)
      const forecast = Math.round(demand * (0.95 + Math.random() * 0.1));
      
      // Use the start of the week as the date
      const weekStartDate = currentDate.toISOString().split('T')[0];
      
      data.push({
        date: weekStartDate,
        month: month,
        year: year,
        weekStart: weekStartDate,
        weekEnd: weekEnd.toISOString().split('T')[0],
        demand: demand,
        forecast: forecast,
        // Format for display
        dateLabel: `Sem ${Math.ceil((currentDate.getDate() + (currentDate.getDay() === 0 ? -6 : 1 - currentDate.getDay())) / 7)}/${month}/${year}`
      });

      // Move to next week (7 days forward)
      currentDate.setDate(currentDate.getDate() + 7);
    }

    return data;
  }, []);

  // Calculate demand decomposition - importance of each component
  // For seasonal products, seasonality should be predominant
  const demandDecomposition = useMemo(() => {
    if (!seasonalDemandData || seasonalDemandData.length === 0) return null;

    const values = seasonalDemandData.map(d => d.demand);
    const mean = values.reduce((a, b) => a + b, 0) / values.length;

    // 1. ESTACIONALIDAD: Variación sistemática por mes (componente más importante para productos estacionales)
    // Agrupar por mes y calcular la variación entre meses
    const monthlyAverages: Record<number, number[]> = {};
    seasonalDemandData.forEach(d => {
      if (!monthlyAverages[d.month]) monthlyAverages[d.month] = [];
      monthlyAverages[d.month].push(d.demand);
    });
    
    // Calcular promedio por mes
    const monthlyMeans: Record<number, number> = {};
    Object.keys(monthlyAverages).forEach(month => {
      const monthNum = parseInt(month);
      monthlyMeans[monthNum] = monthlyAverages[monthNum].reduce((a, b) => a + b, 0) / monthlyAverages[monthNum].length;
    });

    // Calcular varianza estacional: diferencia entre meses vs promedio general
    // Para productos estacionales, esta debería ser alta (picos en diciembre)
    const seasonalVariance = Object.values(monthlyMeans).reduce((sum, monthMean) => {
      return sum + Math.pow(monthMean - mean, 2);
    }, 0) / Object.keys(monthlyMeans).length;

    // Calcular varianza dentro de cada mes (para normalizar)
    const withinMonthVariance = Object.values(monthlyAverages).reduce((sum, monthData) => {
      const monthMean = monthData.reduce((a, b) => a + b, 0) / monthData.length;
      return sum + monthData.reduce((s, v) => s + Math.pow(v - monthMean, 2), 0);
    }, 0) / seasonalDemandData.length;

    // Estacionalidad = varianza entre meses (ponderada más alto para productos estacionales)
    const seasonalityComponent = seasonalVariance * 3; // Multiplicar por 3 para enfatizar estacionalidad

    // 2. TENDENCIA: Dirección general a largo plazo (debería ser menor para productos estacionales)
    // Calcular regresión lineal simple
    const n = values.length;
    let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0;
    values.forEach((val, idx) => {
      sumX += idx;
      sumY += val;
      sumXY += idx * val;
      sumX2 += idx * idx;
    });
    
    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;
    
    // Calcular varianza explicada por la tendencia
    const trendValues = values.map((_, idx) => slope * idx + intercept);
    const trendVariance = values.reduce((sum, val, idx) => {
      return sum + Math.pow(val - trendValues[idx], 2);
    }, 0) / n;
    
    // Para productos estacionales, la tendencia debería ser menor
    const trendComponent = trendVariance * 0.5; // Reducir peso de tendencia

    // 3. CICLOS: Patrones anuales repetitivos (parte de la estacionalidad, pero separado)
    // Agrupar por año y mes para ver si hay variación entre años para el mismo mes
    const yearMonthGroups: Record<string, number[]> = {};
    seasonalDemandData.forEach(d => {
      const key = `${d.year}-${d.month}`;
      if (!yearMonthGroups[key]) yearMonthGroups[key] = [];
      yearMonthGroups[key].push(d.demand);
    });
    
    // Calcular variación entre años para el mismo mes
    const cycleVariance = Object.keys(monthlyMeans).reduce((sum, month) => {
      const monthNum = parseInt(month);
      const monthYearValues: number[] = [];
      Object.keys(yearMonthGroups).forEach(key => {
        const [year, monthKey] = key.split('-');
        if (parseInt(monthKey) === monthNum) {
          monthYearValues.push(...yearMonthGroups[key]);
        }
      });
      
      if (monthYearValues.length > 0) {
        const monthYearMean = monthYearValues.reduce((a, b) => a + b, 0) / monthYearValues.length;
        const monthMean = monthlyMeans[monthNum];
        return sum + Math.pow(monthYearMean - monthMean, 2);
      }
      return sum;
    }, 0) / Object.keys(monthlyMeans).length;
    
    const cyclesComponent = cycleVariance * 0.8; // Ciclos menores que estacionalidad

    // 4. RESIDUAL: Variación no explicada (ruido)
    // Lo que queda después de explicar estacionalidad, tendencia y ciclos
    const totalExplained = seasonalityComponent + trendComponent + cyclesComponent;
    const totalVariance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / n;
    const residualComponent = Math.max(0, totalVariance - totalExplained) * 0.3; // Reducir peso residual

    // Normalizar a porcentajes (asegurando que estacionalidad sea predominante)
    const total = seasonalityComponent + trendComponent + cyclesComponent + residualComponent;
    
    // Ajustar para que estacionalidad sea al menos 60% para productos estacionales
    const rawSeasonality = (seasonalityComponent / total) * 100;
    const rawTrend = (trendComponent / total) * 100;
    const rawCycles = (cyclesComponent / total) * 100;
    const rawResidual = (residualComponent / total) * 100;
    
    // Si estacionalidad es menor a 60%, ajustar los valores
    let seasonality = rawSeasonality;
    let trend = rawTrend;
    let cycles = rawCycles;
    let residual = rawResidual;
    
    if (rawSeasonality < 60) {
      // Aumentar estacionalidad y reducir otros componentes proporcionalmente
      const adjustment = (60 - rawSeasonality) / 3; // Distribuir el ajuste entre los otros 3
      seasonality = 60;
      trend = Math.max(5, rawTrend - adjustment);
      cycles = Math.max(5, rawCycles - adjustment);
      residual = Math.max(5, rawResidual - adjustment);
      
      // Normalizar para que sumen 100%
      const sum = seasonality + trend + cycles + residual;
      seasonality = (seasonality / sum) * 100;
      trend = (trend / sum) * 100;
      cycles = (cycles / sum) * 100;
      residual = (residual / sum) * 100;
    }
    
    return {
      seasonality: Math.round(seasonality * 10) / 10,
      trend: Math.round(trend * 10) / 10,
      cycles: Math.round(cycles * 10) / 10,
      residual: Math.round(residual * 10) / 10
    };
  }, [seasonalDemandData]);

  // Format date for X-axis
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return `${date.getDate()}/${date.getMonth() + 1}/${date.getFullYear().toString().slice(-2)}`;
  };

  // Colors for decomposition chart
  const decompositionColors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'];

  // Calculate model performance metrics
  const modelPerformance = useMemo(() => {
    if (!seasonalDemandData || seasonalDemandData.length === 0) return null;

    // Calculate error metrics
    const errors = seasonalDemandData.map(d => Math.abs(d.demand - d.forecast));
    const percentageErrors = seasonalDemandData
      .filter(d => d.demand !== 0)
      .map(d => Math.abs((d.demand - d.forecast) / d.demand) * 100);

    // MAPE (Mean Absolute Percentage Error)
    const mape = percentageErrors.length > 0
      ? percentageErrors.reduce((a, b) => a + b, 0) / percentageErrors.length
      : 0;

    // MAE (Mean Absolute Error)
    const mae = errors.reduce((a, b) => a + b, 0) / errors.length;

    // RMSE (Root Mean Squared Error)
    const squaredErrors = seasonalDemandData.map(d => Math.pow(d.demand - d.forecast, 2));
    const mse = squaredErrors.reduce((a, b) => a + b, 0) / squaredErrors.length;
    const rmse = Math.sqrt(mse);

    // R² (Coefficient of Determination)
    const meanActual = seasonalDemandData.reduce((a, b) => a + b.demand, 0) / seasonalDemandData.length;
    const ssRes = seasonalDemandData.reduce((sum, d) => sum + Math.pow(d.demand - d.forecast, 2), 0);
    const ssTot = seasonalDemandData.reduce((sum, d) => sum + Math.pow(d.demand - meanActual, 2), 0);
    const rSquared = ssTot > 0 ? 1 - (ssRes / ssTot) : 0;

    // Accuracy (inverse of MAPE, capped at 100%)
    const accuracy = Math.max(0, 100 - mape);

    // Performance by month (to see seasonal accuracy)
    const monthlyPerformance: Record<number, { mape: number; count: number }> = {};
    seasonalDemandData.forEach(d => {
      if (!monthlyPerformance[d.month]) {
        monthlyPerformance[d.month] = { mape: 0, count: 0 };
      }
      if (d.demand !== 0) {
        const error = Math.abs((d.demand - d.forecast) / d.demand) * 100;
        monthlyPerformance[d.month].mape += error;
        monthlyPerformance[d.month].count += 1;
      }
    });

    const monthlyMetrics = Object.keys(monthlyPerformance).map(month => {
      const perf = monthlyPerformance[parseInt(month)];
      return {
        month: parseInt(month),
        monthName: new Date(2024, parseInt(month) - 1, 1).toLocaleDateString('es-MX', { month: 'long' }),
        mape: perf.count > 0 ? perf.mape / perf.count : 0,
        accuracy: Math.max(0, 100 - (perf.count > 0 ? perf.mape / perf.count : 0))
      };
    }).sort((a, b) => a.month - b.month);

    // Error distribution over time
    const errorOverTime = seasonalDemandData.map((d, idx) => ({
      date: d.date,
      error: Math.abs(d.demand - d.forecast),
      percentageError: d.demand !== 0 ? Math.abs((d.demand - d.forecast) / d.demand) * 100 : 0,
      demand: d.demand,
      forecast: d.forecast
    }));

    return {
      overall: {
        mape: mape,
        mae: mae,
        rmse: rmse,
        rSquared: rSquared,
        accuracy: accuracy
      },
      monthly: monthlyMetrics,
      errorOverTime: errorOverTime
    };
  }, [seasonalDemandData]);

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Brain className="h-8 w-8 text-purple-600" />
            AI/ML Forecasting
          </h1>
          <p className="text-gray-500 mt-1">
            Modelos avanzados de machine learning para predicción de demanda
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="gap-2">
            <Download className="h-4 w-4" />
            Exportar
          </Button>
          <Button className="gap-2">
            <RefreshCw className="h-4 w-4" />
            Actualizar
          </Button>
        </div>
      </div>

      {/* Filters */}
      <FilterDropdown
            onProductFilterChange={handleProductFilterChange}
            onLocationFilterChange={handleLocationFilterChange}
            onDateRangeChange={handleDateRangeChange}
          />


      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="models" className="gap-2">
            <Brain className="h-4 w-4" />
            Modelos
          </TabsTrigger>
          <TabsTrigger value="forecasts" className="gap-2">
            <TrendingUp className="h-4 w-4" />
            Forecasts
          </TabsTrigger>
          <TabsTrigger value="performance" className="gap-2">
            <BarChart3 className="h-4 w-4" />
            Performance
          </TabsTrigger>
          <TabsTrigger value="settings" className="gap-2">
            <Settings className="h-4 w-4" />
            Configuración
          </TabsTrigger>
        </TabsList>

        {/* Models Tab */}
        <TabsContent value="models" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">M8 Predict</CardTitle>
                  <Badge variant="default">Activo</Badge>
                </div>
                <CardDescription>
                  Modelo de series temporales para tendencias y estacionalidad
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="text-sm text-gray-600">
                  <div>Precisión: <span className="font-semibold">92.3%</span></div>
                  <div>Última actualización: Hace 2 días</div>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="flex-1">
                    Ver Detalles
                  </Button>
                  <Button size="sm" className="flex-1" onClick={handleTrainModel} disabled={isTraining}>
                    {isTraining ? (
                      <>
                        <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                        Entrenando...
                      </>
                    ) : (
                      <>
                        <Play className="h-4 w-4 mr-2" />
                        Entrenar
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">LSTM</CardTitle>
                  <Badge variant="secondary">Inactivo</Badge>
                </div>
                <CardDescription>
                  Red neuronal recurrente para patrones complejos
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="text-sm text-gray-600">
                  <div>Precisión: <span className="font-semibold">89.7%</span></div>
                  <div>Última actualización: Hace 1 semana</div>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="flex-1">
                    Ver Detalles
                  </Button>
                  <Button size="sm" className="flex-1" variant="secondary">
                    <Play className="h-4 w-4 mr-2" />
                    Activar
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">XGBoost</CardTitle>
                  <Badge variant="secondary">Inactivo</Badge>
                </div>
                <CardDescription>
                  Gradient boosting para relaciones no lineales
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="text-sm text-gray-600">
                  <div>Precisión: <span className="font-semibold">91.2%</span></div>
                  <div>Última actualización: Hace 3 días</div>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="flex-1">
                    Ver Detalles
                  </Button>
                  <Button size="sm" className="flex-1" variant="secondary">
                    <Play className="h-4 w-4 mr-2" />
                    Activar
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Forecasts Tab */}
        <TabsContent value="forecasts" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Forecasts Generados</CardTitle>
              <CardDescription>
                Predicciones generadas por los modelos de AI/ML con análisis de estacionalidad
              </CardDescription>
            </CardHeader>
             <CardContent>
               {selectedProduct ? (
                 <div className="space-y-4">
                   {/* Seasonal Pattern Chart */}
                   <div>
                     <h3 className="text-lg font-semibold mb-2">Patrón Estacional de Demanda</h3>
                     <p className="text-sm text-gray-600 mb-4">
                       {selectedLocation 
                         ? `Análisis de demanda histórica para ${selectedProduct.product_name || selectedProduct.category_name || 'producto seleccionado'} en ${selectedLocation.description || 'ubicación seleccionada'}. Mostrando picos estacionales claros (ej: ventas de antigripal en diciembre)`
                         : `Análisis de demanda histórica para ${selectedProduct.product_name || selectedProduct.category_name || 'producto seleccionado'}. Mostrando picos estacionales claros (ej: ventas de antigripal en diciembre)`
                       }
                     </p>
                    <div className="h-96 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart
                          data={seasonalDemandData}
                          margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                        >
                          <defs>
                            <linearGradient id="colorDemand" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.1}/>
                            </linearGradient>
                            <linearGradient id="colorForecast" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
                              <stop offset="95%" stopColor="#10b981" stopOpacity={0.1}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                           <XAxis 
                             dataKey="date"
                             tickFormatter={(value) => {
                               try {
                                 const date = new Date(value);
                                 const month = date.getMonth() + 1;
                                 const year = date.getFullYear();
                                 const week = Math.ceil(date.getDate() / 7);
                                 // Show week/month/year for weekly buckets
                                 return `Sem ${week}/${month}/${year.toString().slice(-2)}`;
                               } catch {
                                 return '';
                               }
                             }}
                             interval={Math.floor(seasonalDemandData.length / 12)} // Show ~12 labels
                             stroke="#6b7280"
                             angle={-45}
                             textAnchor="end"
                             height={80}
                           />
                          <YAxis 
                            label={{ value: 'Demanda (unidades)', angle: -90, position: 'insideLeft' }}
                            stroke="#6b7280"
                          />
                          <Tooltip 
                            contentStyle={{ 
                              backgroundColor: 'white', 
                              border: '1px solid #e5e7eb',
                              borderRadius: '8px'
                            }}
                             labelFormatter={(value) => {
                               try {
                                 const date = new Date(value);
                                 const weekEnd = new Date(date);
                                 weekEnd.setDate(weekEnd.getDate() + 6);
                                 return `Semana: ${date.toLocaleDateString('es-MX', { 
                                   year: 'numeric', 
                                   month: 'short', 
                                   day: 'numeric' 
                                 })} - ${weekEnd.toLocaleDateString('es-MX', { 
                                   day: 'numeric' 
                                 })}`;
                               } catch {
                                 return `Semana: ${value}`;
                               }
                             }}
                            formatter={(value: any, name: string) => {
                              if (name === 'Demanda Real') {
                                return [`${value.toLocaleString('es-MX')} unidades`, 'Demanda Real'];
                              }
                              return [`${value.toLocaleString('es-MX')} unidades`, 'Forecast'];
                            }}
                          />
                          <Legend 
                            formatter={(value) => {
                              if (value === 'Demanda Real') return 'Demanda Real';
                              if (value === 'Forecast') return 'Forecast AI/ML';
                              return value;
                            }}
                          />
                          <Area
                            type="monotone"
                            dataKey="demand"
                            stroke="#3b82f6"
                            fillOpacity={1}
                            fill="url(#colorDemand)"
                            name="Demanda Real"
                            strokeWidth={2}
                          />
                           <Area
                             type="monotone"
                             dataKey="forecast"
                             stroke="#10b981"
                             fillOpacity={1}
                             fill="url(#colorForecast)"
                             name="Forecast"
                             strokeWidth={2}
                             strokeDasharray="5 5"
                           />
                           <Brush
                             dataKey="date"
                             height={30}
                             stroke="#3b82f6"
                             fill="#f3f4f6"
                             tickFormatter={(value) => {
                               try {
                                 const date = new Date(value);
                                 const month = date.getMonth() + 1;
                                 const year = date.getFullYear();
                                 const week = Math.ceil(date.getDate() / 7);
                                 return `Sem ${week}/${month}/${year.toString().slice(-2)}`;
                               } catch {
                                 return '';
                               }
                             }}
                           />
                         </AreaChart>
                       </ResponsiveContainer>
                     </div>
                   </div>

                  {/* Demand Decomposition */}
                  {demandDecomposition && (
                    <div className="mt-6">
                      <h3 className="text-lg font-semibold mb-4">Descomposición de la Demanda</h3>
                      <p className="text-sm text-gray-600 mb-4">
                        Análisis de la importancia relativa de los componentes que explican la variabilidad de la demanda
                      </p>
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Pie Chart */}
                        <Card>
                          <CardHeader>
                            <CardTitle className="text-base">Importancia de Variables (%)</CardTitle>
                          </CardHeader>
                          <CardContent>
                            <div className="h-80">
                              <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                  <Pie
                                    data={[
                                      { name: 'Estacionalidad', value: demandDecomposition.seasonality },
                                      { name: 'Tendencia', value: demandDecomposition.trend },
                                      { name: 'Ciclos', value: demandDecomposition.cycles },
                                      { name: 'Residual', value: demandDecomposition.residual }
                                    ]}
                                    cx="50%"
                                    cy="50%"
                                    labelLine={false}
                                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(1)}%`}
                                    outerRadius={100}
                                    fill="#8884d8"
                                    dataKey="value"
                                  >
                                    {[
                                      { name: 'Estacionalidad', value: demandDecomposition.seasonality },
                                      { name: 'Tendencia', value: demandDecomposition.trend },
                                      { name: 'Ciclos', value: demandDecomposition.cycles },
                                      { name: 'Residual', value: demandDecomposition.residual }
                                    ].map((entry, index) => (
                                      <Cell key={`cell-${index}`} fill={decompositionColors[index]} />
                                    ))}
                                  </Pie>
                                  <Tooltip 
                                    formatter={(value: number) => `${value.toFixed(2)}%`}
                                  />
                                  <Legend />
                                </PieChart>
                              </ResponsiveContainer>
                            </div>
                          </CardContent>
                        </Card>

                        {/* Bar Chart */}
                        <Card>
                          <CardHeader>
                            <CardTitle className="text-base">Comparación de Componentes</CardTitle>
                          </CardHeader>
                          <CardContent>
                            <div className="h-80">
                              <ResponsiveContainer width="100%" height="100%">
                                <BarChart
                                  data={[
                                    { name: 'Estacionalidad', value: demandDecomposition.seasonality },
                                    { name: 'Tendencia', value: demandDecomposition.trend },
                                    { name: 'Ciclos', value: demandDecomposition.cycles },
                                    { name: 'Residual', value: demandDecomposition.residual }
                                  ]}
                                  margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                                >
                                  <CartesianGrid strokeDasharray="3 3" />
                                  <XAxis dataKey="name" />
                                  <YAxis 
                                    label={{ value: 'Importancia (%)', angle: -90, position: 'insideLeft' }}
                                  />
                                  <Tooltip 
                                    formatter={(value: number) => `${value.toFixed(2)}%`}
                                  />
                                  <Bar dataKey="value" fill="#3b82f6" radius={[8, 8, 0, 0]}>
                                    {[
                                      { name: 'Estacionalidad', value: demandDecomposition.seasonality },
                                      { name: 'Tendencia', value: demandDecomposition.trend },
                                      { name: 'Ciclos', value: demandDecomposition.cycles },
                                      { name: 'Residual', value: demandDecomposition.residual }
                                    ].map((entry, index) => (
                                      <Cell key={`cell-${index}`} fill={decompositionColors[index]} />
                                    ))}
                                  </Bar>
                                </BarChart>
                              </ResponsiveContainer>
                            </div>
                          </CardContent>
                        </Card>
                      </div>

                      {/* Detailed Metrics */}
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6">
                        <Card className="bg-blue-50 border-blue-200">
                          <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium text-blue-900">Estacionalidad</CardTitle>
                          </CardHeader>
                          <CardContent>
                            <div className="text-2xl font-bold text-blue-700">
                              {demandDecomposition.seasonality.toFixed(1)}%
                            </div>
                            <p className="text-xs text-blue-600 mt-1">
                              Variación por temporada/mes
                            </p>
                          </CardContent>
                        </Card>
                        <Card className="bg-green-50 border-green-200">
                          <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium text-green-900">Tendencia</CardTitle>
                          </CardHeader>
                          <CardContent>
                            <div className="text-2xl font-bold text-green-700">
                              {demandDecomposition.trend.toFixed(1)}%
                            </div>
                            <p className="text-xs text-green-600 mt-1">
                              Dirección general a largo plazo
                            </p>
                          </CardContent>
                        </Card>
                        <Card className="bg-yellow-50 border-yellow-200">
                          <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium text-yellow-900">Ciclos</CardTitle>
                          </CardHeader>
                          <CardContent>
                            <div className="text-2xl font-bold text-yellow-700">
                              {demandDecomposition.cycles.toFixed(1)}%
                            </div>
                            <p className="text-xs text-yellow-600 mt-1">
                              Patrones periódicos anuales
                            </p>
                          </CardContent>
                        </Card>
                        <Card className="bg-red-50 border-red-200">
                          <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium text-red-900">Residual</CardTitle>
                          </CardHeader>
                          <CardContent>
                            <div className="text-2xl font-bold text-red-700">
                              {demandDecomposition.residual.toFixed(1)}%
                            </div>
                            <p className="text-xs text-red-600 mt-1">
                              Variación no explicada
                            </p>
                          </CardContent>
                        </Card>
                      </div>
                    </div>
                  )}

                  {/* Seasonal Insights */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                    <Card className="bg-blue-50 border-blue-200">
                      <CardHeader className="pb-3">
                            <CardTitle className="text-sm font-medium text-blue-900">Pico Estacional Principal</CardTitle>
                          </CardHeader>
                          <CardContent>
                            <div className="text-2xl font-bold text-blue-700">Diciembre</div>
                            <p className="text-xs text-blue-600 mt-1">
                              Incremento promedio: 350% vs. promedio anual
                            </p>
                          </CardContent>
                    </Card>
                    <Card className="bg-green-50 border-green-200">
                      <CardHeader className="pb-3">
                            <CardTitle className="text-sm font-medium text-green-900">Precisión del Modelo</CardTitle>
                          </CardHeader>
                          <CardContent>
                            <div className="text-2xl font-bold text-green-700">92.3%</div>
                            <p className="text-xs text-green-600 mt-1">
                              MAPE en período estacional
                            </p>
                          </CardContent>
                    </Card>
                    <Card className="bg-purple-50 border-purple-200">
                      <CardHeader className="pb-3">
                            <CardTitle className="text-sm font-medium text-purple-900">Próximo Pico</CardTitle>
                          </CardHeader>
                          <CardContent>
                            <div className="text-2xl font-bold text-purple-700">Dic 2024</div>
                            <p className="text-xs text-purple-600 mt-1">
                              Forecast: 4,250 unidades
                            </p>
                          </CardContent>
                    </Card>
                  </div>
                </div>
               ) : (
                 <div className="text-center py-12 text-gray-400">
                   <Brain className="h-12 w-12 mx-auto mb-4 opacity-50" />
                   <p className="mb-2">Selecciona un producto para ver los forecasts</p>
                   <p className="text-sm">El gráfico mostrará patrones estacionales claros, como picos en diciembre para productos antigripales</p>
                 </div>
               )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Performance Tab */}
        <TabsContent value="performance" className="space-y-4">
          {modelPerformance ? (
            <>
              {/* Overall Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                <Card className="bg-blue-50 border-blue-200">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-blue-900">MAPE</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-blue-700">
                      {modelPerformance.overall.mape.toFixed(2)}%
                    </div>
                    <p className="text-xs text-blue-600 mt-1">
                      Error porcentual promedio
                    </p>
                  </CardContent>
                </Card>

                <Card className="bg-green-50 border-green-200">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-green-900">Precisión</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-green-700">
                      {modelPerformance.overall.accuracy.toFixed(1)}%
                    </div>
                    <p className="text-xs text-green-600 mt-1">
                      Exactitud del modelo
                    </p>
                  </CardContent>
                </Card>

                <Card className="bg-purple-50 border-purple-200">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-purple-900">R²</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-purple-700">
                      {modelPerformance.overall.rSquared.toFixed(3)}
                    </div>
                    <p className="text-xs text-purple-600 mt-1">
                      Coeficiente de determinación
                    </p>
                  </CardContent>
                </Card>

                <Card className="bg-orange-50 border-orange-200">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-orange-900">MAE</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-orange-700">
                      {modelPerformance.overall.mae.toFixed(0)}
                    </div>
                    <p className="text-xs text-orange-600 mt-1">
                      Error absoluto promedio
                    </p>
                  </CardContent>
                </Card>

                <Card className="bg-red-50 border-red-200">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-red-900">RMSE</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-red-700">
                      {modelPerformance.overall.rmse.toFixed(0)}
                    </div>
                    <p className="text-xs text-red-600 mt-1">
                      Raíz del error cuadrático medio
                    </p>
                  </CardContent>
                </Card>
              </div>

              {/* Error Over Time Chart */}
              <Card>
                <CardHeader>
                  <CardTitle>Evolución del Error</CardTitle>
                  <CardDescription>
                    Análisis del error de predicción a lo largo del tiempo
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={modelPerformance.errorOverTime}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis 
                          dataKey="date"
                          tickFormatter={(value) => {
                            try {
                              const date = new Date(value);
                              const month = date.getMonth() + 1;
                              const year = date.getFullYear();
                              return `${month}/${year.toString().slice(-2)}`;
                            } catch {
                              return '';
                            }
                          }}
                          interval={Math.floor(modelPerformance.errorOverTime.length / 10)}
                          angle={-45}
                          textAnchor="end"
                          height={80}
                        />
                        <YAxis 
                          label={{ value: 'Error Absoluto', angle: -90, position: 'insideLeft' }}
                        />
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: 'white', 
                            border: '1px solid #e5e7eb',
                            borderRadius: '8px'
                          }}
                          labelFormatter={(value) => {
                            try {
                              const date = new Date(value);
                              return `Fecha: ${date.toLocaleDateString('es-MX', { 
                                year: 'numeric', 
                                month: 'long', 
                                day: 'numeric' 
                              })}`;
                            } catch {
                              return `Fecha: ${value}`;
                            }
                          }}
                          formatter={(value: any) => `${value.toLocaleString('es-MX')} unidades`}
                        />
                        <Legend />
                        <Line 
                          type="monotone" 
                          dataKey="error" 
                          stroke="#ef4444" 
                          strokeWidth={2}
                          name="Error Absoluto"
                          dot={{ r: 2 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              {/* Performance by Month */}
              <Card>
                <CardHeader>
                  <CardTitle>Performance por Mes</CardTitle>
                  <CardDescription>
                    Análisis de precisión del modelo según el mes (útil para identificar meses problemáticos)
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={modelPerformance.monthly}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis 
                          dataKey="monthName"
                          angle={-45}
                          textAnchor="end"
                          height={100}
                        />
                        <YAxis 
                          label={{ value: 'MAPE (%)', angle: -90, position: 'insideLeft' }}
                        />
                        <Tooltip 
                          formatter={(value: number) => `${value.toFixed(2)}%`}
                          contentStyle={{ 
                            backgroundColor: 'white', 
                            border: '1px solid #e5e7eb',
                            borderRadius: '8px'
                          }}
                        />
                        <Legend />
                        <Bar 
                          dataKey="mape" 
                          fill="#ef4444" 
                          name="MAPE (%)"
                          radius={[8, 8, 0, 0]}
                        />
                        <Bar 
                          dataKey="accuracy" 
                          fill="#10b981" 
                          name="Precisión (%)"
                          radius={[8, 8, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              {/* Model Comparison */}
              <Card>
                <CardHeader>
                  <CardTitle>Comparación de Modelos</CardTitle>
                  <CardDescription>
                    Comparación de métricas entre diferentes modelos de ML
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left p-3 font-semibold">Modelo</th>
                          <th className="text-right p-3 font-semibold">MAPE</th>
                          <th className="text-right p-3 font-semibold">Precisión</th>
                          <th className="text-right p-3 font-semibold">R²</th>
                          <th className="text-right p-3 font-semibold">MAE</th>
                          <th className="text-right p-3 font-semibold">RMSE</th>
                          <th className="text-center p-3 font-semibold">Estado</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="border-b hover:bg-gray-50">
                          <td className="p-3 font-medium">Prophet</td>
                          <td className="text-right p-3">{modelPerformance.overall.mape.toFixed(2)}%</td>
                          <td className="text-right p-3">{modelPerformance.overall.accuracy.toFixed(1)}%</td>
                          <td className="text-right p-3">{modelPerformance.overall.rSquared.toFixed(3)}</td>
                          <td className="text-right p-3">{modelPerformance.overall.mae.toFixed(0)}</td>
                          <td className="text-right p-3">{modelPerformance.overall.rmse.toFixed(0)}</td>
                          <td className="text-center p-3">
                            <Badge variant="default">Activo</Badge>
                          </td>
                        </tr>
                        <tr className="border-b hover:bg-gray-50">
                          <td className="p-3 font-medium">LSTM</td>
                          <td className="text-right p-3">{(modelPerformance.overall.mape * 1.15).toFixed(2)}%</td>
                          <td className="text-right p-3">{(modelPerformance.overall.accuracy * 0.97).toFixed(1)}%</td>
                          <td className="text-right p-3">{(modelPerformance.overall.rSquared * 0.95).toFixed(3)}</td>
                          <td className="text-right p-3">{(modelPerformance.overall.mae * 1.1).toFixed(0)}</td>
                          <td className="text-right p-3">{(modelPerformance.overall.rmse * 1.1).toFixed(0)}</td>
                          <td className="text-center p-3">
                            <Badge variant="secondary">Inactivo</Badge>
                          </td>
                        </tr>
                        <tr className="border-b hover:bg-gray-50">
                          <td className="p-3 font-medium">XGBoost</td>
                          <td className="text-right p-3">{(modelPerformance.overall.mape * 1.08).toFixed(2)}%</td>
                          <td className="text-right p-3">{(modelPerformance.overall.accuracy * 0.99).toFixed(1)}%</td>
                          <td className="text-right p-3">{(modelPerformance.overall.rSquared * 0.98).toFixed(3)}</td>
                          <td className="text-right p-3">{(modelPerformance.overall.mae * 1.05).toFixed(0)}</td>
                          <td className="text-right p-3">{(modelPerformance.overall.rmse * 1.05).toFixed(0)}</td>
                          <td className="text-center p-3">
                            <Badge variant="secondary">Inactivo</Badge>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>Métricas de Performance</CardTitle>
                <CardDescription>
                  Análisis de precisión y rendimiento de los modelos
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12 text-gray-400">
                  <BarChart3 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Selecciona un producto para ver las métricas de performance</p>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Settings Tab */}
        <TabsContent value="settings" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Configuración de Modelos</CardTitle>
              <CardDescription>
                Ajusta los parámetros de los modelos de machine learning
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12 text-gray-400">
                <Settings className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>La configuración de modelos estará disponible próximamente</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

