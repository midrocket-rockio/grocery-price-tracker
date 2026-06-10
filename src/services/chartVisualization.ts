import { PricePoint, StoreComparison } from '../types/grocery';

/**
 * Chart data types
 */
export interface ChartDataPoint {
  label: string;
  value: number;
  color?: string;
}

export interface LineChartData {
  labels: string[];
  datasets: {
    label: string;
    data: number[];
    color?: string;
  }[];
}

/**
 * Generate chart data from price history
 */
export function generatePriceChartData(
  pricePoints: PricePoint[]
): LineChartData {
  if (pricePoints.length === 0) {
    return { labels: [], datasets: [] };
  }

  const sorted = [...pricePoints].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  const labels = sorted.map((p) => {
    const d = new Date(p.date);
    return `${d.getMonth() + 1}/${d.getDate()}`;
  });

  return {
    labels,
    datasets: [
      {
        label: 'Price',
        data: sorted.map((p) => p.price),
        color: '#e94560',
      },
    ],
  };
}

/**
 * Generate comparison bar chart data
 */
export function generateComparisonChartData(
  storePrices: Map<string, number>
): LineChartData {
  const labels = Array.from(storePrices.keys());
  const data = Array.from(storePrices.values());

  return {
    labels,
    datasets: [
      {
        label: 'Price',
        data,
        color: '#53d769',
      },
    ],
  };
}

/**
 * Generate category distribution pie chart data
 */
export function generateCategoryDistribution(
  items: { category: string; totalSpend: number }[]
): ChartDataPoint[] {
  const categoryMap = new Map<string, number>();
  for (const item of items) {
    const current = categoryMap.get(item.category) || 0;
    categoryMap.set(item.category, current + item.totalSpend);
  }

  const total = Array.from(categoryMap.values()).reduce((a, b) => a + b, 0);
  const colors = ['#e94560', '#53d769', '#0f3460', '#16213e', '#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#ffeaa7', '#dfe6e9'];

  return Array.from(categoryMap.entries()).map(([category, spend], i) => ({
    label: category,
    value: parseFloat((spend / total * 100).toFixed(1)),
    color: colors[i % colors.length],
  }));
}

/**
 * Generate weekly spending summary
 */
export function generateWeeklySpending(
  pricePoints: PricePoint[],
  spendingByStore: Map<string, number>
): LineChartData {
  const weeks = 8;
  const now = Date.now();
  const oneWeek = 7 * 24 * 60 * 60 * 1000;

  const labels: string[] = [];
  const data: number[] = [];

  for (let i = weeks - 1; i >= 0; i--) {
    const weekStart = now - (i + 1) * oneWeek;
    const weekEnd = now - i * oneWeek;
    const weekSpending = Array.from(spendingByStore.values()).reduce((a, b) => a + b, 0);
    labels.push(`W${weeks - i}`);
    data.push(weekSpending);
  }

  return {
    labels,
    datasets: [
      {
        label: 'Weekly Spending',
        data,
        color: '#e94560',
      },
    ],
  };
}

/**
 * Format chart data for display
 */
export function formatChartDataForDisplay(
  chartData: LineChartData
): string {
  if (chartData.labels.length === 0) return 'No data available';

  const maxVal = Math.max(
    ...chartData.datasets.flatMap((d) => d.data)
  );

  return chartData.labels
    .map((label, i) => {
      const values = chartData.datasets
        .map((d) => `${d.label}: $${d.data[i]}`)
        .join(' | ');
      return `${label}: ${values}`;
    })
    .join('\n');
}
