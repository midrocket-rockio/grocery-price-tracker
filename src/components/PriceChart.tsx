import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { generatePriceChartData, formatChartDataForDisplay, LineChartData } from '../services/chartVisualization';
import { PricePoint } from '../types/grocery';

interface PriceChartProps {
  pricePoints: PricePoint[];
  title?: string;
}

export default function PriceChart({ pricePoints, title = 'Price History' }: PriceChartProps) {
  const chartData = generatePriceChartData(pricePoints);
  const display = formatChartDataForDisplay(chartData);

  if (pricePoints.length < 2) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.empty}>Need at least 2 data points to show chart</Text>
      </View>
    );
  }

  const maxPrice = Math.max(...chartData.datasets[0].data);
  const minPrice = Math.min(...chartData.datasets[0].data);
  const range = maxPrice - minPrice || 1;

  // Simple text-based bar chart
  const barHeight = 200;
  const barWidth = 30;
  const gap = 4;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>

      {/* Price range */}
      <View style={styles.rangeRow}>
        <Text style={styles.rangeLabel}>High: ${maxPrice.toFixed(2)}</Text>
        <Text style={styles.rangeLabel}>Low: ${minPrice.toFixed(2)}</Text>
      </View>

      {/* Bar chart visualization */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chartArea}>
        <View style={styles.barsContainer}>
          {chartData.datasets[0].data.map((val, i) => {
            const height = ((val - minPrice) / range) * barHeight;
            const normalizedHeight = Math.max(height, 4);
            return (
              <View key={i} style={styles.barColumn}>
                <Text style={styles.barValue}>${val.toFixed(2)}</Text>
                <View style={[styles.bar, { height: normalizedHeight }]}>
                  <Text style={styles.barLabel}>{chartData.labels[i]}</Text>
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>

      {/* Data table */}
      <View style={styles.table}>
        <Text style={styles.tableTitle}>Data Points</Text>
        {chartData.labels.map((label, i) => (
          <View key={i} style={styles.tableRow}>
            <Text style={styles.tableLabel}>{label}</Text>
            <Text style={styles.tableValue}>${chartData.datasets[0].data[i].toFixed(2)}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: '#1a1a2e', padding: 16 },
  title: { fontSize: 18, fontWeight: 'bold', color: '#e94560', marginBottom: 8 },
  empty: { color: '#666', textAlign: 'center', marginTop: 40 },
  rangeRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  rangeLabel: { color: '#888', fontSize: 13 },
  chartArea: { maxHeight: 260, marginBottom: 16 },
  barsContainer: { flexDirection: 'row', alignItems: 'flex-end', paddingBottom: 24 },
  barColumn: { alignItems: 'center', marginRight: gap },
  barValue: { color: '#ccc', fontSize: 10, marginBottom: 2 },
  bar: {
    width: 30,
    backgroundColor: '#e94560',
    borderRadius: 4,
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: 2,
  },
  barLabel: { color: '#fff', fontSize: 8, writingDirection: 'rtl' },
  table: { marginTop: 8 },
  tableTitle: { color: '#888', fontSize: 13, marginBottom: 4 },
  tableRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: '#0f3460',
  },
  tableLabel: { color: '#aaa', fontSize: 13 },
  tableValue: { color: '#53d769', fontSize: 13 },
});
