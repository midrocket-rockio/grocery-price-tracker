import { useCallback } from 'react';
import { useGroceryStore } from '../stores/groceryStore';

/**
 * Hook for tracking spending trends over time
 */
export function useSpendingTracker() {
  const items = useGroceryStore((s) => s.items);

  const getDailySpend = useCallback(() => {
    const today = new Date().toISOString().split('T')[0];
    return items
      .filter((item) => item.date === today)
      .reduce((sum, item) => sum + item.price, 0);
  }, [items]);

  const getWeeklySpend = useCallback(() => {
    const now = Date.now();
    const oneWeek = 7 * 24 * 60 * 60 * 1000;
    return items
      .filter((item) => now - new Date(item.date).getTime() < oneWeek)
      .reduce((sum, item) => sum + item.price, 0);
  }, [items]);

  const getMonthlySpend = useCallback(() => {
    const now = Date.now();
    const oneMonth = 30 * 24 * 60 * 60 * 1000;
    return items
      .filter((item) => now - new Date(item.date).getTime() < oneMonth)
      .reduce((sum, item) => sum + item.price, 0);
  }, [items]);

  const getCategoryBreakdown = useCallback(() => {
    const breakdown: Record<string, number> = {};
    items.forEach((item) => {
      const cat = item.category;
      breakdown[cat] = (breakdown[cat] || 0) + item.price;
    });
    return breakdown;
  }, [items]);

  const getStoreBreakdown = useCallback(() => {
    const breakdown: Record<string, number> = {};
    items.forEach((item) => {
      const store = item.store;
      breakdown[store] = (breakdown[store] || 0) + item.price;
    });
    return breakdown;
  }, [items]);

  return {
    getDailySpend,
    getWeeklySpend,
    getMonthlySpend,
    getCategoryBreakdown,
    getStoreBreakdown,
  };
}
