/**
 * Centralized formatting utilities for NPI Launch module
 *
 * These formatters provide consistent number, currency, percentage,
 * and date formatting across all components.
 */

export interface FormatOptions {
  locale?: string;
  currency?: string;
  decimals?: number;
}

/**
 * Format a number with thousands separators
 *
 * @example
 * formatNumber(1234567) // "1,234,567"
 * formatNumber(1234567, { locale: 'es-MX' }) // "1,234,567" (depends on locale)
 */
export function formatNumber(
  num: number,
  options: Pick<FormatOptions, 'locale'> = {}
): string {
  const { locale = 'en-US' } = options;
  return new Intl.NumberFormat(locale).format(num);
}

/**
 * Format a number as currency
 *
 * @example
 * formatCurrency(1234.56) // "$1,234.56"
 * formatCurrency(1234.56, { currency: 'MXN', locale: 'es-MX' }) // "$1,234.56"
 */
export function formatCurrency(
  num: number,
  options: Pick<FormatOptions, 'locale' | 'currency'> = {}
): string {
  const { locale = 'en-US', currency = 'USD' } = options;
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
  }).format(num);
}

/**
 * Format a number as percentage
 *
 * @example
 * formatPercentage(0.1567) // "15.67%"
 * formatPercentage(0.1567, { decimals: 0 }) // "16%"
 * formatPercentage(15.67, { decimals: 1, isDecimal: false }) // "15.7%"
 */
export function formatPercentage(
  num: number,
  options: Pick<FormatOptions, 'decimals'> & { isDecimal?: boolean } = {}
): string {
  const { decimals = 2, isDecimal = true } = options;
  const value = isDecimal ? num * 100 : num;
  return `${value.toFixed(decimals)}%`;
}

/**
 * Format a date string or Date object
 *
 * @example
 * formatDate('2024-12-25') // "December 25, 2024"
 * formatDate(new Date(), { style: 'short' }) // "12/25/24"
 */
export function formatDate(
  date: string | Date,
  options: {
    locale?: string;
    style?: 'full' | 'long' | 'medium' | 'short';
  } = {}
): string {
  const { locale = 'en-US', style = 'long' } = options;
  const dateObj = typeof date === 'string' ? new Date(date) : date;

  const formatOptions: Intl.DateTimeFormatOptions = {
    full: { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' },
    long: { year: 'numeric', month: 'long', day: 'numeric' },
    medium: { year: 'numeric', month: 'short', day: 'numeric' },
    short: { year: '2-digit', month: 'numeric', day: 'numeric' },
  }[style];

  return dateObj.toLocaleDateString(locale, formatOptions);
}

/**
 * Format a relative time (e.g., "2 days ago", "in 3 months")
 *
 * @example
 * formatRelativeTime(new Date('2024-12-17'), new Date('2024-12-19')) // "2 days ago"
 */
export function formatRelativeTime(
  date: string | Date,
  baseDate: Date = new Date(),
  options: { locale?: string } = {}
): string {
  const { locale = 'en-US' } = options;
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  const diffMs = dateObj.getTime() - baseDate.getTime();
  const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));

  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });

  if (Math.abs(diffDays) < 7) {
    return rtf.format(diffDays, 'day');
  } else if (Math.abs(diffDays) < 30) {
    return rtf.format(Math.round(diffDays / 7), 'week');
  } else if (Math.abs(diffDays) < 365) {
    return rtf.format(Math.round(diffDays / 30), 'month');
  } else {
    return rtf.format(Math.round(diffDays / 365), 'year');
  }
}

/**
 * Format a compact number (e.g., "1.2K", "3.4M")
 *
 * @example
 * formatCompactNumber(1234) // "1.2K"
 * formatCompactNumber(1234567) // "1.2M"
 */
export function formatCompactNumber(
  num: number,
  options: Pick<FormatOptions, 'locale' | 'decimals'> = {}
): string {
  const { locale = 'en-US', decimals = 1 } = options;
  return new Intl.NumberFormat(locale, {
    notation: 'compact',
    compactDisplay: 'short',
    maximumFractionDigits: decimals,
  }).format(num);
}

/**
 * Format file size in bytes to human-readable format
 *
 * @example
 * formatFileSize(1024) // "1.0 KB"
 * formatFileSize(1048576) // "1.0 MB"
 */
export function formatFileSize(bytes: number, decimals = 1): string {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(decimals))} ${sizes[i]}`;
}

/**
 * Consolidated formatters object for convenience
 * Can be used with destructuring or dot notation
 *
 * @example
 * import { formatters } from './formatters';
 * const formatted = formatters.currency(1234.56);
 */
export const formatters = {
  number: formatNumber,
  currency: formatCurrency,
  percentage: formatPercentage,
  date: formatDate,
  relativeTime: formatRelativeTime,
  compact: formatCompactNumber,
  fileSize: formatFileSize,
} as const;

/**
 * Default export for convenience
 */
export default formatters;
