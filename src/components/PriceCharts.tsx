// ─── Price Charts Component ─────────────────────────────────────

import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { usePriceStore } from '@/stores/priceStore';

export default function PriceCharts() {
  const items = usePriceStore((s) => s.items);

  const MAX_POINTS = 30;

  const renderMiniChart = (history: typeof items[0]['priceHistory']) => {
    if (history.length < 2) return null;
    const recent = history.slice(-MAX_POINTS);
    const prices = recent.map((p) => p.price);
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    const range = max - min || 1;
    const height = 40;
    const barWidth = 4;
    const gap = 2;

    return (
      <View style={styles.chartContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.chart}>
            {prices.map((price, i) => {
              const barHeight = ((price - min) / range) * (height - 4) + 4;
              const isLowest = price === min;
              const isHighest = price === max;
              return (
                <View
                  key={i}
                  style={[
                    styles.bar,
                    {
                      height: barHeight,
                      backgroundColor: isLowest ? '#4ADE80' : isHighest ? '#F87171' : '#3B82F6',
                      marginLeft: i > 0 ? gap : 0,
                    },
                  ]}
                />
              );
            })}
          </View>
        </ScrollView>
        <View style={styles.chartLabels}>
          <Text style={styles.chartMin}>${min.toFixed(2)}</Text>
          <Text style={styles.chartMax}>${max.toFixed(2)}</Text>
        </View>
      </View>
    );
  };

  const renderPriceCard = ({ item }: { item: typeof items[0] }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.cardTitle}>{item.name}</Text>
        <View style={styles.priceBadge}>
          <Text style={styles.currentPrice}>${item.currentPrice.toFixed(2)}</Text>
        </View>
      </View>
      <View style={styles.statsRow}>
        <View style={styles.stat}>
          <Text style={styles.statLabel}>Low</Text>
          <Text style={[styles.statValue, { color: '#4ADE80' }]}>${item.lowestPrice.toFixed(2)}</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statLabel}>Avg</Text>
          <Text style={[styles.statValue, { color: '#3B82F6' }]}>${item.avgPrice.toFixed(2)}</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statLabel}>High</Text>
          <Text style={[styles.statValue, { color: '#F87171' }]}>${item.highestPrice.toFixed(2)}</Text>
        </View>
      </View>
      {renderMiniChart(item.priceHistory)}
      <Text style={styles.updateTime}>
        Last updated: {new Date(item.lastUpdated).toLocaleDateString()}
      </Text>
    </View>
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.list}>
      {items.map((item) => (
        <React.Fragment key={item.id}>
          {renderPriceCard({ item })}
        </React.Fragment>
      ))}
      {items.length === 0 && (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>📈</Text>
          <Text style={styles.emptyText}>No price data yet</Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  list: { padding: 16, gap: 12 },
  card: {
    backgroundColor: '#1a1a2e',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#2a2a3e',
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { fontSize: 16, fontWeight: 'bold', color: '#fff' },
  priceBadge: {
    backgroundColor: '#2a2a3e',
    borderRadius: 8,
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  currentPrice: { fontSize: 16, fontWeight: 'bold', color: '#4ADE80' },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#2a2a3e',
  },
  stat: { alignItems: 'center' },
  statLabel: { fontSize: 11, color: '#666' },
  statValue: { fontSize: 14, fontWeight: 'bold' },
  chartContainer: { marginTop: 10 },
  chart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: 40,
  },
  bar: {
    width: 4,
    borderRadius: 2,
  },
  chartLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  chartMin: { fontSize: 10, color: '#4ADE80' },
  chartMax: { fontSize: 10, color: '#F87171' },
  updateTime: { fontSize: 11, color: '#666', marginTop: 6, textAlign: 'right' },
  empty: { padding: 32, alignItems: 'center' },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyText: { fontSize: 16, color: '#888' },
});
