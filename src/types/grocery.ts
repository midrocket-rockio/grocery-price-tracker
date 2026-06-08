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
  'Trader Joe\'s',
  'Aldi',
  'Other',
];
