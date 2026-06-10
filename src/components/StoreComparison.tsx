import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { compareStorePrices, findCheapestStore } from '../services/storeComparison';

interface StoreComparisonProps {
  itemName: string;
  storePrices: Map<string, number>;
}

export default function StoreComparison({ itemName, storePrices }: StoreComparisonProps) {
  const comparisons = compareStorePrices(itemName, storePrices);
  const cheapest = findCheapestStore(storePrices);

  if (storePrices.size === 0) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Store Comparison</Text>
        <Text style={styles.empty}>No store prices available</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Store Comparison: {itemName}</Text>

      {/* Cheapest badge */}
      {cheapest && (
        <View style={styles.cheapestBadge}>
          <Text style={styles.cheapestText}>
            🏆 Best price: ${cheapest.price.toFixed(2)} at {cheapest.store}
          </Text>
        </View>
      )}

      {/* Comparison list */}
      {comparisons.map((comp, i) => (
        <View
          key={comp.store}
          style={[
            styles.storeCard,
            comp.store === cheapest?.store && styles.storeCardBest,
          ]}
        >
          <View style={styles.storeRank}>
            <Text style={styles.rankText}>#{i + 1}</Text>
          </View>
          <View style={styles.storeInfo}>
            <Text style={styles.storeName}>{comp.store}</Text>
            <Text style={styles.storePrice}>${comp.itemPrice.toFixed(2)}</Text>
            {comp.savings > 0 && (
              <Text style={styles.savingsText}>💰 Save ${comp.savings.toFixed(2)}</Text>
            )}
            {comp.savings < 0 && (
              <Text style={styles.expensiveText}>
                ⚠️ ${Math.abs(comp.savings).toFixed(2)} above average
              </Text>
            )}
          </View>
          <View style={styles.storeStats}>
            <Text style={styles.statLabel}>Avg: ${comp.avgPrice.toFixed(2)}</Text>
            <Text style={styles.statLabel}>Range: ${comp.minPrice.toFixed(2)} - ${comp.maxPrice.toFixed(2)}</Text>
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1a2e', padding: 16 },
  title: { fontSize: 18, fontWeight: 'bold', color: '#e94560', marginBottom: 12 },
  empty: { color: '#666', textAlign: 'center', marginTop: 40 },
  cheapestBadge: {
    backgroundColor: '#16213e',
    borderRadius: 10,
    padding: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#53d769',
  },
  cheapestText: { color: '#53d769', fontSize: 15, fontWeight: 'bold' },
  storeCard: {
    flexDirection: 'row',
    backgroundColor: '#16213e',
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#0f3460',
  },
  storeCardBest: {
    borderColor: '#53d769',
    backgroundColor: '#16213e',
  },
  storeRank: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#0f3460',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankText: { color: '#e94560', fontSize: 14, fontWeight: 'bold' },
  storeInfo: { flex: 1, marginLeft: 12 },
  storeName: { color: '#fff', fontSize: 15, fontWeight: '600' },
  storePrice: { color: '#53d769', fontSize: 18, fontWeight: 'bold', marginTop: 2 },
  savingsText: { color: '#53d769', fontSize: 12, marginTop: 2 },
  expensiveText: { color: '#ff6b6b', fontSize: 12, marginTop: 2 },
  storeStats: { alignItems: 'flex-end' },
  statLabel: { color: '#888', fontSize: 11 },
});
