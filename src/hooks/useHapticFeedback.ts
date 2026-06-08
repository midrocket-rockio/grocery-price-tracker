import { useEffect, useState } from 'react';
import * as Haptics from 'expo-haptics';
import { usePriceStore } from '../stores/priceStore';

export function useHapticFeedback() {
  const hapticEnabled = usePriceStore((s) => s.settings.hapticFeedback);

  const trigger = (type: 'light' | 'medium' | 'heavy' | 'selection' | 'success' | 'warning' | 'error' = 'light') => {
    if (!hapticEnabled) return;
    switch (type) {
      case 'light':
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        break;
      case 'medium':
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        break;
      case 'heavy':
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
        break;
      case 'selection':
        Haptics.selectionAsync();
        break;
      case 'success':
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        break;
      case 'warning':
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        break;
      case 'error':
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        break;
    }
  };

  return trigger;
}

export function usePriceStats() {
  const items = usePriceStore((s) => s.items);

  return {
    totalItems: items.length,
    totalStores: [...new Set(items.map((i) => i.store))].length,
    totalCategories: [...new Set(items.map((i) => i.category))].length,
    averagePrice:
      items.length > 0
        ? items.reduce((sum, i) => sum + i.price, 0) / items.length
        : 0,
    totalCurrentPrice: items.reduce((sum, i) => sum + i.price, 0),
    itemsWithHistory: items.filter((i) => i.priceHistory.length > 1).length,
  };
}

export function usePriceAlerts() {
  const alerts = usePriceStore((s) => s.alerts);
  const markRead = usePriceStore((s) => s.markAlertRead);

  return {
    alerts: alerts.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
    unreadCount: alerts.filter((a) => !a.read).length,
    markRead,
  };
}

export function useMonthlySavings() {
  const [savings, setSavings] = useState<any[]>([]);

  useEffect(() => {
    const calculate = () => {
      const result = usePriceStore.getState().calculateMonthlySavings();
      setSavings(result);
    };
    calculate();
  }, []);

  const totalSaved = savings.reduce((sum, m) => sum + m.totalSaved, 0);
  const totalSpent = savings.reduce((sum, m) => sum + m.totalSpent, 0);

  return { savings, totalSaved, totalSpent };
}
