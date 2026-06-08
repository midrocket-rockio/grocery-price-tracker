import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { usePriceStore } from '../../src/stores/priceStore';
import { useShoppingList } from '../../src/hooks/useShoppingList';
import { useHapticFeedback } from '../../src/hooks/useHapticFeedback';
import { ShoppingListRow } from '../../src/components/ShoppingListRow';
import { Card, SectionHeader } from '../../src/components/Card';

export default function ShoppingListScreen() {
  const {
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
  } = useShoppingList();

  const haptic = useHapticFeedback();
  const items = usePriceStore((s) => s.items);

  const handleClearChecked = () => {
    if (checkedItems.length === 0) return;
    Alert.alert(
      'Limpiar completados',
      `¿Eliminar ${checkedItems.length} items completados?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Limpiar',
          style: 'destructive',
          onPress: () => {
            clearChecked();
            haptic('success');
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>🛒 Lista de Compras</Text>
        <Text style={styles.headerSubtitle}>
          {uncheckedItems.length} pendientes · ${uncheckedCost.toFixed(2)}
        </Text>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Cost Summary */}
        <Card>
          <View style={styles.costRow}>
            <View>
              <Text style={styles.costLabel}>Total Estimado</Text>
              <Text style={styles.costValue}>${totalEstimatedCost.toFixed(2)}</Text>
            </View>
            <View style={styles.costDivider} />
            <View>
              <Text style={styles.costLabel}>Pendiente</Text>
              <Text style={styles.costPending}>${uncheckedCost.toFixed(2)}</Text>
            </View>
            <View style={styles.costDivider} />
            <View>
              <Text style={styles.costLabel}>Completado</Text>
              <Text style={styles.costDone}>${(totalEstimatedCost - uncheckedCost).toFixed(2)}</Text>
            </View>
          </View>
        </Card>

        {/* Add to shopping list */}
        <SectionHeader
          title="Agregar Producto"
          rightElement={
            shoppingList.length > 0 ? (
              <TouchableOpacity onPress={handleClearChecked}>
                <Text style={styles.clearText}>Limpiar ✓</Text>
              </TouchableOpacity>
            ) : null
          }
        />

        {items.length === 0 ? (
          <Card>
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>📝</Text>
              <Text style={styles.emptyTitle}>Sin productos</Text>
              <Text style={styles.emptyText}>
                Agrega productos en la pestaña "Agregar" primero
              </Text>
            </View>
          </Card>
        ) : (
          <Card>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.addScroll}>
              {items.map((item) => {
                const inList = shoppingList.some((s) => s.groceryItemId === item.id);
                return (
                  <TouchableOpacity
                    key={item.id}
                    style={[
                      styles.addProductBtn,
                      inList && styles.addProductBtnDisabled,
                    ]}
                    onPress={() => {
                      if (!inList) {
                        addToShoppingList(item.id);
                        haptic('light');
                      }
                    }}
                    disabled={inList}
                  >
                    <Text
                      style={[
                        styles.addProductText,
                        inList && styles.addProductTextDisabled,
                      ]}
                    >
                      {inList ? '✓ ' : '+ '}
                      {item.name.slice(0, 12)}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </Card>
        )}

        {/* Shopping List Items by Category */}
        {shoppingList.length > 0 && (
          <SectionHeader title="Tu Lista" subtitle={`${shoppingList.length} items`} />
        )}

        {Object.entries(itemsByCategory).map(([category, categoryItems]) => (
          <Card key={category}>
            <Text style={styles.categoryHeader}>{category}</Text>
            {categoryItems.map((item) => (
              <ShoppingListRow
                key={item.groceryItemId}
                name={item.name}
                quantity={item.quantity}
                bestPrice={item.bestPrice}
                bestStore={item.bestStore}
                checked={item.checked}
                category={item.category}
                onToggleCheck={() => {
                  toggleCheck(item.groceryItemId);
                  haptic('selection');
                }}
                onRemove={() => {
                  removeFromShoppingList(item.groceryItemId);
                  haptic('light');
                }}
                onUpdateQuantity={(qty) => {
                  updateQuantity(item.groceryItemId, qty);
                }}
              />
            ))}
          </Card>
        ))}

        {checkedItems.length > 0 && (
          <Card>
            <Text style={styles.completedLabel}>✅ Completados ({checkedItems.length})</Text>
            {checkedItems.map((item) => (
              <ShoppingListRow
                key={item.groceryItemId}
                name={item.name}
                quantity={item.quantity}
                bestPrice={item.bestPrice}
                bestStore={item.bestStore}
                checked={item.checked}
                category={item.category}
                onToggleCheck={() => toggleCheck(item.groceryItemId)}
                onRemove={() => removeFromShoppingList(item.groceryItemId)}
                onUpdateQuantity={(qty) => updateQuantity(item.groceryItemId, qty)}
              />
            ))}
          </Card>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0d0d18',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 16,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
  },
  headerSubtitle: {
    fontSize: 13,
    color: '#888',
    marginTop: 2,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  costRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  costLabel: {
    fontSize: 12,
    color: '#888',
    marginBottom: 4,
  },
  costValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#51cf66',
  },
  costPending: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffd43b',
  },
  costDone: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#74c0fc',
  },
  costDivider: {
    width: 1,
    height: 40,
    backgroundColor: '#2a2a3e',
  },
  addScroll: {
    marginBottom: 4,
  },
  addProductBtn: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#51cf6620',
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#51cf6640',
  },
  addProductBtnDisabled: {
    backgroundColor: '#2a2a3e',
    borderColor: '#2a2a3e',
  },
  addProductText: {
    fontSize: 13,
    color: '#51cf66',
    fontWeight: '600',
  },
  addProductTextDisabled: {
    color: '#555',
  },
  categoryHeader: {
    fontSize: 14,
    fontWeight: '700',
    color: '#ffd43b',
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  completedLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#51cf66',
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  clearText: {
    fontSize: 13,
    color: '#ff6b6b',
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
  },
});
