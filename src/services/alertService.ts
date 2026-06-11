// ─── Alert Service ──────────────────────────────────────────────

import { Platform } from 'expo-constants';
import * as Notifications from 'expo-notifications';
import type { PriceAlert, GroceryItem } from '@/types';

// Configure notification handling
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export interface AlertConfig {
  enabled: boolean;
  priceDropPercent: number;
  checkInterval: number; // minutes
}

const DEFAULT_CONFIG: AlertConfig = {
  enabled: true,
  priceDropPercent: 10,
  checkInterval: 60,
};

export class AlertService {
  private config: AlertConfig = DEFAULT_CONFIG;

  async requestPermissions(): Promise<boolean> {
    const { status } = await Notifications.requestPermissionsAsync();
    return status === 'granted';
  }

  async schedulePriceDropAlert(alert: PriceAlert, item: GroceryItem): Promise<void> {
    if (!this.config.enabled) return;

    const diff = item.currentPrice - alert.targetPrice;
    if (diff <= 0) {
      await this.sendNotification(
        '🎉 Price Alert Triggered!',
        `${item.name} is now $${item.currentPrice.toFixed(2)} (target: $${alert.targetPrice.toFixed(2)})`,
        { data: { itemId: alert.itemId, alertId: alert.id } }
      );
    }
  }

  async sendNotification(title: string, body: string, data?: Record<string, any>): Promise<void> {
    await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        data,
        sound: true,
      },
      trigger: null, // Immediate
    });
  }

  async scheduleWeeklySummary(): Promise<void> {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: '📊 Weekly Price Summary',
        body: 'Check this week\'s price changes and deals!',
        sound: true,
      },
      trigger: {
        channelId: 'weekly-summary',
        hour: 9,
        minute: 0,
        repeats: true,
      },
    });
  }

  async scheduleSaleAlert(storeName: string, itemName: string, salePrice: number): Promise<void> {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: '🏷️ Sale Alert!',
        body: `${itemName} is on sale at ${storeName} for $${salePrice.toFixed(2)}!`,
        sound: true,
      },
      trigger: null,
    });
  }

  updateConfig(config: Partial<AlertConfig>): void {
    this.config = { ...this.config, ...config };
  }

  getConfig(): AlertConfig {
    return this.config;
  }
}

export const alertService = new AlertService();

// ─── Hook ───────────────────────────────────────────────────────

import React from 'react';

export function useAlerts() {
  const [hasPermission, setHasPermission] = React.useState(false);

  React.useEffect(() => {
    alertService.requestPermissions().then(setHasPermission);
  }, []);

  return { hasPermission };
}
