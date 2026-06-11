// ─── Store Comparison Component ─────────────────────────────────

import React from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { usePriceStore } from '@/stores/priceStore';

export default function StoreComparison() {
  const items = usePriceStore((s) => s.items);

  const renderStoreRow = ({ item }: { item: typeof item.stores[0] }) => (
    <View style={styles.storeRow}>
      <Text style={styles.storeName}>{item.storeName}</Text>
      <Text style={styles.storePrice}>
        ${item.price.toFixed(2)}
        {item.onSale && (
          <Text style={styles.saleBadge}> SALE ${item.salePrice?.toFixed(2)}</Text>
        )}
      </Text>
      <Text style={styles.storeStock}>{item.inStock ? '✅' : '❌'}</Text>
    </View>
  );

  return (
    <FlatList
      data={items}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <View style={styles.itemCard}>
          <Text style={styles.itemName}>{item.name}</Text>
          <Text style={styles.itemCategory}>{item.category}</Text>
          <View style={styles.priceSummary}>
            <Text style={styles.priceLabel}>Lowest: </Text>
            <Text style={styles.priceValue}>${item.lowestPrice.toFixed(2)}</Text>
            <Text style={styles.priceLabel}>Avg: </Text>
            <Text style={styles.avgPrice}>${item.avgPrice.toFixed(2)}</Text>
          </View>
          {item.stores.length > 0 && (
            <FlatList
              data={item.stores}
              keyExtractor={(s) => s.storeId}
              renderItem={renderStoreRow}
              contentContainerStyle={styles.storesList}
              scrollEnabled={false}
            />
          )}
        </View>
      )}
      ListEmptyComponent={
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>🏪</Text>
          <Text style={styles.emptyText}>No items to compare</Text>
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  itemCard: {
    backgroundColor: '#1a1a2e',
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#2a2a3e',
  },
  itemName: { fontSize: 16, fontWeight: 'bold', color: '#fff' },
  itemCategory: { fontSize: 12, color: '#888', marginTop: 2 },
  priceSummary: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    gap: 4,
  },
  priceLabel: { fontSize: 13, color: '#888' },
  priceValue: { fontSize: 16, fontWeight: 'bold', color: '#4ADE80' },
  avgPrice: { fontSize: 13, color: '#aaa' },
  storesList: { marginTop: 8, paddingTop: 8, borderTopWidth: 1, borderTopColor: '#2a2a3e' },
  storeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  storeName: { fontSize: 13, color: '#ccc', flex: 1 },
  storePrice: { fontSize: 13, color: '#fff', fontWeight: '600' },
  saleBadge: { color: '#F87171' },
  storeStock: { fontSize: 14 },
  empty: { padding: 32, alignItems: 'center' },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyText: { fontSize: 16, color: '#888' },
});
