import { PriceAlert } from '../types/grocery';

/**
 * Check if any price alerts should be triggered
 */
export function checkPriceAlerts(
  alerts: PriceAlert[],
  currentPrice: number,
  itemId: string
): PriceAlert[] {
  return alerts
    .filter(
      (alert) =>
        alert.itemId === itemId &&
        !alert.triggered &&
        ((alert.direction === 'below' && currentPrice <= alert.thresholdPrice) ||
          (alert.direction === 'above' && currentPrice >= alert.thresholdPrice))
    )
    .map((alert) => ({
      ...alert,
      triggered: true,
      triggeredAt: Date.now(),
    }));
}

/**
 * Create a new price alert
 */
export function createPriceAlert(
  itemId: string,
  itemName: string,
  thresholdPrice: number,
  direction: PriceAlert['direction']
): PriceAlert {
  return {
    id: `alert_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
    itemId,
    itemName,
    thresholdPrice,
    direction,
    triggered: false,
    triggeredAt: null,
    createdAt: Date.now(),
  };
}

/**
 * Remove a price alert
 */
export function removePriceAlert(alerts: PriceAlert[], alertId: string): PriceAlert[] {
  return alerts.filter((a) => a.id !== alertId);
}

/**
 * Get active (non-triggered) alerts for an item
 */
export function getActiveAlerts(alerts: PriceAlert[], itemId: string): PriceAlert[] {
  return alerts.filter((a) => a.itemId === itemId && !a.triggered);
}

/**
 * Get all active alerts
 */
export function getAllActiveAlerts(alerts: PriceAlert[]): PriceAlert[] {
  return alerts.filter((a) => !a.triggered);
}

/**
 * Count triggered alerts
 */
export function getTriggeredCount(alerts: PriceAlert[]): number {
  return alerts.filter((a) => a.triggered).length;
}
