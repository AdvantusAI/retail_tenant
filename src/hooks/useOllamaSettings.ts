/**
 * useOllamaSettings Hook
 * Manages Ollama configuration from user_preferences table
 */

import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { OllamaConfig } from '@/types/chatbot';
import { testConnection, validateEndpoint } from '@/services/ollamaService';
import { toast } from 'sonner';

const DEFAULT_CONFIG: OllamaConfig = {
  ollama_endpoint: '/ollama', // Usa el proxy de Vite para evitar problemas de CORS
  ollama_model: 'llama3.2:3b',
  ollama_enabled: true,
  ollama_temperature: 0.7
};

export function useOllamaSettings() {
  const [config, setConfig] = useState<OllamaConfig>(DEFAULT_CONFIG);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [testingConnection, setTestingConnection] = useState(false);
  const { user } = useAuth();

  // Load config from user_preferences on mount
  useEffect(() => {
    if (user) {
      loadConfig();
    }
  }, [user]);

  /**
   * Load Ollama config from user_preferences table
   */
  const loadConfig = async () => {
    try {
      setLoading(true);
      setError(null);

      const { data, error: fetchError } = await supabase
        .schema('m8_schema')
        .from('user_preferences')
        .select('ollama_endpoint, ollama_model, ollama_enabled, ollama_temperature')
        .eq('user_id', user?.id)
        .single();

      if (fetchError) {
        // If no preferences exist yet, use defaults
        if (fetchError.code === 'PGRST116') {
          console.log('[useOllamaSettings] No user preferences found, using defaults');
          setConfig(DEFAULT_CONFIG);
          return;
        }
        throw fetchError;
      }

      if (data) {
        setConfig({
          ollama_endpoint: data.ollama_endpoint || DEFAULT_CONFIG.ollama_endpoint,
          ollama_model: data.ollama_model || DEFAULT_CONFIG.ollama_model,
          ollama_enabled: data.ollama_enabled ?? DEFAULT_CONFIG.ollama_enabled,
          ollama_temperature: data.ollama_temperature || DEFAULT_CONFIG.ollama_temperature
        });
      }
    } catch (err) {
      console.error('[useOllamaSettings] Error loading config:', err);
      setError('Failed to load Ollama settings');
      setConfig(DEFAULT_CONFIG);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Update Ollama config in user_preferences table
   */
  const updateConfig = async (newConfig: Partial<OllamaConfig>): Promise<boolean> => {
    try {
      setError(null);

      // Validate endpoint URL if provided
      if (newConfig.ollama_endpoint && !validateEndpoint(newConfig.ollama_endpoint)) {
        setError('Invalid endpoint URL format');
        toast.error('URL de endpoint inválida. Usa formato http://... o https://...');
        return false;
      }

      const updatedConfig = { ...config, ...newConfig };

      // First, check if user preferences exist
      const { data: existingPrefs, error: checkError } = await supabase
        .schema('m8_schema')
        .from('user_preferences')
        .select('id')
        .eq('user_id', user?.id)
        .single();

      if (checkError && checkError.code !== 'PGRST116') {
        throw checkError;
      }

      if (existingPrefs) {
        // Update existing preferences
        const { error: updateError } = await supabase
          .schema('m8_schema')
          .from('user_preferences')
          .update({
            ollama_endpoint: updatedConfig.ollama_endpoint,
            ollama_model: updatedConfig.ollama_model,
            ollama_enabled: updatedConfig.ollama_enabled,
            ollama_temperature: updatedConfig.ollama_temperature
          })
          .eq('user_id', user?.id);

        if (updateError) throw updateError;
      } else {
        // Insert new preferences
        const { error: insertError } = await supabase
          .schema('m8_schema')
          .from('user_preferences')
          .insert({
            user_id: user?.id,
            ollama_endpoint: updatedConfig.ollama_endpoint,
            ollama_model: updatedConfig.ollama_model,
            ollama_enabled: updatedConfig.ollama_enabled,
            ollama_temperature: updatedConfig.ollama_temperature
          });

        if (insertError) throw insertError;
      }

      setConfig(updatedConfig);
      toast.success('Configuración de Ollama guardada');
      return true;
    } catch (err) {
      console.error('[useOllamaSettings] Error updating config:', err);
      setError('Failed to update Ollama settings');
      toast.error('Error al guardar la configuración');
      return false;
    }
  };

  /**
   * Test connection to Ollama server
   */
  const testOllamaConnection = async (): Promise<boolean> => {
    try {
      setTestingConnection(true);
      setError(null);

      const isConnected = await testConnection(config.ollama_endpoint);

      if (isConnected) {
        toast.success('Conexión exitosa con Ollama');
      } else {
        toast.error('No se pudo conectar con Ollama. ¿Está corriendo el servidor?');
      }

      return isConnected;
    } catch (err) {
      console.error('[useOllamaSettings] Error testing connection:', err);
      setError('Connection test failed');
      toast.error('Error al probar la conexión');
      return false;
    } finally {
      setTestingConnection(false);
    }
  };

  /**
   * Reset config to defaults
   */
  const resetToDefaults = async (): Promise<boolean> => {
    return await updateConfig(DEFAULT_CONFIG);
  };

  return {
    config,
    loading,
    error,
    testingConnection,
    updateConfig,
    testOllamaConnection,
    resetToDefaults,
    loadConfig
  };
}
