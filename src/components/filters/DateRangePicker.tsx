import { useState } from 'react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Label } from '@/components/ui/label';
import { CalendarIcon, X } from 'lucide-react';
import { format, subDays, subMonths, startOfWeek, startOfMonth, startOfYear } from 'date-fns';
import { es } from 'date-fns/locale';

interface DateRangePickerProps {
  value?: { from: string; to: string } | null;
  onChange: (range: { from: string; to: string } | null) => void;
  placeholder?: string;
}

export function DateRangePicker({ value, onChange, placeholder }: DateRangePickerProps) {
  const [isOpen, setIsOpen] = useState(false);

  const presets = [
    {
      label: 'Hoy',
      getValue: () => ({
        from: format(new Date(), 'yyyy-MM-dd'),
        to: format(new Date(), 'yyyy-MM-dd')
      })
    },
    {
      label: 'Últimos 7 días',
      getValue: () => ({
        from: format(subDays(new Date(), 7), 'yyyy-MM-dd'),
        to: format(new Date(), 'yyyy-MM-dd')
      })
    },
    {
      label: 'Últimos 30 días',
      getValue: () => ({
        from: format(subDays(new Date(), 30), 'yyyy-MM-dd'),
        to: format(new Date(), 'yyyy-MM-dd')
      })
    },
    {
      label: 'Esta semana',
      getValue: () => ({
        from: format(startOfWeek(new Date(), { locale: es }), 'yyyy-MM-dd'),
        to: format(new Date(), 'yyyy-MM-dd')
      })
    },
    {
      label: 'Este mes',
      getValue: () => ({
        from: format(startOfMonth(new Date()), 'yyyy-MM-dd'),
        to: format(new Date(), 'yyyy-MM-dd')
      })
    },
    {
      label: 'Últimos 3 meses',
      getValue: () => ({
        from: format(subMonths(new Date(), 3), 'yyyy-MM-dd'),
        to: format(new Date(), 'yyyy-MM-dd')
      })
    },
    {
      label: 'Este año',
      getValue: () => ({
        from: format(startOfYear(new Date()), 'yyyy-MM-dd'),
        to: format(new Date(), 'yyyy-MM-dd')
      })
    }
  ];

  const displayValue = value
    ? `${format(new Date(value.from), 'dd MMM yyyy', { locale: es })} - ${format(new Date(value.to), 'dd MMM yyyy', { locale: es })}`
    : placeholder || 'Selecciona rango de fechas';

  return (
    <div className="flex gap-2 items-center">
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <Button variant="outline" className="justify-start text-left font-normal">
            <CalendarIcon className="mr-2 h-4 w-4" />
            {displayValue}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <div className="p-3 border-b">
            <Label className="text-sm font-semibold">Presets</Label>
            <div className="grid grid-cols-2 gap-2 mt-2">
              {presets.map((preset) => (
                <Button
                  key={preset.label}
                  variant="outline"
                  size="sm"
                  className="justify-start text-xs"
                  onClick={() => {
                    onChange(preset.getValue());
                    setIsOpen(false);
                  }}
                >
                  {preset.label}
                </Button>
              ))}
            </div>
          </div>

          <div className="p-3">
            <Label className="text-sm font-semibold mb-2 block">Personalizado</Label>
            <div className="space-y-2">
              <div>
                <Label className="text-xs text-gray-500">Desde</Label>
                <input
                  type="date"
                  className="w-full border rounded px-2 py-1 text-sm"
                  value={value?.from || ''}
                  onChange={(e) =>
                    onChange({
                      from: e.target.value,
                      to: value?.to || e.target.value
                    })
                  }
                />
              </div>
              <div>
                <Label className="text-xs text-gray-500">Hasta</Label>
                <input
                  type="date"
                  className="w-full border rounded px-2 py-1 text-sm"
                  value={value?.to || ''}
                  onChange={(e) =>
                    onChange({
                      from: value?.from || e.target.value,
                      to: e.target.value
                    })
                  }
                />
              </div>
            </div>
          </div>
        </PopoverContent>
      </Popover>

      {value && (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onChange(null)}
          className="h-8 px-2"
        >
          <X className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
}
