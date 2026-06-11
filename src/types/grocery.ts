// ─── Grocery Types ──────────────────────────────────────────────

export interface GroceryItem {
  id: string;
  name: string;
  category: string;
  unit: string;
  currentPrice: number;
  lowestPrice: number;
  highestPrice: number;
  avgPrice: number;
  priceHistory: PricePoint[];
  lastUpdated: number;
  stores: StorePrice[];
  barcode?: string;
  brand?: string;
  isOrganic: boolean;
}

export interface PricePoint {
  date: string;
  price: number;
  store: string;
}

export interface StorePrice {
  storeId: string;
  storeName: string;
  price: number;
  onSale: boolean;
  salePrice?: number;
  saleEnd?: number;
  inStock: boolean;
}

export interface PriceAlert {
  id: string;
  itemId: string;
  itemName: string;
  targetPrice: number;
  currentPrice: number;
  isActive: boolean;
  triggeredAt?: number;
  notificationType: 'below' | 'drop' | 'increase';
  dropThreshold?: number;
}

export interface ShoppingListItem {
  id: string;
  itemId: string;
  name: string;
  quantity: number;
  unit: string;
  checked: boolean;
  estimatedPrice: number;
  bestStore?: string;
  category: string;
}

export interface RecipeGroceryItem {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  estimatedPrice: number;
  category: string;
}

export interface Recipe {
  id: string;
  name: string;
  servings: number;
  ingredients: RecipeIngredient[];
  estimatedTotalCost: number;
  prepTime: number;
  cookTime: number;
  category: string;
  imageUrl?: string;
}

export interface RecipeIngredient {
  name: string;
  quantity: number;
  unit: string;
  groceryItemId?: string;
  estimatedPrice: number;
}

export interface Coupon {
  id: string;
  code: string;
  description: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  minPurchase?: number;
  applicableStores: string[];
  applicableCategories?: string[];
  applicableItems?: string[];
  expiryDate: number;
  isUsed: boolean;
  usedAt?: number;
  isActive: boolean;
}

export interface AlertNotification {
  id: string;
  type: 'price_drop' | 'alert_triggered' | 'sale_alert' | 'weekly_summary';
  title: string;
  message: string;
  itemId?: string;
  read: boolean;
  createdAt: number;
}
