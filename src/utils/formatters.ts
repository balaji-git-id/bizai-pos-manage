// ============================================================
// BizAI — Utility Functions
// ============================================================

import { Product, StockStatus } from '../types';

/**
 * Format a number as Indian Rupee currency
 * Uses the Indian numbering system (lakhs, crores)
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Format a number with Indian comma separations
 */
export function formatNumber(num: number): string {
  return new Intl.NumberFormat('en-IN').format(num);
}

/**
 * Format a percentage with sign
 */
export function formatPercentage(value: number, showSign = true): string {
  const sign = showSign && value > 0 ? '+' : '';
  return `${sign}${value.toFixed(1)}%`;
}

/**
 * Get stock status based on current stock and minimum stock
 */
export function getStockStatus(product: Product): StockStatus {
  if (product.stock <= 0) return 'Out of Stock';
  if (product.stock <= product.minStock) return 'Low Stock';
  return 'In Stock';
}

/**
 * Get estimated days remaining for a product
 */
export function getDaysRemaining(product: Product): number {
  if (product.avgDailySales <= 0) return Infinity;
  return product.stock / product.avgDailySales;
}

/**
 * Get suggested reorder quantity
 */
export function getSuggestedReorder(product: Product): number {
  // Suggest enough stock for ~7 days + bring above minimum
  const daysBuffer = 7;
  const needed = Math.ceil(product.avgDailySales * daysBuffer);
  return Math.max(needed, product.minStock * 2);
}

/**
 * Format a date as a relative or absolute string
 */
export function formatDate(date: Date): string {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;

  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
  });
}

/**
 * Format time from a Date
 */
export function formatTime(date: Date): string {
  return date.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

/**
 * Generate a unique ID
 */
export function generateId(prefix: string = ''): string {
  return `${prefix}${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

/**
 * Truncate text to a max length
 */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '…';
}

/**
 * Get CSS class for stock status badges
 */
export function getStockStatusColor(status: StockStatus): string {
  switch (status) {
    case 'In Stock': return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    case 'Low Stock': return 'bg-amber-50 text-amber-700 border-amber-200';
    case 'Out of Stock': return 'bg-red-50 text-red-700 border-red-200';
  }
}

/**
 * Get today's date formatted
 */
export function getTodayFormatted(): string {
  return new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}
