import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { DrillDownTable } from './DrillDownTable';
import { Download, ArrowLeft, ChevronRight } from 'lucide-react';

export interface DrillDownData {
  // Original data point clicked
  dataPoint: any;

  // All data for context
  allData: any[];

  // Metric info
  metricName: string;
  metricValue: string;

  // Dimension being drilled
  dimension?: string;
  dimensionValue?: string;

  // Breadcrumb trail
  path?: Array<{ label: string; filters: any }>;
}

interface DrillDownModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  data: DrillDownData | null;
  onDrillDeeper?: (dimension: string, value: string) => void;
  onNavigateBack?: () => void;
}

export function DrillDownModal({
  open,
  onOpenChange,
  data,
  onDrillDeeper,
  onNavigateBack
}: DrillDownModalProps) {
  const [activeTab, setActiveTab] = useState<'summary' | 'details' | 'chart'>('summary');

  if (!data) return null;

  const exportToCSV = () => {
    const csvContent = convertToCSV(data.allData);
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `drill-down-${data.dimension || 'data'}-${Date.now()}.csv`;
    a.click();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] flex flex-col">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <DialogTitle className="text-2xl flex items-center gap-2">
                {data.dimension && (
                  <>
                    <span className="text-gray-400">{data.dimension}:</span>
                    <span>{data.dimensionValue}</span>
                  </>
                )}
                {!data.dimension && <span>Detalles</span>}
              </DialogTitle>
              <DialogDescription className="mt-1">
                {data.metricName}: {data.metricValue}
              </DialogDescription>
            </div>

            <div className="flex gap-2">
              {data.path && data.path.length > 0 && onNavigateBack && (
                <Button variant="outline" size="sm" onClick={onNavigateBack}>
                  <ArrowLeft className="h-4 w-4 mr-1" />
                  Volver
                </Button>
              )}
              <Button variant="outline" size="sm" onClick={exportToCSV}>
                <Download className="h-4 w-4 mr-1" />
                Exportar
              </Button>
            </div>
          </div>

          {/* Breadcrumb */}
          {data.path && data.path.length > 0 && (
            <div className="flex items-center gap-2 mt-2 text-sm text-gray-500">
              <span>Inicio</span>
              {data.path.map((item, index) => (
                <div key={index} className="flex items-center gap-2">
                  <ChevronRight className="h-4 w-4" />
                  <span>{item.label}</span>
                </div>
              ))}
            </div>
          )}
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={(v: any) => setActiveTab(v)} className="flex-1 flex flex-col">
          <TabsList>
            <TabsTrigger value="summary">Resumen</TabsTrigger>
            <TabsTrigger value="details">Datos Detallados</TabsTrigger>
          </TabsList>

          {/* Summary Tab */}
          <TabsContent value="summary" className="flex-1 space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <SummaryCard
                label="Valor Total"
                value={data.metricValue}
              />
              <SummaryCard
                label="Registros"
                value={data.allData.length.toLocaleString('es-MX')}
              />
              {data.dataPoint.product_id && (
                <SummaryCard
                  label="Producto"
                  value={data.dataPoint.product_id}
                />
              )}
              {data.dataPoint.time_bucket && (
                <SummaryCard
                  label="Período"
                  value={data.dataPoint.time_bucket}
                />
              )}
            </div>

            {/* Drill-down options */}
            {onDrillDeeper && (
              <div className="border rounded-lg p-4">
                <h3 className="font-semibold mb-3">Explorar por Dimensión</h3>
                <div className="flex flex-wrap gap-2">
                  {data.dataPoint.product_id && (
                    <Button
                      variant="outline"
                      onClick={() => onDrillDeeper('product', data.dataPoint.product_id)}
                    >
                      Ver por Producto
                    </Button>
                  )}
                  {data.dataPoint.location_node_id && (
                    <Button
                      variant="outline"
                      onClick={() => onDrillDeeper('location', data.dataPoint.location_node_id)}
                    >
                      Ver por Ubicación
                    </Button>
                  )}
                  {data.dataPoint.time_bucket && (
                    <Button
                      variant="outline"
                      onClick={() => onDrillDeeper('time', data.dataPoint.time_bucket)}
                    >
                      Ver por Período
                    </Button>
                  )}
                </div>
              </div>
            )}
          </TabsContent>

          {/* Details Tab */}
          <TabsContent value="details" className="flex-1">
            <DrillDownTable data={data.allData} />
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}

// Summary Card Component
function SummaryCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="border rounded-lg p-4">
      <div className="text-sm text-gray-500 mb-1">{label}</div>
      <div className="text-2xl font-bold">{value}</div>
    </div>
  );
}

// Helper to convert data to CSV
function convertToCSV(data: any[]): string {
  if (data.length === 0) return '';

  const headers = Object.keys(data[0]);
  const csvRows = [headers.join(',')];

  for (const row of data) {
    const values = headers.map(header => {
      const value = row[header];
      if (value === null || value === undefined) return '';
      if (typeof value === 'object') return JSON.stringify(value);
      return `"${String(value).replace(/"/g, '""')}"`;
    });
    csvRows.push(values.join(','));
  }

  return csvRows.join('\n');
}
