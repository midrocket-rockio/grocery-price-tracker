// ─── Shopping List Component ────────────────────────────────────

import React from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import { usePriceStore } from '@/stores/priceStore';

export default function ShoppingList() {
  const shoppingList = usePriceStore((s) => s.shoppingList);
  const toggleCheck = usePriceStore((s) => s.toggleCheck);
  const clearChecked = usePriceStore((s) => s.clearChecked);
  const getTotalEstimated = usePriceStore((s) => s.getTotalEstimated);

  const total = getTotalEstimated();
  const checkedCount = shoppingList.filter((i) => i.checked).length;

  const renderListItem = ({ item }: { item: typeof shoppingList[0] }) => (
    <TouchableOpacity
      style={[styles.item, item.checked && styles.itemChecked]}
      onPress={() => toggleCheck(item.id)}
    >
      <View style={styles.checkbox}>
        <Text style={item.checked ? styles.checkMark : styles.emptyCheck}>
          {item.checked ? '✓' : ''}
        </Text>
      </View>
      <View style={styles.itemContent}>
        <Text style={[styles.itemName, item.checked && styles.itemNameChecked]}>
          {item.name}
        </Text>
        <Text style={styles.itemDetails}>
          {item.quantity} {item.unit} × ${item.estimatedPrice.toFixed(2)}
          {item.bestStore && ` @ ${item.bestStore}`}
        </Text>
      </View>
      <Text style={styles.itemCost}>
        ${(item.estimatedPrice * item.quantity).toFixed(2)}
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Summary */}
      <View style={styles.summary}>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryValue}>{checkedCount}/{shoppingList.length}</Text>
          <Text style={styles.summaryLabel}>Items Checked</Text>
        </View>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryValue}>${total.toFixed(2)}</Text>
          <Text style={styles.summaryLabel}>Estimated Total</Text>
        </View>
      </View>

      {/* List */}
      <FlatList
        data={shoppingList}
        keyExtractor={(item) => item.id}
        renderItem={renderListItem}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>🛒</Text>
            <Text style={styles.emptyText}>Shopping list is empty</Text>
          </View>
        }
      />

      {/* Clear Button */}
      {checkedCount > 0 && (
        <TouchableOpacity style={styles.clearBtn} onPress={clearChecked}>
          <Text style={styles.clearBtnText}>Clear Checked Items</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  summary: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: '#1a1a2e',
    borderRadius: 10,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#2a2a3e',
  },
  summaryValue: { fontSize: 20, fontWeight: 'bold', color: '#fff' },
  summaryLabel: { fontSize: 11, color: '#888', marginTop: 2 },
  list: { gap: 6, paddingBottom: 16 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a1a2e',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: '#2a2a3e',
  },
  itemChecked: { opacity: 0.5 },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#4ADE80',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  checkMark: { color: '#4ADE80', fontSize: 14, fontWeight: 'bold' },
  emptyCheck: { color: 'transparent', fontSize: 14 },
  itemContent: { flex: 1 },
  itemName: { fontSize: 14, fontWeight: '600', color: '#fff' },
  itemNameChecked: { textDecorationLine: 'line-through', color: '#666' },
  itemDetails: { fontSize: 12, color: '#888', marginTop: 2 },
  itemCost: { fontSize: 14, fontWeight: 'bold', color: '#4ADE80', marginLeft: 8 },
  clearBtn: {
    backgroundColor: '#F87171',
    borderRadius: 10,
    padding: 12,
    alignItems: 'center',
    marginTop: 12,
  },
  clearBtnText: { fontSize: 14, fontWeight: 'bold', color: '#fff' },
  empty: { padding: 32, alignItems: 'center' },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyText: { fontSize: 16, color: '#888' },
});
