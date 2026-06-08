import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { usePriceStore } from '../../src/stores/priceStore';
import { usePriceStats, useHapticFeedback } from '../../src/hooks/useHapticFeedback';
import { ProductCard } from '../../src/components/ProductCard';
import { Card, StatCard, SectionHeader, Badge } from '../../src/components/Card';
import { AdBanner } from '../../src/components/AdBanner';

export default function HomeScreen() {
  const items = usePriceStore((s) => s.items);
  const stats = usePriceStats();
  const haptic = useHapticFeedback();
  const [refreshing, setRefreshing] = React.useState(false);

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  }, []);

  const bestPrices = useMemo(() => {
    const storeMap: Record<string, Record<string, number>> = {};
    for (const item of items) {
      const allPoints = [...item.priceHistory, { price: item.price, store: item.store, date: item.date }];
      for (const p of allPoints) {
        if (!storeMap[p.store]) storeMap[p.store] = {};
        if (!storeMap[p.store][item.name] || p.price < storeMap[p.store][item.name]) {
          storeMap[p.store][item.name] = p.price;
        }
      }
    }
    return storeMap;
  }, [items]);

  const storeNames = useMemo(() => [...new Set(items.map((i) => i.store))], [items]);

  const totalSavings = useMemo(() => {
    return items.reduce((sum, item) => {
      if (item.previousPrice && item.price < item.previousPrice) {
        return sum + (item.previousPrice - item.price);
      }
      return sum;
    }, 0);
  }, [items]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>🛒 Grocery Price Tracker</Text>
          <Text style={styles.headerSubtitle}>Rastreador de Precios del Super</Text>
        </View>
        <View style={styles.headerBadge}>
          <Text style={styles.headerBadgeText}>{stats.totalItems} productos</Text>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#51cf66" />
        }
      >
        {/* Stats Overview */}
        <Card>
          <View style={styles.statsRow}>
            <StatCard value={stats.totalItems} label="Productos" icon="📦" color="#51cf66" />
            <StatCard value={`$${stats.averagePrice.toFixed(2)}`} label="Promedio" icon="💰" color="#ffd43b" />
            <StatCard value={stats.totalStores} label="Tiendas" icon="🏪" color="#74c0fc" />
          </View>
          <View style={styles.savingsRow}>
            <Text style={styles.savingsLabel}>Ahorro total:</Text>
            <Text style={styles.savingsValue}>${totalSavings.toFixed(2)}</Text>
          </View>
        </Card>

        {/* Store Comparison */}
        {storeNames.length > 1 && (
          <Card>
            <Text style={styles.sectionTitle}>Comparación por Tienda</Text>
            {storeNames.map((store) => {
              const storeItems = items.filter((i) => i.store === store);
              const storeTotal = storeItems.reduce((sum, i) => sum + i.price, 0);
              return (
                <View key={store} style={styles.storeRow}>
                  <View style={styles.storeInfo}>
                    <Text style={styles.storeName}>{store}</Text>
                    <Text style={styles.storeCount}>{storeItems.length} productos</Text>
                  </View>
                  <Text style={styles.storeTotal}>${storeTotal.toFixed(2)}</Text>
                </View>
              );
            })}
          </Card>
        )}

        {/* Categories */}
        <Card>
          <Text style={styles.sectionTitle}>Categorías</Text>
          <View style={styles.categoriesRow}>
            {Object.entries(items.length > 0 ? usePriceStore.getState().getCategoriesCount() : {}).map(
              ([cat, count]) => (
                <Badge
                  key={cat}
                  label={`${cat.slice(0, 8)}… ${count}`}
                  color="#1e1e2e"
                  backgroundColor="#51cf66"
                />
              )
            )}
          </View>
        </Card>

        {/* Products */}
        <SectionHeader
          title="Productos Registrados"
          subtitle={`${items.length} productos`}
        />
        {items.length === 0 ? (
          <Card>
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>🛒</Text>
              <Text style={styles.emptyTitle}>No hay productos registrados</Text>
              <Text style={styles.emptyText}>
                Agrega un producto para empezar a rastrear precios
              </Text>
            </View>
          </Card>
        ) : (
          items.map((item) => (
            <ProductCard
              key={item.id}
              name={item.name}
              price={item.price}
              store={item.store}
              category={item.category}
              previousPrice={item.previousPrice}
              trend={usePriceStore.getState().getPriceTrend(item.id)}
              historyCount={item.priceHistory.length}
              onAddToShoppingList={() => {
                haptic('selection');
                usePriceStore.getState().addToShoppingList(item.id);
              }}
            />
          ))
        )}

        {/* Ad Banner */}
        <AdBanner size="banner" />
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  headerBadge: {
    backgroundColor: '#51cf6620',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  headerBadgeText: {
    fontSize: 12,
    color: '#51cf66',
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 12,
  },
  savingsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#2a2a3e',
  },
  savingsLabel: {
    fontSize: 13,
    color: '#888',
  },
  savingsValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#51cf66',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 12,
  },
  storeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a3e',
  },
  storeInfo: {
    flex: 1,
  },
  storeName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
  storeCount: {
    fontSize: 12,
    color: '#888',
    marginTop: 2,
  },
  storeTotal: {
    fontSize: 15,
    fontWeight: '700',
    color: '#ffd43b',
  },
  categoriesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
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
    lineHeight: 20,
  },
});
