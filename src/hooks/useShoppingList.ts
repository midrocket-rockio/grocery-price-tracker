import { useMemo } from 'react';
import { usePriceStore } from '../stores/priceStore';
import { ShoppingListItem } from '../types';

export function useShoppingList() {
  const shoppingList = usePriceStore((s) => s.shoppingList);
  const addToShoppingList = usePriceStore((s) => s.addToShoppingList);
  const removeFromShoppingList = usePriceStore((s) => s.removeFromShoppingList);
  const toggleCheck = usePriceStore((s) => s.toggleCheckShoppingItem);
  const updateQuantity = usePriceStore((s) => s.updateShoppingQuantity);
  const clearChecked = usePriceStore((s) => s.clearCheckedShoppingItems);

  const uncheckedItems = useMemo(
    () => shoppingList.filter((i) => !i.checked),
    [shoppingList]
  );

  const checkedItems = useMemo(
    () => shoppingList.filter((i) => i.checked),
    [shoppingList]
  );

  const totalEstimatedCost = useMemo(
    () => shoppingList.reduce((sum, i) => sum + i.bestPrice * i.quantity, 0),
    [shoppingList]
  );

  const uncheckedCost = useMemo(
    () => uncheckedItems.reduce((sum, i) => sum + i.bestPrice * i.quantity, 0),
    [uncheckedItems]
  );

  const itemsByCategory = useMemo(() => {
    const groups: Record<string, ShoppingListItem[]> = {};
    for (const item of shoppingList) {
      if (!groups[item.category]) groups[item.category] = [];
      groups[item.category].push(item);
    }
    return groups;
  }, [shoppingList]);

  return {
    shoppingList,
    uncheckedItems,
    checkedItems,
    totalEstimatedCost,
    uncheckedCost,
    itemsByCategory,
    addToShoppingList,
    removeFromShoppingList,
    toggleCheck,
    updateQuantity,
    clearChecked,
  };
}
