// ─── Recipe to Grocery Converter ────────────────────────────────

import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { usePriceStore } from '@/stores/priceStore';

export default function RecipeGrocery() {
  const addToShoppingList = usePriceStore((s) => s.addToShoppingList);

  const sampleRecipes = [
    {
      id: '1',
      name: 'Spaghetti Bolognese',
      servings: 4,
      ingredients: [
        { name: 'Spaghetti', quantity: 500, unit: 'g', estimatedPrice: 2.50, category: 'Pasta' },
        { name: 'Ground Beef', quantity: 500, unit: 'g', estimatedPrice: 8.00, category: 'Meat' },
        { name: 'Tomato Sauce', quantity: 400, unit: 'ml', estimatedPrice: 3.00, category: 'Canned' },
        { name: 'Onion', quantity: 2, unit: 'pcs', estimatedPrice: 1.00, category: 'Produce' },
        { name: 'Garlic', quantity: 4, unit: 'cloves', estimatedPrice: 0.50, category: 'Produce' },
      ],
      estimatedTotalCost: 15.00,
    },
    {
      id: '2',
      name: 'Chicken Stir Fry',
      servings: 3,
      ingredients: [
        { name: 'Chicken Breast', quantity: 600, unit: 'g', estimatedPrice: 9.00, category: 'Meat' },
        { name: 'Bell Pepper', quantity: 2, unit: 'pcs', estimatedPrice: 2.00, category: 'Produce' },
        { name: 'Broccoli', quantity: 300, unit: 'g', estimatedPrice: 2.50, category: 'Produce' },
        { name: 'Soy Sauce', quantity: 60, unit: 'ml', estimatedPrice: 1.50, category: 'Condiments' },
        { name: 'Rice', quantity: 300, unit: 'g', estimatedPrice: 1.00, category: 'Grains' },
      ],
      estimatedTotalCost: 16.00,
    },
    {
      id: '3',
      name: 'Simple Omelette',
      servings: 1,
      ingredients: [
        { name: 'Eggs', quantity: 3, unit: 'pcs', estimatedPrice: 1.00, category: 'Dairy' },
        { name: 'Cheese', quantity: 50, unit: 'g', estimatedPrice: 2.00, category: 'Dairy' },
        { name: 'Butter', quantity: 15, unit: 'g', estimatedPrice: 0.50, category: 'Dairy' },
        { name: 'Salt', quantity: 1, unit: 'pinch', estimatedPrice: 0.01, category: 'Spices' },
      ],
      estimatedTotalCost: 3.51,
    },
  ];

  const addToList = (ingredient: typeof sampleRecipes[0]['ingredients'][0]) => {
    addToShoppingList({
      itemId: `recipe-${Date.now()}`,
      name: ingredient.name,
      quantity: ingredient.quantity,
      unit: ingredient.unit,
      checked: false,
      estimatedPrice: ingredient.estimatedPrice,
      category: ingredient.category,
    });
  };

  const renderRecipe = ({ item }: { item: typeof sampleRecipes[0] }) => (
    <View style={styles.recipeCard}>
      <Text style={styles.recipeName}>{item.name}</Text>
      <Text style={styles.recipeMeta}>{item.servings} servings • ${item.estimatedTotalCost.toFixed(2)}</Text>

      <FlatList
        data={item.ingredients}
        keyExtractor={(ing) => ing.name}
        renderItem={({ item: ing }) => (
          <View style={styles.ingredientRow}>
            <Text style={styles.ingredientName}>
              {ing.quantity} {ing.unit} {ing.name}
            </Text>
            <Text style={styles.ingredientPrice}>${ing.estimatedPrice.toFixed(2)}</Text>
            <TouchableOpacity
              style={styles.addBtn}
              onPress={() => addToList(ing)}
            >
              <Text style={styles.addBtnText}>+</Text>
            </TouchableOpacity>
          </View>
        )}
        scrollEnabled={false}
      />
    </View>
  );

  return (
    <FlatList
      data={sampleRecipes}
      keyExtractor={(item) => item.id}
      renderItem={renderRecipe}
      contentContainerStyle={styles.list}
    />
  );
}

const styles = StyleSheet.create({
  list: { padding: 16, gap: 12 },
  recipeCard: {
    backgroundColor: '#1a1a2e',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#2a2a3e',
  },
  recipeName: { fontSize: 16, fontWeight: 'bold', color: '#fff' },
  recipeMeta: { fontSize: 12, color: '#888', marginTop: 2 },
  ingredientRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a3e',
  },
  ingredientName: { flex: 1, fontSize: 13, color: '#ccc' },
  ingredientPrice: { fontSize: 13, color: '#4ADE80', marginRight: 8 },
  addBtn: {
    backgroundColor: '#3B82F6',
    borderRadius: 12,
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addBtnText: { fontSize: 16, fontWeight: 'bold', color: '#fff' },
});
