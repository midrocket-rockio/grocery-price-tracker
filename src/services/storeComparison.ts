import { StoreComparison } from '../types/grocery';

/**
 * Compare prices across stores
 */
export function compareStorePrices(
  itemName: string,
  storePrices: Map<string, number>
): StoreComparison[] {
  if (storePrices.size === 0) return [];

  const prices = Array.from(storePrices.values());
  const avgPrice = prices.reduce((a, b) => a + b, 0) / prices.length;

  return Array.from(storePrices.entries()).map(([store, price]) => ({
    store,
    avgPrice: parseFloat(avgPrice.toFixed(2)),
    minPrice: parseFloat(Math.min(...prices).toFixed(2)),
    maxPrice: parseFloat(Math.max(...prices).toFixed(2)),
    itemPrice: parseFloat(price.toFixed(2)),
    savings: parseFloat((avgPrice - price).toFixed(2)),
  })).sort((a, b) => a.savings - b.savings);
}

/**
 * Find the cheapest store for an item
 */
export function findCheapestStore(
  storePrices: Map<string, number>
): { store: string; price: number } | null {
  if (storePrices.size === 0) return null;

  let cheapest = '';
  let cheapestPrice = Infinity;

  for (const [store, price] of storePrices) {
    if (price < cheapestPrice) {
      cheapest = store;
      cheapestPrice = price;
    }
  }

  return { store: cheapest, price: cheapestPrice };
}

/**
 * Calculate potential savings by shopping at different stores
 */
export function calculateSavings(
  shoppingList: { name: string; price: number }[],
  storePrices: Map<string, Map<string, number>>
): { store: string; total: number; savings: number }[] {
  const results: { store: string; total: number }[] = [];

  for (const [store, prices] of storePrices) {
    let total = 0;
    for (const item of shoppingList) {
      const price = prices.get(item.name) || item.price;
      total += price;
    }
    results.push({ store, total, savings: 0 });
  }

  const currentTotal = shoppingList.reduce((sum, item) => sum + item.price, 0);
  results.forEach((r) => {
    r.savings = parseFloat((currentTotal - r.total).toFixed(2));
  });

  return results.sort((a, b) => a.total - b.total);
}

/**
 * Get store price summary for an item
 */
export function getStorePriceSummary(
  itemName: string,
  storePrices: Map<string, number>
): { summary: string; bestStore: string; bestPrice: number } {
  if (storePrices.size === 0) {
    return { summary: 'No price data available', bestStore: '', bestPrice: 0 };
  }

  const comparisons = compareStorePrices(itemName, storePrices);
  const best = findCheapestStore(storePrices);

  const summary = comparisons
    .map((c) => `${c.store}: $${c.itemPrice} (save $${c.savings})`)
    .join('\n');

  return {
    summary,
    bestStore: best?.store || '',
    bestPrice: best?.price || 0,
  };
}
