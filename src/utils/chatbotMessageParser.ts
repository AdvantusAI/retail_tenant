/**
 * Chatbot Message Parser
 * Extrae y parsea bloques JSON de las respuestas del chatbot para renderizar charts
 */

interface ParsedMessage {
  textContent: string;
  charts: any[];
}

/**
 * Parsea un mensaje del chatbot y extrae charts en formato JSON
 */
export function parseMessageWithCharts(content: string): ParsedMessage {
  const charts: any[] = [];
  let textContent = content;

  // Buscar bloques de código JSON con charts
  const jsonBlockRegex = /```json\n([\s\S]*?)\n```/g;
  let match;

  while ((match = jsonBlockRegex.exec(content)) !== null) {
    try {
      const jsonStr = match[1];
      const parsed = JSON.parse(jsonStr);

      // Verificar si tiene estructura de chart
      if (parsed.chart && parsed.chart.type && parsed.chart.data) {
        charts.push(parsed.chart);
        // Remover el bloque JSON del texto
        textContent = textContent.replace(match[0], '');
      }
    } catch (error) {
      console.warn('[MessageParser] Failed to parse JSON block:', error);
      // No hacer nada, dejar el bloque en el texto
    }
  }

  // Limpiar líneas vacías extras
  textContent = textContent.replace(/\n\n\n+/g, '\n\n').trim();

  return {
    textContent,
    charts
  };
}

/**
 * Valida que los datos del chart tengan el formato correcto
 */
export function validateChartData(chartData: any): boolean {
  if (!chartData) return false;
  if (!chartData.type) return false;
  if (!Array.isArray(chartData.data)) return false;
  if (chartData.data.length === 0) return false;

  const validTypes = ['bar', 'line', 'pie', 'scatter', 'horizontal-bar'];
  return validTypes.includes(chartData.type);
}

/**
 * Formatea números para display en charts
 */
export function formatChartValue(value: number, decimals: number = 1): string {
  if (value >= 1000000) {
    return `${(value / 1000000).toFixed(decimals)}M`;
  }
  if (value >= 1000) {
    return `${(value / 1000).toFixed(decimals)}K`;
  }
  return value.toFixed(decimals);
}
