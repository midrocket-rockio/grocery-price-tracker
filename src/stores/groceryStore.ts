import { create } from 'zustand';
import { GroceryItem } from '../types/grocery';
import { setStorageItem, getStorageItem } from '../services/storage';

const STORAGE_KEY = 'grocery_items';

interface GroceryState {
  items: GroceryItem[];
  addItem: (item: Omit<GroceryItem, 'id' | 'priceHistory'>) => void;
  updateItem: (id: string, updates: Partial<GroceryItem>) => void;
  deleteItem: (id: string) => void;
  addItemPrice: (id: string, price: number, store: string) => void;
  clearAll: () => void;
  getItemsByCategory: (category: string) => GroceryItem[];
  getItemsByStore: (store: string) => GroceryItem[];
  getPriceTrend: (itemId: string) => 'up' | 'down' | 'stable' | null;
}

export const useGroceryStore = create<GroceryState>((set, get) => ({
  items: getStorageItem<GroceryItem[]>(STORAGE_KEY) || [],

  addItem: (item) => {
    const newItem: GroceryItem = {
      ...item,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      priceHistory: item.previousPrice
        ? [{ price: item.previousPrice, store: item.store, date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString() }]
        : [],
    };
    set((state) => {
      const existing = state.items.findIndex((i) => i.name.toLowerCase() === item.name.toLowerCase());
      let updatedItems;
      if (existing >= 0) {
        updatedItems = state.items.map((i, idx) =>
          idx === existing ? { ...i, previousPrice: i.price, price: item.price, store: item.store, category: item.category, date: item.date, priceHistory: [...i.priceHistory, { price: item.price, store: item.store, date: item.date }] } : i
        );
      } else {
        updatedItems = [...state.items, newItem];
      }
      setStorageItem(STORAGE_KEY, updatedItems);
      return { items: updatedItems };
    });
  },

  updateItem: (id, updates) => {
    set((state) => {
      const updatedItems = state.items.map((i) => (i.id === id ? { ...i, ...updates } : i));
      setStorageItem(STORAGE_KEY, updatedItems);
      return { items: updatedItems };
    });
  },

  deleteItem: (id) => {
    set((state) => {
      const updatedItems = state.items.filter((i) => i.id !== id);
      setStorageItem(STORAGE_KEY, updatedItems);
      return { items: updatedItems };
    });
  },

  addItemPrice: (id, price, store) => {
    set((state) => {
      const updatedItems = state.items.map((i) => {
        if (i.id === id) {
          return {
            ...i,
            previousPrice: i.price,
            price,
            store,
            date: new Date().toISOString(),
            priceHistory: [...i.priceHistory, { price, store, date: new Date().toISOString() }],
          };
        }
        return i;
      });
      setStorageItem(STORAGE_KEY, updatedItems);
      return { items: updatedItems };
    });
  },

  clearAll: () => {
    setStorageItem(STORAGE_KEY, []);
    set({ items: [] });
  },

  getItemsByCategory: (category) => {
    return get().items.filter((i) => i.category === category);
  },

  getItemsByStore: (store) => {
    return get().items.filter((i) => i.store === store);
  },

  getPriceTrend: (itemId) => {
    const item = get().items.find((i) => i.id === itemId);
    if (!item || item.priceHistory.length < 2) return null;
    const history = [...item.priceHistory, { price: item.price, store: item.store, date: item.date }];
    const latest = history[history.length - 1].price;
    const previous = history[history.length - 2].price;
    if (latest > previous) return 'up';
    if (latest < previous) return 'down';
    return 'stable';
  },
}));
