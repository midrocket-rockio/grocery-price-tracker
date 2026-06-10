import { PricePoint, StoreComparison, PriceTrend } from '../types/grocery';

/**
 * Analyze price trends for an item
 */
export function analyzePriceTrend(dataPoints: PricePoint[]): PriceTrend {
  if (dataPoints.length < 2) {
    return {
      itemId: '',
      itemName: '',
      direction: 'stable',
      changePercent: 0,
      dataPoints,
    };
  }

  const sorted = [...dataPoints].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  const first = sorted[0].price;
  const last = sorted[sorted.length - 1].price;
  const changePercent = first === 0 ? 0 : ((last - first) / first) * 100;

  let direction: PriceTrend['direction'];
  if (Math.abs(changePercent) < 2) direction = 'stable';
  else if (changePercent > 0) direction = 'up';
  else direction = 'down';

  return {
    itemId: '',
    itemName: '',
    direction,
    changePercent: parseFloat(changePercent.toFixed(2)),
    dataPoints: sorted,
  };
}

/**
 * Compare prices across stores for an item
 */
export function compareStorePrices(
  itemPrice: number,
  storePrices: Map<string, number>
): StoreComparison[] {
  const comparisons: StoreComparison[] = [];

  for (const [store, price] of storePrices) {
    const avgPrice = Array.from(storePrices.values()).reduce((a, b) => a + b, 0) / storePrices.size;
    comparisons.push({
      store,
      avgPrice: parseFloat(avgPrice.toFixed(2)),
      minPrice: parseFloat(Math.min(...Array.from(storePrices.values())).toFixed(2)),
      maxPrice: parseFloat(Math.max(...Array.from(storePrices.values())).toFixed(2)),
      itemPrice: parseFloat(price.toFixed(2)),
      savings: parseFloat((avgPrice - price).toFixed(2)),
    });
  }

  return comparisons.sort((a, b) => a.savings - b.savings);
}

/**
 * Find the best price across all stores
 */
export function findBestPrice(storePrices: Map<string, number>): { store: string; price: number } | null {
  if (storePrices.size === 0) return null;
  let bestStore = '';
  let bestPrice = Infinity;
  for (const [store, price] of storePrices) {
    if (price < bestPrice) {
      bestStore = store;
      bestPrice = price;
    }
  }
  return { store: bestStore, price: bestPrice };
}

/**
 * Calculate price volatility (standard deviation)
 */
export function calculateVolatility(prices: number[]): number {
  if (prices.length < 2) return 0;
  const mean = prices.reduce((a, b) => a + b, 0) / prices.length;
  const variance = prices.reduce((sum, p) => sum + Math.pow(p - mean, 2), 0) / prices.length;
  return Math.sqrt(variance);
}

/**
 * Predict next price based on simple moving average
 */
export function predictNextPrice(dataPoints: PricePoint[], window: number = 3): number {
  if (dataPoints.length < window) {
    return dataPoints.length > 0 ? dataPoints[dataPoints.length - 1].price : 0;
  }
  const recent = dataPoints
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, window);
  const avg = recent.reduce((sum, p) => sum + p.price, 0) / recent.length;
  return parseFloat(avg.toFixed(2));
}
