/**
 * Prompt Classification Service
 * Classifies user input into one of 10 specialized demand planning prompt types
 * Uses keyword matching with support for Spanish and English
 */

import { PromptType, PromptClassificationResult } from '@/types/chatbot';

// Keyword dictionaries for each prompt type (Spanish and English)
const KEYWORD_PATTERNS: Record<PromptType, string[]> = {
  [PromptType.DEMAND_SPIKE_ANALYSIS]: [
    'analizar picos',
    'analizar caídas',
    'pico de demanda',
    'caída de demanda',
    'spike',
    'drop',
    'anomalía',
    'anomaly',
    'variación anormal',
    'cambio repentino',
    'sudden change',
    'por qué subió',
    'por qué bajó',
    'explicar aumento',
    'explicar disminución'
  ],

  [PromptType.DATA_CLEANING]: [
    'limpiar datos',
    'clean data',
    'outlier',
    'valor atípico',
    'datos faltantes',
    'missing data',
    'valores sospechosos',
    'suspicious values',
    'corregir datos',
    'fix data',
    'estandarizar',
    'standardize',
    'normalizar',
    'normalize'
  ],

  [PromptType.FORECAST_BIAS_DETECTION]: [
    'sesgo',
    'bias',
    'sistemático',
    'systematic',
    'sobre-pronóstico',
    'sub-pronóstico',
    'over-forecast',
    'under-forecast',
    'error sistemático',
    'desviación consistente',
    'consistent deviation',
    'precisión del pronóstico',
    'forecast accuracy'
  ],

  [PromptType.SKU_SEGMENTATION]: [
    'segmentar',
    'segment',
    'ABC',
    'XYZ',
    'clasificar',
    'classify',
    'categorizar',
    'categorize',
    'agrupar skus',
    'group skus',
    'pareto',
    'volatilidad',
    'volatility'
  ],

  [PromptType.FORECAST_IMPROVEMENT]: [
    'mejorar pronóstico',
    'improve forecast',
    'ajustar pronóstico',
    'adjust forecast',
    'optimizar pronóstico',
    'optimize forecast',
    'refinar',
    'refine',
    'calibrar',
    'calibrate',
    'sugerencias para pronóstico',
    'forecast suggestions'
  ],

  [PromptType.BUSINESS_STORYTELLING]: [
    'historia',
    'story',
    'narrativa',
    'narrative',
    'explicar',
    'explain',
    'comunicar',
    'communicate',
    'presentación',
    'presentation',
    'reporte ejecutivo',
    'executive report',
    'contar',
    'tell',
    'resumen para',
    'summary for'
  ],

  [PromptType.SALES_INPUT_VALIDATION]: [
    'validar input',
    'validate input',
    'ventas',
    'sales',
    'commercial input',
    'input comercial',
    'assumptions',
    'supuestos',
    'revisar input',
    'review input',
    'evaluar input',
    'evaluate input'
  ],

  [PromptType.DEMAND_SCENARIOS]: [
    'escenario',
    'scenario',
    'what-if',
    'qué pasaría si',
    'simular',
    'simulate',
    'mejor caso',
    'peor caso',
    'best case',
    'worst case',
    'caso base',
    'base case',
    'proyección',
    'projection'
  ],

  [PromptType.DEMAND_REVIEW_SLIDES]: [
    'slides',
    'presentación',
    'presentation',
    'agenda',
    'review',
    'revisión de demanda',
    'demand review',
    'crear slides',
    'create slides',
    'preparar presentación',
    'prepare presentation',
    'reunión',
    'meeting'
  ],

  [PromptType.FORECAST_ERROR_DIAGNOSIS]: [
    'diagnóstico',
    'diagnosis',
    'errores',
    'errors',
    'causa raíz',
    'root cause',
    'por qué falló',
    'why failed',
    'analizar errores',
    'analyze errors',
    'breakdown',
    'desglose',
    'MAPE',
    'MAE',
    'RMSE'
  ],

  [PromptType.GENERAL_QUESTION]: []
};

/**
 * Classify user input into a prompt type
 * @param userInput - The message from the user
 * @returns Classification result with type, confidence, and matched keywords
 */
export function classifyPrompt(userInput: string): PromptClassificationResult {
  const normalizedInput = userInput.toLowerCase().trim();

  // Track scores for each prompt type
  const scores: Record<PromptType, number> = {
    [PromptType.DEMAND_SPIKE_ANALYSIS]: 0,
    [PromptType.DATA_CLEANING]: 0,
    [PromptType.FORECAST_BIAS_DETECTION]: 0,
    [PromptType.SKU_SEGMENTATION]: 0,
    [PromptType.FORECAST_IMPROVEMENT]: 0,
    [PromptType.BUSINESS_STORYTELLING]: 0,
    [PromptType.SALES_INPUT_VALIDATION]: 0,
    [PromptType.DEMAND_SCENARIOS]: 0,
    [PromptType.DEMAND_REVIEW_SLIDES]: 0,
    [PromptType.FORECAST_ERROR_DIAGNOSIS]: 0,
    [PromptType.GENERAL_QUESTION]: 0
  };

  const matchedKeywords: string[] = [];

  // Score each prompt type based on keyword matches
  for (const [promptType, keywords] of Object.entries(KEYWORD_PATTERNS)) {
    for (const keyword of keywords) {
      if (normalizedInput.includes(keyword.toLowerCase())) {
        scores[promptType as PromptType] += 1;
        matchedKeywords.push(keyword);
      }
    }
  }

  // Find the highest scoring prompt type
  let maxScore = 0;
  let bestType: PromptType = PromptType.GENERAL_QUESTION;

  for (const [type, score] of Object.entries(scores)) {
    if (score > maxScore) {
      maxScore = score;
      bestType = type as PromptType;
    }
  }

  // Calculate confidence (0-1 scale)
  // If no keywords match, confidence is 0
  // If 1 keyword matches, confidence is 0.5
  // If 2+ keywords match, confidence is 0.8+
  let confidence = 0;
  if (maxScore === 0) {
    confidence = 0;
    bestType = PromptType.GENERAL_QUESTION;
  } else if (maxScore === 1) {
    confidence = 0.5;
  } else if (maxScore === 2) {
    confidence = 0.7;
  } else {
    confidence = Math.min(0.95, 0.7 + (maxScore - 2) * 0.1);
  }

  return {
    type: bestType,
    confidence,
    keywords: matchedKeywords
  };
}

/**
 * Get a human-readable description of a prompt type
 */
export function getPromptTypeDescription(type: PromptType): string {
  const descriptions: Record<PromptType, string> = {
    [PromptType.DEMAND_SPIKE_ANALYSIS]: 'Análisis de picos y caídas de demanda',
    [PromptType.DATA_CLEANING]: 'Limpieza de datos',
    [PromptType.FORECAST_BIAS_DETECTION]: 'Detección de sesgos en pronósticos',
    [PromptType.SKU_SEGMENTATION]: 'Segmentación de SKUs (ABC-XYZ)',
    [PromptType.FORECAST_IMPROVEMENT]: 'Mejora de pronósticos',
    [PromptType.BUSINESS_STORYTELLING]: 'Traducción a narrativa de negocio',
    [PromptType.SALES_INPUT_VALIDATION]: 'Validación de input de ventas',
    [PromptType.DEMAND_SCENARIOS]: 'Escenarios what-if',
    [PromptType.DEMAND_REVIEW_SLIDES]: 'Preparación de slides para revisión',
    [PromptType.FORECAST_ERROR_DIAGNOSIS]: 'Diagnóstico de errores de pronóstico',
    [PromptType.GENERAL_QUESTION]: 'Pregunta general'
  };

  return descriptions[type];
}

/**
 * Check if a prompt type requires database data
 */
export function requiresDataFetch(type: PromptType): boolean {
  // All prompt types except GENERAL_QUESTION require data
  return type !== PromptType.GENERAL_QUESTION;
}
