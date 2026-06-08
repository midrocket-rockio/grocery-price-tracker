import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  GroceryItem,
  ShoppingListItem,
  PriceAlert,
  MonthlySavings,
  PriceTrend,
  AppSettings,
} from '../types';
import { getStorageItem, setStorageItem, deleteStorageItem } from '../services/storage';

const ITEMS_KEY = 'gpt_items';
const ALERTS_KEY = 'gpt_alerts';
const SETTINGS_KEY = 'gpt_settings';
const SAVINGS_KEY = 'gpt_savings';

const DEFAULT_SETTINGS: AppSettings = {
  currency: '$',
  defaultStore: 'Walmart',
  priceDropThreshold: 10,
  darkMode: true,
  hapticFeedback: true,
  notificationsEnabled: true,
};

interface PriceStore {
  items: GroceryItem[];
  alerts: PriceAlert[];
  settings: AppSettings;
  monthlySavings: MonthlySavings[];

  // Item actions
  addItem: (item: Omit<GroceryItem, 'id' | 'priceHistory' | 'shoppingListChecked' | 'shoppingListQuantity'>) => void;
  updateItem: (id: string, updates: Partial<GroceryItem>) => void;
  deleteItem: (id: string) => void;
  addItemPrice: (id: string, price: number, store: string) => void;

  // Shopping list
  shoppingList: ShoppingListItem[];
  addToShoppingList: (itemId: string) => void;
  removeFromShoppingList: (itemId: string) => void;
  toggleCheckShoppingItem: (itemId: string) => void;
  updateShoppingQuantity: (itemId: string, quantity: number) => void;
  clearCheckedShoppingItems: () => void;
  getShoppingListByCategory: (category: string) => ShoppingListItem[];

  // Alerts
  checkPriceAlerts: (itemId: string, newPrice: number, oldPrice: number) => void;
  markAlertRead: (alertId: string) => void;
  clearAllAlerts: () => void;
  unreadAlertCount: number;

  // Settings
  updateSettings: (updates: Partial<AppSettings>) => void;

  // Monthly savings
  calculateMonthlySavings: () => MonthlySavings[];

  // Queries
  getPriceTrend: (itemId: string) => PriceTrend;
  getItemsByCategory: (category: string) => GroceryItem[];
  getItemsByStore: (store: string) => GroceryItem[];
  getBestPriceForProduct: (productName: string) => { price: number; store: string } | null;
  comparePrices: (productName: string) => { store: string; price: number }[];
  getTotalTrackedItems: () => number;
  getCategoriesCount: () => Record<string, number>;
}

export const usePriceStore = create<PriceStore>()(
  persist(
    (set, get) => ({
      items: getStorageItem<GroceryItem[]>(ITEMS_KEY) || [],
      alerts: getStorageItem<PriceAlert[]>(ALERTS_KEY) || [],
      settings: getStorageItem<AppSettings>(SETTINGS_KEY) || DEFAULT_SETTINGS,
      monthlySavings: getStorageItem<MonthlySavings[]>(SAVINGS_KEY) || [],
      shoppingList: [],

      addItem: (item) => {
        set((state) => {
          const newItem: GroceryItem = {
            ...item,
            id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
            priceHistory: item.previousPrice
              ? [
                  {
                    price: item.previousPrice,
                    store: item.store,
                    date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
                  },
                ]
              : [],
            shoppingListChecked: false,
            shoppingListQuantity: 1,
          };
          const existingIndex = state.items.findIndex(
            (i) => i.name.toLowerCase() === item.name.toLowerCase()
          );
          let updatedItems: GroceryItem[];
          if (existingIndex >= 0) {
            const existing = state.items[existingIndex];
            updatedItems = state.items.map((i, idx) =>
              idx === existingIndex
                ? {
                    ...i,
                    previousPrice: i.price,
                    price: item.price,
                    store: item.store,
                    category: item.category,
                    date: item.date,
                    priceHistory: [
                      ...i.priceHistory,
                      { price: item.price, store: item.store, date: item.date },
                    ],
                  }
                : i
            );
          } else {
            updatedItems = [...state.items, newItem];
          }
          setStorageItem(ITEMS_KEY, updatedItems);
          return { items: updatedItems };
        });
      },

      updateItem: (id, updates) => {
        set((state) => {
          const updatedItems = state.items.map((i) =>
            i.id === id ? { ...i, ...updates } : i
          );
          setStorageItem(ITEMS_KEY, updatedItems);
          return { items: updatedItems };
        });
      },

      deleteItem: (id) => {
        set((state) => {
          const updatedItems = state.items.filter((i) => i.id !== id);
          setStorageItem(ITEMS_KEY, updatedItems);
          return { items: updatedItems };
        });
      },

      addItemPrice: (id, price, store) => {
        set((state) => {
          const updatedItems = state.items.map((i) => {
            if (i.id === id) {
              const newHistoryEntry = { price, store, date: new Date().toISOString() };
              return {
                ...i,
                previousPrice: i.price,
                price,
                store,
                date: new Date().toISOString(),
                priceHistory: [...i.priceHistory, newHistoryEntry],
              };
            }
            return i;
          });
          setStorageItem(ITEMS_KEY, updatedItems);

          // Check for price drop alerts
          for (const item of updatedItems) {
            if (item.id === id && item.priceHistory.length >= 2) {
              const history = [...item.priceHistory, { price: item.price, store: item.store, date: item.date }];
              const latest = history[history.length - 1].price;
              const previous = history[history.length - 2].price;
              if (previous > 0 && latest < previous) {
                const dropPct = ((previous - latest) / previous) * 100;
                if (dropPct >= (state.settings.priceDropThreshold || 10)) {
                  const alert: PriceAlert = {
                    id: Date.now().toString(),
                    groceryItemId: item.id,
                    productName: item.name,
                    previousPrice: previous,
                    newPrice: latest,
                    dropPercentage: Math.round(dropPct * 10) / 10,
                    date: new Date().toISOString(),
                    read: false,
                  };
                  const newAlerts = [alert, ...state.alerts];
                  setStorageItem(ALERTS_KEY, newAlerts);
                  return { items: updatedItems, alerts: newAlerts };
                }
              }
            }
          }
          setStorageItem(ITEMS_KEY, updatedItems);
          return { items: updatedItems };
        });
      },

      // Shopping list
      addToShoppingList: (itemId) => {
        set((state) => {
          const item = state.items.find((i) => i.id === itemId);
          if (!item) return state;
          const exists = state.shoppingList.find((s) => s.groceryItemId === itemId);
          if (exists) return state;
          const best = get().getBestPriceForProduct(item.name);
          const newList: ShoppingListItem = {
            id: Date.now().toString(),
            groceryItemId: itemId,
            name: item.name,
            quantity: 1,
            bestPrice: best?.price ?? item.price,
            bestStore: best?.store ?? item.store,
            checked: false,
            category: item.category,
          };
          const updated = [...state.shoppingList, newList];
          return { shoppingList: updated };
        });
      },

      removeFromShoppingList: (itemId) => {
        set((state) => ({
          shoppingList: state.shoppingList.filter((s) => s.groceryItemId !== itemId),
        }));
      },

      toggleCheckShoppingItem: (itemId) => {
        set((state) => ({
          shoppingList: state.shoppingList.map((s) =>
            s.groceryItemId === itemId ? { ...s, checked: !s.checked } : s
          ),
        }));
      },

      updateShoppingQuantity: (itemId, quantity) => {
        set((state) => ({
          shoppingList: state.shoppingList.map((s) =>
            s.groceryItemId === itemId ? { ...s, quantity: Math.max(1, quantity) } : s
          ),
        }));
      },

      clearCheckedShoppingItems: () => {
        set((state) => ({
          shoppingList: state.shoppingList.filter((s) => !s.checked),
        }));
      },

      getShoppingListByCategory: (category) => {
        return get().shoppingList.filter((s) => s.category === category);
      },

      // Alerts
      checkPriceAlerts: (itemId, newPrice, oldPrice) => {
        if (oldPrice > 0 && newPrice < oldPrice) {
          const dropPct = ((oldPrice - newPrice) / oldPrice) * 100;
          const threshold = get().settings.priceDropThreshold || 10;
          if (dropPct >= threshold) {
            const item = get().items.find((i) => i.id === itemId);
            if (item) {
              const alert: PriceAlert = {
                id: Date.now().toString(),
                groceryItemId: itemId,
                productName: item.name,
                previousPrice: oldPrice,
                newPrice,
                dropPercentage: Math.round(dropPct * 10) / 10,
                date: new Date().toISOString(),
                read: false,
              };
              set((state) => {
                const newAlerts = [alert, ...state.alerts];
                setStorageItem(ALERTS_KEY, newAlerts);
                return { alerts: newAlerts };
              });
            }
          }
        }
      },

      markAlertRead: (alertId) => {
        set((state) => {
          const newAlerts = state.alerts.map((a) =>
            a.id === alertId ? { ...a, read: true } : a
          );
          setStorageItem(ALERTS_KEY, newAlerts);
          return { alerts: newAlerts };
        });
      },

      clearAllAlerts: () => {
        setStorageItem(ALERTS_KEY, []);
        set({ alerts: [] });
      },

      get unreadAlertCount() {
        return get().alerts.filter((a) => !a.read).length;
      },

      // Settings
      updateSettings: (updates) => {
        set((state) => {
          const newSettings = { ...state.settings, ...updates };
          setStorageItem(SETTINGS_KEY, newSettings);
          return { settings: newSettings };
        });
      },

      // Monthly savings
      calculateMonthlySavings: () => {
        const { items } = get();
        const savingsMap: Record<string, MonthlySavings> = {};
        for (const item of items) {
          for (const point of item.priceHistory) {
            const d = new Date(point.date);
            const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
            if (!savingsMap[key]) {
              savingsMap[key] = {
                month: key,
                totalSpent: 0,
                totalSaved: 0,
                itemsTracked: 0,
                priceDrops: 0,
              };
            }
            savingsMap[key].totalSpent += point.price;
            if (item.previousPrice && point.price < item.previousPrice) {
              savingsMap[key].totalSaved += item.previousPrice - point.price;
              savingsMap[key].priceDrops++;
            }
            savingsMap[key].itemsTracked = items.length;
          }
        }
        const result = Object.values(savingsMap).sort((a, b) => b.month.localeCompare(a.month));
        setStorageItem(SAVINGS_KEY, result);
        return result;
      },

      // Queries
      getPriceTrend: (itemId): PriceTrend => {
        const item = get().items.find((i) => i.id === itemId);
        if (!item || item.priceHistory.length < 2) return null;
        const history = [...item.priceHistory, { price: item.price, store: item.store, date: item.date }];
        const latest = history[history.length - 1].price;
        const previous = history[history.length - 2].price;
        if (latest > previous) return 'up';
        if (latest < previous) return 'down';
        return 'stable';
      },

      getItemsByCategory: (category) => {
        return get().items.filter((i) => i.category === category);
      },

      getItemsByStore: (store) => {
        return get().items.filter((i) => i.store === store);
      },

      getBestPriceForProduct: (productName) => {
        const item = get().items.find((i) => i.name.toLowerCase() === productName.toLowerCase());
        if (!item || item.priceHistory.length === 0) return null;
        const allPoints = [...item.priceHistory, { price: item.price, store: item.store, date: item.date }];
        const min = allPoints.reduce(
          (best, p) => (p.price < best.price ? p : best),
          allPoints[0]
        );
        return { price: min.price, store: min.store };
      },

      comparePrices: (productName) => {
        const item = get().items.find((i) => i.name.toLowerCase() === productName.toLowerCase());
        if (!item) return [];
        const allPoints = [...item.priceHistory, { price: item.price, store: item.store, date: item.date }];
        const storeMap: Record<string, number> = {};
        for (const p of allPoints) {
          if (!storeMap[p.store] || p.price < storeMap[p.store]) {
            storeMap[p.store] = p.price;
          }
        }
        return Object.entries(storeMap)
          .map(([store, price]) => ({ store, price }))
          .sort((a, b) => a.price - b.price);
      },

      getTotalTrackedItems: () => get().items.length,

      getCategoriesCount: () => {
        const counts: Record<string, number> = {};
        for (const item of get().items) {
          counts[item.category] = (counts[item.category] || 0) + 1;
        }
        return counts;
      },
    }),
    {
      name: 'grocery-price-tracker-storage',
      version: 1,
    }
  )
);
