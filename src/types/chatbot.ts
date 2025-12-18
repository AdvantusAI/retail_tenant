/**
 * TypeScript types for Ollama-based chatbot integration
 */

// 10 specialized demand planning prompt types
export enum PromptType {
  DEMAND_SPIKE_ANALYSIS = 'demand_spike_analysis',
  DATA_CLEANING = 'data_cleaning',
  FORECAST_BIAS_DETECTION = 'forecast_bias_detection',
  SKU_SEGMENTATION = 'sku_segmentation',
  FORECAST_IMPROVEMENT = 'forecast_improvement',
  BUSINESS_STORYTELLING = 'business_storytelling',
  SALES_INPUT_VALIDATION = 'sales_input_validation',
  DEMAND_SCENARIOS = 'demand_scenarios',
  DEMAND_REVIEW_SLIDES = 'demand_review_slides',
  FORECAST_ERROR_DIAGNOSIS = 'forecast_error_diagnosis',
  GENERAL_QUESTION = 'general_question'
}

// Ollama configuration stored in user_preferences
export interface OllamaConfig {
  ollama_endpoint: string;
  ollama_model: string;
  ollama_enabled: boolean;
  ollama_temperature: number;
}

// Context filters passed from UI components
export interface ChatbotContext {
  productId?: string;
  locationId?: string;
  customerId?: string;
  dateFrom?: string;
  dateTo?: string;
}

// Result from prompt classification
export interface PromptClassificationResult {
  type: PromptType;
  confidence: number;
  keywords: string[];
}

// Result from data fetching service
export interface DataFetchResult {
  data: any;
  summary: string;
  sources: string[];
  recordCount: number;
}

// Quick action button configuration
export interface QuickAction {
  label: string;
  prompt: string;
  type: PromptType;
  icon?: string;
}

// Ollama API request/response types
export interface OllamaGenerateRequest {
  model: string;
  prompt: string;
  stream?: boolean;
  options?: {
    temperature?: number;
    num_predict?: number;
  };
}

export interface OllamaGenerateResponse {
  model: string;
  created_at: string;
  response: string;
  done: boolean;
  context?: number[];
  total_duration?: number;
  load_duration?: number;
  prompt_eval_count?: number;
  eval_count?: number;
  eval_duration?: number;
}

export interface OllamaModel {
  name: string;
  modified_at: string;
  size: number;
}

export interface OllamaListResponse {
  models: OllamaModel[];
}
