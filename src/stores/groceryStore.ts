import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { GroceryItem, PricePoint } from '../types';

interface GroceryState {
  items: GroceryItem[];
  priceHistory: PricePoint[];
  addItem: (item: GroceryItem) => void;
  updatePrice: (itemId: string, newPrice: number, store: string) => void;
  removeItem: (itemId: string) => void;
  getItemsByCategory: (category: string) => GroceryItem[];
  getItemsByStore: (store: string) => GroceryItem[];
  getTotalSpend: () => number;
  getAveragePrice: () => number;
  getItemPriceHistory: (itemId: string) => PricePoint[];
}

export const useGroceryStore = create<GroceryState>()(
  persist(
    (set, get) => ({
      items: [],
      priceHistory: [],

      addItem: (item) =>
        set((state) => ({
          items: [...state.items, item],
          priceHistory: [
            ...state.priceHistory,
            ...item.priceHistory,
          ],
        })),

      updatePrice: (itemId, newPrice, store) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.id === itemId
              ? {
                  ...item,
                  previousPrice: item.price,
                  price: newPrice,
                  priceHistory: [
                    ...item.priceHistory,
                    { price: newPrice, store, date: new Date().toISOString() },
                  ],
                }
              : item
          ),
          priceHistory: [
            ...state.priceHistory,
            { price: newPrice, store, date: new Date().toISOString() },
          ],
        })),

      removeItem: (itemId) =>
        set((state) => ({
          items: state.items.filter((item) => item.id !== itemId),
        })),

      getItemsByCategory: (category) =>
        get().items.filter((item) => item.category === category),

      getItemsByStore: (store) =>
        get().items.filter((item) => item.store === store),

      getTotalSpend: () =>
        get().items.reduce((sum, item) => sum + item.price, 0),

      getAveragePrice: () => {
        const items = get().items;
        if (items.length === 0) return 0;
        return items.reduce((sum, item) => sum + item.price, 0) / items.length;
      },

      getItemPriceHistory: (itemId) => {
        const item = get().items.find((i) => i.id === itemId);
        return item?.priceHistory || [];
      },
    }),
    {
      name: 'grocery-store',
    }
  )
);
