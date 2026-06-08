export interface GroceryItem {
  id: string;
  name: string;
  price: number;
  previousPrice: number | null;
  store: string;
  category: string;
  date: string;
  priceHistory: PricePoint[];
  shoppingListChecked: boolean;
  shoppingListQuantity: number;
}

export interface PricePoint {
  price: number;
  store: string;
  date: string;
}

export interface ShoppingListItem {
  id: string;
  groceryItemId: string;
  name: string;
  quantity: number;
  bestPrice: number;
  bestStore: string;
  checked: boolean;
  category: string;
}

export interface PriceAlert {
  id: string;
  groceryItemId: string;
  productName: string;
  previousPrice: number;
  newPrice: number;
  dropPercentage: number;
  date: string;
  read: boolean;
}

export interface MonthlySavings {
  month: string;
  totalSpent: number;
  totalSaved: number;
  itemsTracked: number;
  priceDrops: number;
}

export const CATEGORIES = [
  'Frutas y Verduras',
  'Lácteos',
  'Carnes',
  'Panadería',
  'Bebidas',
  'Snacks',
  'Limpieza',
  'Higiene',
  'Congelados',
  'Otros',
] as const;

export const STORES = [
  'Walmart',
  'Target',
  'Kroger',
  'Safeway',
  'Costco',
  "Trader Joe's",
  'Aldi',
  'Other',
] as const;

export type Category = (typeof CATEGORIES)[number];
export type Store = (typeof STORES)[number];

export interface AdMobConfig {
  bannerAdId: string;
  rewardedAdId: string;
  testMode: boolean;
}

export interface AppSettings {
  currency: string;
  defaultStore: string;
  priceDropThreshold: number;
  darkMode: boolean;
  hapticFeedback: boolean;
  notificationsEnabled: boolean;
}

export type PriceTrend = 'up' | 'down' | 'stable' | null;
