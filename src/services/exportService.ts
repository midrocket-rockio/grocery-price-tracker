/**
 * Export grocery data to various formats
 */

import { GroceryItem, PricePoint } from '../types/grocery';

/**
 * Export items as CSV
 */
export function exportToCSV(items: GroceryItem[]): string {
  const headers = 'Name,Price,Previous Price,Store,Category,Date\n';
  const rows = items
    .map(
      (item) =>
        `"${item.name}",${item.price},${item.previousPrice || ''},"${item.store}","${item.category}",${item.date}`
    )
    .join('\n');
  return headers + rows;
}

/**
 * Export price history as CSV
 */
export function exportPriceHistoryCSV(pricePoints: PricePoint[]): string {
  const headers = 'Item,Store,Price,Date\n';
  const rows = pricePoints
    .map((p) => `"${p.store}",${p.price},${p.date}`)
    .join('\n');
  return headers + rows;
}

/**
 * Export items as JSON
 */
export function exportToJSON(items: GroceryItem[]): string {
  return JSON.stringify(items, null, 2);
}

/**
 * Export items as Excel-compatible XML
 */
export function exportToExcelXML(items: GroceryItem[]): string {
  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
  xml += '<table>\n';
  xml += '  <tr><th>Name</th><th>Price</th><th>Store</th><th>Category</th><th>Date</th></tr>\n';
  items.forEach((item) => {
    xml += `  <tr><td>${item.name}</td><td>${item.price}</td><td>${item.store}</td><td>${item.category}</td><td>${item.date}</td></tr>\n`;
  });
  xml += '</table>';
  return xml;
}

/**
 * Generate a shareable text summary
 */
export function generateSummary(items: GroceryItem[]): string {
  if (items.length === 0) return 'No items to summarize.';

  const totalSpend = items.reduce((sum, item) => sum + item.price, 0);
  const avgPrice = totalSpend / items.length;

  const categoryTotals = new Map<string, number>();
  items.forEach((item) => {
    const current = categoryTotals.get(item.category) || 0;
    categoryTotals.set(item.category, current + item.price);
  });

  let summary = `📊 Grocery Summary\n`;
  summary += `📦 ${items.length} items tracked\n`;
  summary += `💰 Total spend: $${totalSpend.toFixed(2)}\n`;
  summary += `📈 Average price: $${avgPrice.toFixed(2)}\n\n`;
  summary += `📂 By Category:\n`;

  for (const [cat, total] of categoryTotals) {
    const pct = ((total / totalSpend) * 100).toFixed(0);
    summary += `  ${cat}: $${total.toFixed(2)} (${pct}%)\n`;
  }

  return summary;
}

/**
 * Download file helper
 */
export function downloadFile(content: string, filename: string, mimeType: string): void {
  try {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  } catch {
    // Fallback: copy to clipboard
    try {
      navigator.clipboard?.writeText(content);
    } catch {
      // Silent fail
    }
  }
}

/**
 * Export all data as a single JSON bundle
 */
export function exportAllData(
  items: GroceryItem[],
  priceHistory: PricePoint[]
): string {
  const data = {
    exportedAt: new Date().toISOString(),
    version: '1.0',
    items,
    priceHistory,
  };
  return JSON.stringify(data, null, 2);
}
