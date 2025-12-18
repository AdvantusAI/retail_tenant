/**
 * Ollama Service - Handles all communication with Ollama LLM API
 * Supports streaming responses, connection testing, and model management
 */

import axios, { AxiosError } from 'axios';
import type {
  OllamaGenerateRequest,
  OllamaGenerateResponse,
  OllamaListResponse
} from '@/types/chatbot';

const DEFAULT_TIMEOUT = 30000; // 30 seconds

/**
 * Send a message to Ollama and get a complete response
 */
export async function sendMessage(
  endpoint: string,
  model: string,
  prompt: string,
  temperature: number = 0.7,
  stream: boolean = false
): Promise<string> {
  try {
    const url = `${endpoint}/api/generate`;

    const request: OllamaGenerateRequest = {
      model,
      prompt,
      stream,
      options: {
        temperature,
        num_predict: 500 // Max tokens
      }
    };

    const response = await axios.post<OllamaGenerateResponse>(url, request, {
      timeout: DEFAULT_TIMEOUT,
      headers: {
        'Content-Type': 'application/json'
      }
    });

    return response.data.response;
  } catch (error) {
    console.error('[OllamaService] Error sending message:', error);
    throw new OllamaError('Failed to send message to Ollama', error);
  }
}

/**
 * Stream responses from Ollama token by token
 * Returns an async generator that yields partial responses
 */
export async function* streamResponse(
  endpoint: string,
  model: string,
  prompt: string,
  temperature: number = 0.7
): AsyncGenerator<string, void, unknown> {
  try {
    const url = `${endpoint}/api/generate`;

    const request: OllamaGenerateRequest = {
      model,
      prompt,
      stream: true,
      options: {
        temperature,
        num_predict: 500
      }
    };

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(request),
      signal: AbortSignal.timeout(DEFAULT_TIMEOUT)
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const reader = response.body?.getReader();
    if (!reader) {
      throw new Error('Response body is not readable');
    }

    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();

      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');

      // Keep last incomplete line in buffer
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (line.trim()) {
          try {
            const json = JSON.parse(line) as OllamaGenerateResponse;
            if (json.response) {
              yield json.response;
            }
            if (json.done) {
              return;
            }
          } catch (parseError) {
            console.warn('[OllamaService] Failed to parse streaming line:', line);
          }
        }
      }
    }
  } catch (error) {
    console.error('[OllamaService] Error streaming response:', error);
    throw new OllamaError('Failed to stream response from Ollama', error);
  }
}

/**
 * Test connection to Ollama server
 * Returns true if server is reachable and responding
 */
export async function testConnection(endpoint: string): Promise<boolean> {
  try {
    const url = `${endpoint}/api/tags`;
    const response = await axios.get(url, {
      timeout: 5000 // 5 second timeout for connection test
    });
    return response.status === 200;
  } catch (error) {
    console.error('[OllamaService] Connection test failed:', error);
    return false;
  }
}

/**
 * List all available models on the Ollama server
 */
export async function listModels(endpoint: string): Promise<string[]> {
  try {
    const url = `${endpoint}/api/tags`;
    const response = await axios.get<OllamaListResponse>(url, {
      timeout: 5000
    });

    return response.data.models.map(model => model.name);
  } catch (error) {
    console.error('[OllamaService] Error listing models:', error);
    throw new OllamaError('Failed to list models from Ollama', error);
  }
}

/**
 * Format a prompt with context data and conversation history
 */
export function formatPromptWithContext(
  systemPrompt: string,
  userMessage: string,
  contextData: string,
  conversationHistory: Array<{ role: 'user' | 'assistant', content: string }>
): string {
  let prompt = systemPrompt + '\n\n';

  // Add context data
  if (contextData) {
    prompt += '## CONTEXT DATA\n\n';
    prompt += contextData + '\n\n';
  }

  // Add conversation history (last 5 messages)
  if (conversationHistory.length > 0) {
    prompt += '## CONVERSATION HISTORY\n\n';
    conversationHistory.slice(-5).forEach(msg => {
      prompt += `${msg.role === 'user' ? 'Usuario' : 'Asistente'}: ${msg.content}\n`;
    });
    prompt += '\n';
  }

  // Add current user message
  prompt += '## CURRENT QUESTION\n\n';
  prompt += `Usuario: ${userMessage}\n\n`;
  prompt += 'Asistente:';

  return prompt;
}

/**
 * Custom error class for Ollama-related errors
 */
export class OllamaError extends Error {
  public originalError?: any;

  constructor(message: string, originalError?: any) {
    super(message);
    this.name = 'OllamaError';
    this.originalError = originalError;

    // Determine specific error type
    if (axios.isAxiosError(originalError)) {
      const axiosError = originalError as AxiosError;
      if (axiosError.code === 'ECONNREFUSED') {
        this.message = 'Cannot connect to Ollama server. Is it running?';
      } else if (axiosError.code === 'ETIMEDOUT') {
        this.message = 'Ollama request timed out';
      } else if (axiosError.response?.status === 404) {
        this.message = 'Model not found on Ollama server';
      }
    }
  }
}

/**
 * Validate Ollama endpoint URL format
 */
export function validateEndpoint(endpoint: string): boolean {
  // Allow relative paths (for Vite proxy)
  if (endpoint.startsWith('/')) {
    return true;
  }

  // Validate full URLs
  try {
    const url = new URL(endpoint);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}
