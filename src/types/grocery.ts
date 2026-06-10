export interface GroceryItem {
  id: string;
  name: string;
  price: number;
  previousPrice: number | null;
  store: string;
  category: string;
  date: string;
  priceHistory: PricePoint[];
}

export interface PricePoint {
  price: number;
  store: string;
  date: string;
}

export interface PriceAlert {
  id: string;
  itemId: string;
  itemName: string;
  thresholdPrice: number;
  direction: 'below' | 'above';
  triggered: boolean;
  triggeredAt: number | null;
  createdAt: number;
}

export interface StoreComparison {
  store: string;
  avgPrice: number;
  minPrice: number;
  maxPrice: number;
  itemPrice: number;
  savings: number;
}

export interface PriceTrend {
  itemId: string;
  itemName: string;
  direction: 'up' | 'down' | 'stable';
  changePercent: number;
  dataPoints: PricePoint[];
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
];

export const STORES = [
  'Walmart',
  'Target',
  'Kroger',
  'Safeway',
  'Costco',
  "Trader Joe's",
  'Aldi',
  'Other',
];
