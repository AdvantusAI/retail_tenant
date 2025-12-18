/**
 * OllamaSettingsDialog Component
 * UI for configuring Ollama LLM settings
 */

import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Loader2, CheckCircle, XCircle, Info } from 'lucide-react';
import { useOllamaSettings } from '@/hooks/useOllamaSettings';
import { OllamaConfig } from '@/types/chatbot';

interface OllamaSettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const AVAILABLE_MODELS = [
  { value: 'llama3.2:3b', label: 'Llama 3.2 (3B) - Rápido y eficiente (Recomendado)', size: '~2GB RAM' },
  { value: 'llama3.1:8b', label: 'Llama 3.1 (8B) - Balanceado', size: '~5GB RAM' },
  { value: 'mixtral:8x7b', label: 'Mixtral (8x7B) - Máxima calidad', size: '~26GB RAM' }
];

export function OllamaSettingsDialog({ open, onOpenChange }: OllamaSettingsDialogProps) {
  const { config, loading, testingConnection, updateConfig, testOllamaConnection } = useOllamaSettings();

  const [localConfig, setLocalConfig] = useState<OllamaConfig>(config);
  const [connectionStatus, setConnectionStatus] = useState<'idle' | 'testing' | 'success' | 'error'>('idle');

  // Update local config when props config changes
  useEffect(() => {
    setLocalConfig(config);
  }, [config]);

  const handleSave = async () => {
    const success = await updateConfig(localConfig);
    if (success) {
      onOpenChange(false);
    }
  };

  const handleTestConnection = async () => {
    setConnectionStatus('testing');
    const isConnected = await testOllamaConnection();
    setConnectionStatus(isConnected ? 'success' : 'error');

    // Reset status after 3 seconds
    setTimeout(() => {
      setConnectionStatus('idle');
    }, 3000);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Configuración de Ollama</DialogTitle>
          <DialogDescription>
            Configura la conexión con el servidor Ollama para análisis de demanda con IA.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Enable/Disable Toggle */}
          <div className="flex items-center justify-between space-x-2">
            <Label htmlFor="enabled" className="flex items-center gap-2">
              <span>Habilitar Ollama</span>
              {!localConfig.ollama_enabled && (
                <span className="text-xs text-muted-foreground">(Usará IA local básica)</span>
              )}
            </Label>
            <Switch
              id="enabled"
              checked={localConfig.ollama_enabled}
              onCheckedChange={(checked) =>
                setLocalConfig({ ...localConfig, ollama_enabled: checked })
              }
            />
          </div>

          {/* Endpoint URL */}
          <div className="space-y-2">
            <Label htmlFor="endpoint">
              Endpoint de Ollama
              <span className="text-xs text-muted-foreground ml-2">(URL del servidor)</span>
            </Label>
            <Input
              id="endpoint"
              type="text"
              placeholder="/ollama (proxy) o http://localhost:11434"
              value={localConfig.ollama_endpoint}
              onChange={(e) =>
                setLocalConfig({ ...localConfig, ollama_endpoint: e.target.value })
              }
              disabled={!localConfig.ollama_enabled}
            />
            <div className="flex items-start gap-2 text-xs text-muted-foreground">
              <Info className="h-3 w-3 mt-0.5 flex-shrink-0" />
              <span>
                Usa <code className="bg-muted px-1 rounded">/ollama</code> para el proxy local, o <code className="bg-muted px-1 rounded">http://localhost:11434</code> para conexión directa.
              </span>
            </div>
          </div>

          {/* Model Selection */}
          <div className="space-y-2">
            <Label htmlFor="model">
              Modelo LLM
              <span className="text-xs text-muted-foreground ml-2">(Tamaño vs Calidad)</span>
            </Label>
            <Select
              value={localConfig.ollama_model}
              onValueChange={(value) =>
                setLocalConfig({ ...localConfig, ollama_model: value })
              }
              disabled={!localConfig.ollama_enabled}
            >
              <SelectTrigger id="model">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {AVAILABLE_MODELS.map((model) => (
                  <SelectItem key={model.value} value={model.value}>
                    <div className="flex flex-col items-start">
                      <span>{model.label}</span>
                      <span className="text-xs text-muted-foreground">{model.size}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Temperature Slider */}
          <div className="space-y-2">
            <Label htmlFor="temperature">
              Temperatura: {localConfig.ollama_temperature}
              <span className="text-xs text-muted-foreground ml-2">
                (Creatividad: 0=preciso, 1=creativo)
              </span>
            </Label>
            <input
              id="temperature"
              type="range"
              min="0"
              max="1"
              step="0.1"
              value={localConfig.ollama_temperature}
              onChange={(e) =>
                setLocalConfig({
                  ...localConfig,
                  ollama_temperature: parseFloat(e.target.value)
                })
              }
              disabled={!localConfig.ollama_enabled}
              className="w-full"
            />
          </div>

          {/* Connection Test */}
          <div className="pt-2">
            <Button
              variant="outline"
              onClick={handleTestConnection}
              disabled={!localConfig.ollama_enabled || testingConnection}
              className="w-full"
            >
              {connectionStatus === 'testing' && (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Probando conexión...
                </>
              )}
              {connectionStatus === 'success' && (
                <>
                  <CheckCircle className="mr-2 h-4 w-4 text-green-600" />
                  Conexión exitosa
                </>
              )}
              {connectionStatus === 'error' && (
                <>
                  <XCircle className="mr-2 h-4 w-4 text-red-600" />
                  Error de conexión
                </>
              )}
              {connectionStatus === 'idle' && 'Probar conexión'}
            </Button>
            {connectionStatus === 'error' && (
              <p className="text-xs text-muted-foreground mt-2">
                Asegúrate de que Ollama esté corriendo. Ejecuta: <code className="bg-muted px-1 py-0.5 rounded">ollama serve</code>
              </p>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button onClick={handleSave} disabled={loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Guardar configuración
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
