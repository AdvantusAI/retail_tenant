import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Info, Download, ArrowLeft, Plus, Edit, Trash2, Package } from 'lucide-react';
import { toast } from 'sonner';
import { AgGridReact } from 'ag-grid-react';
import { ColDef, GridReadyEvent, ICellRendererParams } from 'ag-grid-community';
import { commonAgGridConfig, agGridContainerStyles } from '../lib/ag-grid-config';
import { supabase } from '@/integrations/supabase/client';
import { useNavigate } from 'react-router-dom';
import { myTheme } from '@/styles/ag-grid-theme-m8.js';

interface SellInRow {
  // From time_series
  id: number;
  series_id: string;
  product_id: string | null;
  location_node_id: string | null;
  location_node_name: string | null; // From supply_network_nodes join
  customer_node_id: string | null;
  customer_node_name: string | null; // From supply_network_nodes join
  aggregation_level: string;
  frequency: string;
  measure_type: string;
  time_level: string;
  created_at: string;
  updated_at: string;
  // From time_series_data
  data_id: number;
  period_date: string;
  time_period: string;
  value: number;
  original_value: number | null;
  is_outlier: boolean | null;
  is_adjusted: boolean | null;
  is_imputed: boolean | null;
  is_promotion: boolean | null;
  is_holiday: boolean | null;
  source: string | null;
  version: string | null;
}

interface SellOutRow {
  // From time_series_out
  id: number;
  series_id: string;
  product_id: string | null;
  location_node_id: string | null;
  customer_node_id: string | null;
  aggregation_level: string;
  frequency: string;
  measure_type: string;
  time_level: string;
  created_at: string;
  updated_at: string;
  // From time_series_data_out
  data_id: number;
  period_date: string;
  time_period: string;
  value: number;
  original_value: number | null;
  is_outlier: boolean | null;
  is_adjusted: boolean | null;
  is_imputed: boolean | null;
  is_promotion: boolean | null;
  is_holiday: boolean | null;
  source: string | null;
  version: string | null;
}

const TransaccionesVentas: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('sell-in');
  const [sellInData, setSellInData] = useState<SellInRow[]>([]);
  const [sellOutData, setSellOutData] = useState<SellOutRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingRow, setEditingRow] = useState<SellInRow | SellOutRow | null>(null);
  const [formData, setFormData] = useState({
    product_id: '',
    location_node_id: '',
    customer_node_id: '',
    period_date: '',
    time_period: '',
    value: '',
    original_value: '',
    aggregation_level: 'product_location_customer',
    frequency: 'daily',
    measure_type: 'quantity',
    time_level: 'day',
    is_outlier: false,
    is_adjusted: false,
    is_imputed: false,
    is_promotion: false,
    is_holiday: false,
    source: '',
    version: '',
  });

  useEffect(() => {
    if (activeTab === 'sell-in') {
      fetchSellInData();
    } else {
      fetchSellOutData();
    }
  }, [activeTab]);

  const fetchSellInData = async () => {
    setLoading(true);
    try {
      // Query: select * from m8_schema.time_series ts 
      // inner join m8_schema.time_series_data tsd on (tsd.series_id = ts.id)
      // inner join m8_schema.supply_network_nodes snn1 on (snn1.id = ts.location_node_id)
      // inner join m8_schema.supply_network_nodes snn2 on (snn2.id = ts.customer_node_id)
      // Fetch time_series_data with the relationship and join with supply_network_nodes for both location and customer
      const { data: timeSeriesData, error: tsError } = await (supabase as any)
        .schema('m8_schema')
        .from('time_series_data')
        .select(`
          *,
          time_series:time_series!time_series_data_series_id_fkey (
            id,
            series_id,
            product_id,
            location_node_id,
            customer_node_id,
            aggregation_level,
            frequency,
            measure_type,
            time_level,
            created_at,
            updated_at,
            location_node:supply_network_nodes!time_series_location_node_id_fkey (
              id,
              node_name
            ),
            customer_node:supply_network_nodes!time_series_customer_node_id_fkey (
              id,
              node_name
            )
          )
        `)
        .order('period_date', { ascending: false });

      if (tsError) throw tsError;

      // Flatten the nested structure
      const flattenedData: SellInRow[] = [];
      (timeSeriesData || []).forEach((tsd: any) => {
        const ts = tsd.time_series;
        if (ts) {
          const locationNode = Array.isArray(ts.location_node) 
            ? ts.location_node[0] 
            : ts.location_node;
          const customerNode = Array.isArray(ts.customer_node) 
            ? ts.customer_node[0] 
            : ts.customer_node;
          flattenedData.push({
            id: ts.id,
            series_id: ts.series_id,
            product_id: ts.product_id,
            location_node_id: ts.location_node_id,
            location_node_name: locationNode?.node_name || null,
            customer_node_id: ts.customer_node_id,
            customer_node_name: customerNode?.node_name || null,
            aggregation_level: ts.aggregation_level,
            frequency: ts.frequency,
            measure_type: ts.measure_type,
            time_level: ts.time_level,
            created_at: ts.created_at,
            updated_at: ts.updated_at,
            data_id: tsd.id,
            period_date: tsd.period_date,
            time_period: tsd.time_period,
            value: tsd.value,
            original_value: tsd.original_value,
            is_outlier: tsd.is_outlier,
            is_adjusted: tsd.is_adjusted,
            is_imputed: tsd.is_imputed,
            is_promotion: tsd.is_promotion,
            is_holiday: tsd.is_holiday,
            source: tsd.source,
            version: tsd.version,
          });
        }
      });

      setSellInData(flattenedData);
    } catch (error: any) {
      console.error('Error fetching sell-in data:', error);
      // Fallback: try fetching separately and joining
      try {
        const [tsResult, tsdResult] = await Promise.all([
          (supabase as any).schema('m8_schema').from('time_series').select('*'),
          (supabase as any).schema('m8_schema').from('time_series_data').select('*')
        ]);

        if (tsResult.error) throw tsResult.error;
        if (tsdResult.error) throw tsdResult.error;

        // Fetch supply_network_nodes for location_node_id and customer_node_id mapping
        const locationNodeIds = [...new Set((tsResult.data || []).map((ts: any) => ts.location_node_id).filter(Boolean))];
        const customerNodeIds = [...new Set((tsResult.data || []).map((ts: any) => ts.customer_node_id).filter(Boolean))];
        const allNodeIds = [...new Set([...locationNodeIds, ...customerNodeIds])];
        
        const { data: allNodes } = await (supabase as any)
          .schema('m8_schema')
          .from('supply_network_nodes')
          .select('id, node_name')
          .in('id', allNodeIds);

        const nodeMap = new Map<string, string>((allNodes || []).map((node: any) => [node.id as string, node.node_name as string]));

        const tsMap = new Map((tsResult.data || []).map((ts: any) => [ts.id, ts]));
        const flattenedData: SellInRow[] = [];

        (tsdResult.data || []).forEach((tsd: any) => {
          const ts: any = tsMap.get(tsd.series_id);
          if (ts) {
            const locationNodeName = ts.location_node_id ? (nodeMap.get(ts.location_node_id as string) || null) : null;
            const customerNodeName = ts.customer_node_id ? (nodeMap.get(ts.customer_node_id as string) || null) : null;
            flattenedData.push({
              id: ts.id,
              series_id: ts.series_id,
              product_id: ts.product_id,
              location_node_id: ts.location_node_id,
              location_node_name: locationNodeName,
              customer_node_id: ts.customer_node_id,
              customer_node_name: customerNodeName,
              aggregation_level: ts.aggregation_level,
              frequency: ts.frequency,
              measure_type: ts.measure_type,
              time_level: ts.time_level,
              created_at: ts.created_at,
              updated_at: ts.updated_at,
              data_id: tsd.id,
              period_date: tsd.period_date,
              time_period: tsd.time_period,
              value: tsd.value,
              original_value: tsd.original_value,
              is_outlier: tsd.is_outlier,
              is_adjusted: tsd.is_adjusted,
              is_imputed: tsd.is_imputed,
              is_promotion: tsd.is_promotion,
              is_holiday: tsd.is_holiday,
              source: tsd.source,
              version: tsd.version,
            });
          }
        });

        setSellInData(flattenedData);
      } catch (fallbackError: any) {
        console.error('Error in fallback fetch:', fallbackError);
        toast.error('Error al cargar datos de Sell In');
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchSellOutData = async () => {
    setLoading(true);
    try {
      // Query: select * from m8_schema.time_series_out ts 
      // inner join m8_schema.time_series_data_out tsd on (tsd.series_id = ts.id)
      // Fetch time_series_data_out with the relationship
      const { data: timeSeriesData, error: tsError } = await (supabase as any)
        .schema('m8_schema')
        .from('time_series_data_out')
        .select(`
          *,
          time_series_out:time_series_out!time_series_data_out_series_id_fkey (
            id,
            series_id,
            product_id,
            location_node_id,
            customer_node_id,
            aggregation_level,
            frequency,
            measure_type,
            time_level,
            created_at,
            updated_at
          )
        `)
        .order('period_date', { ascending: false });

      if (tsError) throw tsError;

      // Flatten the nested structure
      const flattenedData: SellOutRow[] = [];
      (timeSeriesData || []).forEach((tsd: any) => {
        const ts = tsd.time_series_out;
        if (ts) {
          flattenedData.push({
            id: ts.id,
            series_id: ts.series_id,
            product_id: ts.product_id,
            location_node_id: ts.location_node_id,
            customer_node_id: ts.customer_node_id,
            aggregation_level: ts.aggregation_level,
            frequency: ts.frequency,
            measure_type: ts.measure_type,
            time_level: ts.time_level,
            created_at: ts.created_at,
            updated_at: ts.updated_at,
            data_id: tsd.id,
            period_date: tsd.period_date,
            time_period: tsd.time_period,
            value: tsd.value,
            original_value: tsd.original_value,
            is_outlier: tsd.is_outlier,
            is_adjusted: tsd.is_adjusted,
            is_imputed: tsd.is_imputed,
            is_promotion: tsd.is_promotion,
            is_holiday: tsd.is_holiday,
            source: tsd.source,
            version: tsd.version,
          });
        }
      });

      setSellOutData(flattenedData);
    } catch (error: any) {
      console.error('Error fetching sell-out data:', error);
      // Fallback: try fetching separately and joining
      try {
        const [tsResult, tsdResult] = await Promise.all([
          (supabase as any).schema('m8_schema').from('time_series_out').select('*'),
          (supabase as any).schema('m8_schema').from('time_series_data_out').select('*')
        ]);

        if (tsResult.error) throw tsResult.error;
        if (tsdResult.error) throw tsdResult.error;

        const tsMap = new Map((tsResult.data || []).map((ts: any) => [ts.id, ts]));
        const flattenedData: SellOutRow[] = [];

        (tsdResult.data || []).forEach((tsd: any) => {
          const ts: any = tsMap.get(tsd.series_id);
          if (ts) {
            flattenedData.push({
              id: ts.id,
              series_id: ts.series_id,
              product_id: ts.product_id,
              location_node_id: ts.location_node_id,
              customer_node_id: ts.customer_node_id,
              aggregation_level: ts.aggregation_level,
              frequency: ts.frequency,
              measure_type: ts.measure_type,
              time_level: ts.time_level,
              created_at: ts.created_at,
              updated_at: ts.updated_at,
              data_id: tsd.id,
              period_date: tsd.period_date,
              time_period: tsd.time_period,
              value: tsd.value,
              original_value: tsd.original_value,
              is_outlier: tsd.is_outlier,
              is_adjusted: tsd.is_adjusted,
              is_imputed: tsd.is_imputed,
              is_promotion: tsd.is_promotion,
              is_holiday: tsd.is_holiday,
              source: tsd.source,
              version: tsd.version,
            });
          }
        });

        setSellOutData(flattenedData);
      } catch (fallbackError: any) {
        console.error('Error in fallback fetch:', fallbackError);
        toast.error('Error al cargar datos de Sell Out');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleNew = () => {
    setEditingRow(null);
    resetForm();
    setIsDialogOpen(true);
  };

  const handleEdit = (row: SellInRow | SellOutRow) => {
    setEditingRow(row);
    setFormData({
      product_id: row.product_id || '',
      location_node_id: row.location_node_id || '',
      customer_node_id: row.customer_node_id || '',
      period_date: row.period_date || '',
      time_period: row.time_period || '',
      value: row.value?.toString() || '',
      original_value: row.original_value?.toString() || '',
      aggregation_level: row.aggregation_level || 'product_location_customer',
      frequency: row.frequency || 'daily',
      measure_type: row.measure_type || 'quantity',
      time_level: row.time_level || 'day',
      is_outlier: row.is_outlier || false,
      is_adjusted: row.is_adjusted || false,
      is_imputed: row.is_imputed || false,
      is_promotion: row.is_promotion || false,
      is_holiday: row.is_holiday || false,
      source: row.source || '',
      version: row.version || '',
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (row: SellInRow | SellOutRow) => {
    if (!confirm('¿Está seguro de que desea eliminar este registro?')) return;

    try {
      const isSellIn = activeTab === 'sell-in';
      const dataTable = isSellIn ? 'time_series_data' : 'time_series_data_out';
      
      const { error } = await (supabase as any)
        .schema('m8_schema')
        .from(dataTable)
        .delete()
        .eq('id', row.data_id);

      if (error) throw error;
      
      toast.success('Registro eliminado exitosamente');
      
      // Refresh data
      if (activeTab === 'sell-in') {
        fetchSellInData();
      } else {
        fetchSellOutData();
      }
    } catch (error: any) {
      console.error('Error deleting record:', error);
      toast.error(error.message || 'Error al eliminar registro');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const isSellIn = activeTab === 'sell-in';
      const seriesTable = isSellIn ? 'time_series' : 'time_series_out';
      const dataTable = isSellIn ? 'time_series_data' : 'time_series_data_out';

      if (editingRow) {
        // Update existing record
        // First update the time_series record if needed
        const seriesUpdate: any = {
          product_id: formData.product_id || null,
          location_node_id: formData.location_node_id || null,
          customer_node_id: formData.customer_node_id || null,
          aggregation_level: formData.aggregation_level,
          frequency: formData.frequency,
          measure_type: formData.measure_type,
          time_level: formData.time_level,
          updated_at: new Date().toISOString(),
        };

        const { error: seriesError } = await (supabase as any)
          .schema('m8_schema')
          .from(seriesTable)
          .update(seriesUpdate)
          .eq('id', editingRow.id);

        if (seriesError) throw seriesError;

        // Update the time_series_data record
        const dataUpdate: any = {
          period_date: formData.period_date,
          time_period: formData.time_period,
          value: parseFloat(formData.value),
          original_value: formData.original_value ? parseFloat(formData.original_value) : null,
          is_outlier: formData.is_outlier,
          is_adjusted: formData.is_adjusted,
          is_imputed: formData.is_imputed,
          is_promotion: formData.is_promotion,
          is_holiday: formData.is_holiday,
          source: formData.source || null,
          version: formData.version || null,
          updated_at: new Date().toISOString(),
        };

        const { error: dataError } = await (supabase as any)
          .schema('m8_schema')
          .from(dataTable)
          .update(dataUpdate)
          .eq('id', editingRow.data_id);

        if (dataError) throw dataError;

        toast.success('Registro actualizado exitosamente');
      } else {
        // Create new record
        // First, check if time_series exists or create it
        const seriesId = editingRow?.id || null;
        let finalSeriesId = seriesId;

        if (!seriesId) {
          // Generate series_id
          const seriesIdParts = [
            formData.product_id,
            formData.location_node_id,
            formData.customer_node_id,
            formData.frequency,
            formData.measure_type,
          ].filter(Boolean);
          const generatedSeriesId = seriesIdParts.join('_');

          // Check if series exists
          const { data: existingSeries } = await (supabase as any)
            .schema('m8_schema')
            .from(seriesTable)
            .select('id')
            .eq('series_id', generatedSeriesId)
            .single();

          if (existingSeries) {
            finalSeriesId = existingSeries.id;
          } else {
            // Create new time_series
            const newSeries: any = {
              series_id: generatedSeriesId,
              product_id: formData.product_id || null,
              location_node_id: formData.location_node_id || null,
              customer_node_id: formData.customer_node_id || null,
              aggregation_level: formData.aggregation_level,
              frequency: formData.frequency,
              measure_type: formData.measure_type,
              time_level: formData.time_level,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            };

            const { data: createdSeries, error: createSeriesError } = await (supabase as any)
              .schema('m8_schema')
              .from(seriesTable)
              .insert([newSeries])
              .select('id')
              .single();

            if (createSeriesError) throw createSeriesError;
            finalSeriesId = createdSeries.id;
          }
        }

        // Create time_series_data record
        const newData: any = {
          series_id: finalSeriesId,
          period_date: formData.period_date,
          time_period: formData.time_period,
          value: parseFloat(formData.value),
          original_value: formData.original_value ? parseFloat(formData.original_value) : null,
          is_outlier: formData.is_outlier,
          is_adjusted: formData.is_adjusted,
          is_imputed: formData.is_imputed,
          is_promotion: formData.is_promotion,
          is_holiday: formData.is_holiday,
          source: formData.source || null,
          version: formData.version || null,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };

        const { error: createDataError } = await (supabase as any)
          .schema('m8_schema')
          .from(dataTable)
          .insert([newData]);

        if (createDataError) throw createDataError;

        toast.success('Registro creado exitosamente');
      }

      setIsDialogOpen(false);
      setEditingRow(null);
      resetForm();

      // Refresh data
      if (activeTab === 'sell-in') {
        fetchSellInData();
      } else {
        fetchSellOutData();
      }
    } catch (error: any) {
      console.error('Error saving record:', error);
      toast.error(error.message || 'Error al guardar registro');
    }
  };

  const resetForm = () => {
    setFormData({
      product_id: '',
      location_node_id: '',
      customer_node_id: '',
      period_date: '',
      time_period: '',
      value: '',
      original_value: '',
      aggregation_level: 'product_location_customer',
      frequency: 'daily',
      measure_type: 'quantity',
      time_level: 'day',
      is_outlier: false,
      is_adjusted: false,
      is_imputed: false,
      is_promotion: false,
      is_holiday: false,
      source: '',
      version: '',
    });
  };

  const sellInColumnDefs: ColDef[] = useMemo(() => [
    {
      headerName: 'Acciones',
      field: 'actions',
      width: 120,
      pinned: 'left',
      sortable: false,
      filter: false,
      cellRenderer: (params: ICellRendererParams) => {
        const row = params.data as SellInRow;
        return (
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0"
              onClick={(e) => {
                e.stopPropagation();
                handleEdit(row);
              }}
            >
              <Edit className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0 text-red-600 hover:text-red-700"
              onClick={(e) => {
                e.stopPropagation();
                handleDelete(row);
              }}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        );
      },
    },
    {
      headerName: 'ID Serie',
      field: 'series_id',
      width: 150,
      sortable: true,
      filter: true,
    },
    {
      headerName: 'ID Producto',
      field: 'product_id',
      width: 150,
      sortable: true,
      filter: true,
    },
   
    {
      headerName: 'Nombre Ubicación',
      field: 'location_node_name',
      width: 200,
      sortable: true,
      filter: true,
      cellRenderer: (params: ICellRendererParams) => {
        return params.value || params.data.location_node_id || '-';
      },
    },
    {
      headerName: 'ID Cliente',
      field: 'customer_node_id',
      width: 150,
      sortable: true,
      filter: true,
    },
    {
      headerName: 'Nombre Cliente',
      field: 'customer_node_name',
      width: 200,
      sortable: true,
      filter: true,
      cellRenderer: (params: ICellRendererParams) => {
        return params.value || params.data.customer_node_id || '-';
      },
    },
    {
      headerName: 'Fecha Período',
      field: 'period_date',
      width: 150,
      sortable: true,
      filter: true,
      cellRenderer: (params: ICellRendererParams) => {
        if (!params.value) return '';
        const date = new Date(params.value);
        return date.toLocaleDateString('es-ES');
      },
    },
    {
      headerName: 'Período',
      field: 'time_period',
      width: 120,
      sortable: true,
      filter: true,
    },
    {
      headerName: 'Valor',
      field: 'value',
      width: 120,
      sortable: true,
      filter: 'agNumberColumnFilter',
      type: 'numericColumn',
      cellRenderer: (params: ICellRendererParams) => {
        return params.value !== null && params.value !== undefined 
          ? params.value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) 
          : '';
      },
    },
    {
      headerName: 'Valor Original',
      field: 'original_value',
      width: 130,
      sortable: true,
      filter: 'agNumberColumnFilter',
      type: 'numericColumn',
      cellRenderer: (params: ICellRendererParams) => {
        return params.value !== null && params.value !== undefined 
          ? params.value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) 
          : '';
      },
    },
    {
      headerName: 'Nivel Agregación',
      field: 'aggregation_level',
      width: 150,
      sortable: true,
      filter: true,
    },
    {
      headerName: 'Frecuencia',
      field: 'frequency',
      width: 120,
      sortable: true,
      filter: true,
    },
    {
      headerName: 'Tipo Medida',
      field: 'measure_type',
      width: 130,
      sortable: true,
      filter: true,
    },
    {
      headerName: 'Nivel Tiempo',
      field: 'time_level',
      width: 120,
      sortable: true,
      filter: true,
    },
    {
      headerName: 'Outlier',
      field: 'is_outlier',
      width: 100,
      sortable: true,
      filter: true,
      cellRenderer: (params: ICellRendererParams) => {
        return params.value ? 'Sí' : 'No';
      },
    },
    {
      headerName: 'Ajustado',
      field: 'is_adjusted',
      width: 100,
      sortable: true,
      filter: true,
      cellRenderer: (params: ICellRendererParams) => {
        return params.value ? 'Sí' : 'No';
      },
    },
    {
      headerName: 'Promoción',
      field: 'is_promotion',
      width: 100,
      sortable: true,
      filter: true,
      cellRenderer: (params: ICellRendererParams) => {
        return params.value ? 'Sí' : 'No';
      },
    },
    {
      headerName: 'Fuente',
      field: 'source',
      width: 120,
      sortable: true,
      filter: true,
    },
    {
      headerName: 'Versión',
      field: 'version',
      width: 100,
      sortable: true,
      filter: true,
    },
  ], []);

  const sellOutColumnDefs: ColDef[] = useMemo(() => [
    {
      headerName: 'Acciones',
      field: 'actions',
      width: 120,
      pinned: 'left',
      sortable: false,
      filter: false,
      cellRenderer: (params: ICellRendererParams) => {
        const row = params.data as SellOutRow;
        return (
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0"
              onClick={(e) => {
                e.stopPropagation();
                handleEdit(row);
              }}
            >
              <Edit className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0 text-red-600 hover:text-red-700"
              onClick={(e) => {
                e.stopPropagation();
                handleDelete(row);
              }}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        );
      },
    },
    {
      headerName: 'ID Serie',
      field: 'series_id',
      width: 150,
      sortable: true,
      filter: true,
    },
    {
      headerName: 'ID Producto',
      field: 'product_id',
      width: 150,
      sortable: true,
      filter: true,
    },
    {
      headerName: 'ID Ubicación',
      field: 'location_node_id',
      width: 150,
      sortable: true,
      filter: true,
    },
    {
      headerName: 'ID Cliente',
      field: 'customer_node_id',
      width: 150,
      sortable: true,
      filter: true,
    },
    {
      headerName: 'Fecha Período',
      field: 'period_date',
      width: 150,
      sortable: true,
      filter: true,
      cellRenderer: (params: ICellRendererParams) => {
        if (!params.value) return '';
        const date = new Date(params.value);
        return date.toLocaleDateString('es-ES');
      },
    },
    {
      headerName: 'Período',
      field: 'time_period',
      width: 120,
      sortable: true,
      filter: true,
    },
    {
      headerName: 'Valor',
      field: 'value',
      width: 120,
      sortable: true,
      filter: 'agNumberColumnFilter',
      type: 'numericColumn',
      cellRenderer: (params: ICellRendererParams) => {
        return params.value !== null && params.value !== undefined 
          ? params.value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) 
          : '';
      },
    },
    {
      headerName: 'Valor Original',
      field: 'original_value',
      width: 130,
      sortable: true,
      filter: 'agNumberColumnFilter',
      type: 'numericColumn',
      cellRenderer: (params: ICellRendererParams) => {
        return params.value !== null && params.value !== undefined 
          ? params.value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) 
          : '';
      },
    },
    {
      headerName: 'Nivel Agregación',
      field: 'aggregation_level',
      width: 150,
      sortable: true,
      filter: true,
    },
    {
      headerName: 'Frecuencia',
      field: 'frequency',
      width: 120,
      sortable: true,
      filter: true,
    },
    {
      headerName: 'Tipo Medida',
      field: 'measure_type',
      width: 130,
      sortable: true,
      filter: true,
    },
    {
      headerName: 'Nivel Tiempo',
      field: 'time_level',
      width: 120,
      sortable: true,
      filter: true,
    },
    {
      headerName: 'Outlier',
      field: 'is_outlier',
      width: 100,
      sortable: true,
      filter: true,
      cellRenderer: (params: ICellRendererParams) => {
        return params.value ? 'Sí' : 'No';
      },
    },
    {
      headerName: 'Ajustado',
      field: 'is_adjusted',
      width: 100,
      sortable: true,
      filter: true,
      cellRenderer: (params: ICellRendererParams) => {
        return params.value ? 'Sí' : 'No';
      },
    },
    {
      headerName: 'Promoción',
      field: 'is_promotion',
      width: 100,
      sortable: true,
      filter: true,
      cellRenderer: (params: ICellRendererParams) => {
        return params.value ? 'Sí' : 'No';
      },
    },
    {
      headerName: 'Fuente',
      field: 'source',
      width: 120,
      sortable: true,
      filter: true,
    },
    {
      headerName: 'Versión',
      field: 'version',
      width: 100,
      sortable: true,
      filter: true,
    },
  ], []);

  const defaultColDef = useMemo(() => ({
    resizable: true,
    sortable: true,
    filter: true,
  }), []);

  const onGridReady = (params: GridReadyEvent) => {
    // Grid ready
  };

  const handleExport = () => {
    const data = activeTab === 'sell-in' ? sellInData : sellOutData;
    const csvContent = [
      // Headers
      Object.keys(data[0] || {}).join(','),
      // Rows
      ...data.map(row => Object.values(row).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `transacciones_${activeTab}_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => navigate(-1)}
                className="h-8 w-8"
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <div>
                <h1 className="text-3xl font-bold">Transacciones de Ventas</h1>
                <p className="text-muted-foreground">
                  Visualización de datos de Sell In y Sell Out
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Info className="h-4 w-4 text-blue-500" />
                <span>
                  Mostrando {activeTab === 'sell-in' ? sellInData.length : sellOutData.length} filas de datos.
                </span>
              </div>
              <Button onClick={handleNew} className="gap-2">
                <Plus className="h-4 w-4" />
                Nuevo
              </Button>
              <Button onClick={handleExport} variant="outline" className="gap-2">
                <Download className="h-4 w-4" />
                Descargar
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList >
          <TabsTrigger value="sell-in">Sell In</TabsTrigger>
          <TabsTrigger value="sell-out">Sell Out</TabsTrigger>
        </TabsList>

        <TabsContent value="sell-in" >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                Transacciones de ventas Sell In
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                  <p>Cargando datos...</p>
                </div>
              ) : sellInData.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gray-600">No hay datos de Sell In disponibles</p>
                </div>
              ) : (
                <div style={{ height: '800px', width: '100%' }}>
                  <AgGridReact
                    theme={myTheme}
                    rowData={sellInData}
                    columnDefs={sellInColumnDefs}
                    defaultColDef={defaultColDef}
                    onGridReady={onGridReady}
                    animateRows={true}
                    pagination={true}
                    paginationPageSize={100}
                    paginationPageSizeSelector={[10, 20, 50, 100]}
                    enableRangeSelection={true}
                    suppressRowClickSelection={true}
                    enableCellTextSelection={true}
                    ensureDomOrder={true}
                    getRowClass={(params) => {
                      const classes = [];
                      if (params.node.rowIndex % 2 === 0) {
                        classes.push('ag-row-even');
                      } else {
                        classes.push('ag-row-odd');
                      }
                      return classes;
                    }}
                  />
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sell-out">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                Transacciones de ventas Sell Out
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                  <p>Cargando datos...</p>
                </div>
              ) : sellOutData.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gray-600">No hay datos de Sell Out disponibles</p>
                </div>
              ) : (
                <div style={{ height: '800px', width: '100%' }}>
                  <AgGridReact
                    theme={myTheme}
                    rowData={sellOutData}
                    columnDefs={sellOutColumnDefs}
                    defaultColDef={defaultColDef}
                    onGridReady={onGridReady}
                    animateRows={true}
                    pagination={true}
                    paginationPageSize={20}
                    paginationPageSizeSelector={[10, 20, 50, 100]}
                    enableRangeSelection={true}
                    suppressRowClickSelection={true}
                    enableCellTextSelection={true}
                    ensureDomOrder={true}
                    getRowClass={(params) => {
                      const classes = [];
                      if (params.node.rowIndex % 2 === 0) {
                        classes.push('ag-row-even');
                      } else {
                        classes.push('ag-row-odd');
                      }
                      return classes;
                    }}
                  />
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Dialog for Create/Edit */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingRow ? 'Editar Transacción' : 'Nueva Transacción'}
            </DialogTitle>
            <DialogDescription>
              {editingRow 
                ? 'Modifica la información de la transacción' 
                : 'Completa la información para crear una nueva transacción'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="product_id">ID Producto *</Label>
                <Input
                  id="product_id"
                  value={formData.product_id}
                  onChange={(e) => setFormData({ ...formData, product_id: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="location_node_id">ID Ubicación *</Label>
                <Input
                  id="location_node_id"
                  value={formData.location_node_id}
                  onChange={(e) => setFormData({ ...formData, location_node_id: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="customer_node_id">ID Cliente *</Label>
                <Input
                  id="customer_node_id"
                  value={formData.customer_node_id}
                  onChange={(e) => setFormData({ ...formData, customer_node_id: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="period_date">Fecha Período *</Label>
                <Input
                  id="period_date"
                  type="date"
                  value={formData.period_date}
                  onChange={(e) => setFormData({ ...formData, period_date: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="time_period">Período *</Label>
                <Input
                  id="time_period"
                  value={formData.time_period}
                  onChange={(e) => setFormData({ ...formData, time_period: e.target.value })}
                  placeholder="YYYY-MM-DD"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="value">Valor *</Label>
                <Input
                  id="value"
                  type="number"
                  step="0.01"
                  value={formData.value}
                  onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="original_value">Valor Original</Label>
                <Input
                  id="original_value"
                  type="number"
                  step="0.01"
                  value={formData.original_value}
                  onChange={(e) => setFormData({ ...formData, original_value: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="aggregation_level">Nivel Agregación *</Label>
                <Select
                  value={formData.aggregation_level}
                  onValueChange={(value) => setFormData({ ...formData, aggregation_level: value })}
                  required
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="product_location_customer">Producto - Ubicación - Cliente</SelectItem>
                    <SelectItem value="product_location">Producto - Ubicación</SelectItem>
                    <SelectItem value="product">Producto</SelectItem>
                    <SelectItem value="location">Ubicación</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="frequency">Frecuencia *</Label>
                <Select
                  value={formData.frequency}
                  onValueChange={(value) => setFormData({ ...formData, frequency: value })}
                  required
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="daily">Diaria</SelectItem>
                    <SelectItem value="weekly">Semanal</SelectItem>
                    <SelectItem value="monthly">Mensual</SelectItem>
                    <SelectItem value="yearly">Anual</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="measure_type">Tipo Medida *</Label>
                <Select
                  value={formData.measure_type}
                  onValueChange={(value) => setFormData({ ...formData, measure_type: value })}
                  required
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="quantity">Cantidad</SelectItem>
                    <SelectItem value="revenue">Ingresos</SelectItem>
                    <SelectItem value="units">Unidades</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="time_level">Nivel Tiempo *</Label>
                <Select
                  value={formData.time_level}
                  onValueChange={(value) => setFormData({ ...formData, time_level: value })}
                  required
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="day">Día</SelectItem>
                    <SelectItem value="week">Semana</SelectItem>
                    <SelectItem value="month">Mes</SelectItem>
                    <SelectItem value="year">Año</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="source">Fuente</Label>
                <Input
                  id="source"
                  value={formData.source}
                  onChange={(e) => setFormData({ ...formData, source: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="version">Versión</Label>
                <Input
                  id="version"
                  value={formData.version}
                  onChange={(e) => setFormData({ ...formData, version: e.target.value })}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 pt-4">
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.is_outlier}
                    onChange={(e) => setFormData({ ...formData, is_outlier: e.target.checked })}
                    className="rounded"
                  />
                  Outlier
                </Label>
              </div>
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.is_adjusted}
                    onChange={(e) => setFormData({ ...formData, is_adjusted: e.target.checked })}
                    className="rounded"
                  />
                  Ajustado
                </Label>
              </div>
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.is_imputed}
                    onChange={(e) => setFormData({ ...formData, is_imputed: e.target.checked })}
                    className="rounded"
                  />
                  Imputado
                </Label>
              </div>
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.is_promotion}
                    onChange={(e) => setFormData({ ...formData, is_promotion: e.target.checked })}
                    className="rounded"
                  />
                  Promoción
                </Label>
              </div>
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.is_holiday}
                    onChange={(e) => setFormData({ ...formData, is_holiday: e.target.checked })}
                    className="rounded"
                  />
                  Día Festivo
                </Label>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-4">
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit">
                {editingRow ? 'Actualizar' : 'Crear'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default TransaccionesVentas;

