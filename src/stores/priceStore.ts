// ─── Price Data Store ───────────────────────────────────────────

import { create } from 'zustand';
import { MMKV } from 'react-native-mmkv';
import type {
  GroceryItem,
  PriceAlert,
  ShoppingListItem,
  Coupon,
  AlertNotification,
  PricePoint,
} from '@/types';

const STORAGE = new MMKV();

const ITEMS_KEY = 'grocery_items';
const ALERTS_KEY = 'price_alerts';
const SHOPPING_LIST_KEY = 'shopping_list';
const COUPONS_KEY = 'coupons';
const NOTIFICATIONS_KEY = 'notifications';

function load<T>(key: string, fallback: T): T {
  const raw = STORAGE.getString(key);
  if (!raw) return fallback;
  try { return JSON.parse(raw) as T; } catch { return fallback; }
}

function save<T>(key: string, value: T): void {
  STORAGE.set(key, JSON.stringify(value));
}

interface PriceStore {
  // Items
  items: GroceryItem[];
  addItem: (item: Omit<GroceryItem, 'id'>) => void;
  updateItem: (id: string, updates: Partial<GroceryItem>) => void;
  removeItem: (id: string) => void;
  addPricePoint: (itemId: string, point: PricePoint) => void;
  getItem: (id: string) => GroceryItem | undefined;
  getItemsByCategory: (category: string) => GroceryItem[];
  getLowestPriceItems: (limit: number) => GroceryItem[];

  // Alerts
  alerts: PriceAlert[];
  addAlert: (alert: Omit<PriceAlert, 'id'>) => void;
  removeAlert: (id: string) => void;
  checkAlerts: () => void;
  getActiveAlerts: () => PriceAlert[];

  // Shopping List
  shoppingList: ShoppingListItem[];
  addToShoppingList: (item: Omit<ShoppingListItem, 'id'>) => void;
  toggleCheck: (id: string) => void;
  clearChecked: () => void;
  getTotalEstimated: () => number;

  // Coupons
  coupons: Coupon[];
  addCoupon: (coupon: Omit<Coupon, 'id'>) => void;
  removeCoupon: (id: string) => void;
  useCoupon: (id: string) => void;
  getValidCoupons: () => Coupon[];

  // Notifications
  notifications: AlertNotification[];
  addNotification: (notif: Omit<AlertNotification, 'id' | 'createdAt'>) => void;
  markRead: (id: string) => void;
  clearRead: () => void;
  unreadCount: number;

  resetAll: () => void;
}

export const usePriceStore = create<PriceStore>((set, get) => ({
  items: load<GroceryItem[]>(ITEMS_KEY, []),
  alerts: load<PriceAlert[]>(ALERTS_KEY, []),
  shoppingList: load<ShoppingListItem[]>(SHOPPING_LIST_KEY, []),
  coupons: load<Coupon[]>(COUPONS_KEY, []),
  notifications: load<AlertNotification[]>(NOTIFICATIONS_KEY, []),
  unreadCount: 0,

  addItem: (item) => {
    const newItem: GroceryItem = { ...item, id: `item-${Date.now()}` };
    const updated = [...get().items, newItem];
    save(ITEMS_KEY, updated);
    set({ items: updated });
  },

  updateItem: (id, updates) => {
    const updated = get().items.map((i) => i.id === id ? { ...i, ...updates } : i);
    save(ITEMS_KEY, updated);
    set({ items: updated });
  },

  removeItem: (id) => {
    const updated = get().items.filter((i) => i.id !== id);
    save(ITEMS_KEY, updated);
    set({ items: updated });
  },

  addPricePoint: (itemId, point) => {
    const updated = get().items.map((i) => {
      if (i.id !== itemId) return i;
      const newHistory = [...i.priceHistory, point].sort((a, b) => a.date.localeCompare(b.date));
      const prices = newHistory.map((p) => p.price);
      return {
        ...i,
        priceHistory: newHistory,
        currentPrice: point.price,
        lowestPrice: Math.min(...prices),
        highestPrice: Math.max(...prices),
        avgPrice: Math.round(prices.reduce((s, p) => s + p, 0) / prices.length * 100) / 100,
        lastUpdated: Date.now(),
      };
    });
    save(ITEMS_KEY, updated);
    set({ items: updated });
  },

  getItem: (id) => get().items.find((i) => i.id === id),

  getItemsByCategory: (category) =>
    get().items.filter((i) => i.category === category),

  getLowestPriceItems: (limit) =>
    get().items
      .filter((i) => i.currentPrice <= i.avgPrice * 0.9)
      .slice(0, limit),

  // Alerts
  addAlert: (alert) => {
    const newAlert = { ...alert, id: `alert-${Date.now()}` };
    const updated = [...get().alerts, newAlert];
    save(ALERTS_KEY, updated);
    set({ alerts: updated });
  },

  removeAlert: (id) => {
    const updated = get().alerts.filter((a) => a.id !== id);
    save(ALERTS_KEY, updated);
    set({ alerts: updated });
  },

  checkAlerts: () => {
    const { alerts, items } = get();
    const updatedAlerts = alerts.map((alert) => {
      if (!alert.isActive) return alert;
      const item = items.find((i) => i.id === alert.itemId);
      if (!item) return alert;
      if (alert.notificationType === 'below' && item.currentPrice <= alert.targetPrice && !alert.triggeredAt) {
        get().addNotification({
          type: 'alert_triggered',
          title: 'Price Alert!',
          message: `${alert.itemName} is now $${item.currentPrice.toFixed(2)} (below $${alert.targetPrice.toFixed(2)})`,
          itemId: alert.itemId,
          read: false,
        });
        return { ...alert, triggeredAt: Date.now() };
      }
      return alert;
    });
    save(ALERTS_KEY, updatedAlerts);
    set({ alerts: updatedAlerts });
  },

  getActiveAlerts: () => get().alerts.filter((a) => a.isActive),

  // Shopping List
  addToShoppingList: (item) => {
    const newItem = { ...item, id: `sl-${Date.now()}` };
    const updated = [...get().shoppingList, newItem];
    save(SHOPPING_LIST_KEY, updated);
    set({ shoppingList: updated });
  },

  toggleCheck: (id) => {
    const updated = get().shoppingList.map((i) =>
      i.id === id ? { ...i, checked: !i.checked } : i
    );
    save(SHOPPING_LIST_KEY, updated);
    set({ shoppingList: updated });
  },

  clearChecked: () => {
    const updated = get().shoppingList.filter((i) => !i.checked);
    save(SHOPPING_LIST_KEY, updated);
    set({ shoppingList: updated });
  },

  getTotalEstimated: () =>
    Math.round(get().shoppingList.reduce((s, i) => s + i.estimatedPrice * i.quantity, 0) * 100) / 100,

  // Coupons
  addCoupon: (coupon) => {
    const newCoupon = { ...coupon, id: `coupon-${Date.now()}` };
    const updated = [...get().coupons, newCoupon];
    save(COUPONS_KEY, updated);
    set({ coupons: updated });
  },

  removeCoupon: (id) => {
    const updated = get().coupons.filter((c) => c.id !== id);
    save(COUPONS_KEY, updated);
    set({ coupons: updated });
  },

  useCoupon: (id) => {
    const updated = get().coupons.map((c) =>
      c.id === id ? { ...c, isUsed: true, usedAt: Date.now() } : c
    );
    save(COUPONS_KEY, updated);
    set({ coupons: updated });
  },

  getValidCoupons: () =>
    get().coupons.filter((c) => c.isActive && !c.isUsed && c.expiryDate > Date.now()),

  // Notifications
  addNotification: (notif) => {
    const newNotif = { ...notif, id: `notif-${Date.now()}`, createdAt: Date.now() };
    const updated = [newNotif, ...get().notifications];
    save(NOTIFICATIONS_KEY, updated);
    set({
      notifications: updated,
      unreadCount: updated.filter((n) => !n.read).length,
    });
  },

  markRead: (id) => {
    const updated = get().notifications.map((n) =>
      n.id === id ? { ...n, read: true } : n
    );
    save(NOTIFICATIONS_KEY, updated);
    set({
      notifications: updated,
      unreadCount: updated.filter((n) => !n.read).length,
    });
  },

  clearRead: () => {
    const updated = get().notifications.filter((n) => !n.read);
    save(NOTIFICATIONS_KEY, updated);
    set({ notifications: updated, unreadCount: updated.length });
  },

  resetAll: () => {
    STORAGE.deleteAll();
    set({
      items: [],
      alerts: [],
      shoppingList: [],
      coupons: [],
      notifications: [],
      unreadCount: 0,
    });
  },
}));
