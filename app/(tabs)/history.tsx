import React, { useMemo } from 'react';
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
import { usePriceAlerts, useMonthlySavings } from '../../src/hooks/useHapticFeedback';
import { useHapticFeedback } from '../../src/hooks/useHapticFeedback';
import { ProductCard } from '../../src/components/ProductCard';
import { Card, SectionHeader, Badge } from '../../src/components/Card';
import { AdBanner } from '../../src/components/AdBanner';

export default function HistoryScreen() {
  const items = usePriceStore((s) => s.items);
  const { alerts, markRead } = usePriceAlerts();
  const { savings, totalSaved, totalSpent } = useMonthlySavings();
  const haptic = useHapticFeedback();

  const [selectedProduct, setSelectedProduct] = React.useState<string | null>(null);
  const [viewMode, setViewMode] = React.useState<'products' | 'alerts' | 'savings'>('products');

  const selectedProductData = useMemo(() => {
    if (!selectedProduct) return null;
    const item = items.find((i) => i.id === selectedProduct);
    if (!item) return null;
    return {
      ...item,
      allPrices: [...item.priceHistory, { price: item.price, store: item.store, date: item.date }],
    };
  }, [selectedProduct, items]);

  const chartData = useMemo(() => {
    if (!selectedProductData) return [];
    return selectedProductData.allPrices.map((p: any, i: number) => ({
      label: `${p.store.slice(0, 4)}`,
      value: p.price,
    }));
  }, [selectedProductData]);

  const handleDeleteItem = (itemId: string, itemName: string) => {
    Alert.alert(
      'Eliminar producto',
      `¿Eliminar "${itemName}" y todo su historial?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => {
            usePriceStore.getState().deleteItem(itemId);
            setSelectedProduct(null);
            haptic('success');
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>📊 Historial de Precios</Text>
        <Text style={styles.headerSubtitle}>
          {items.filter((i) => i.priceHistory.length > 0).length} con historial
        </Text>
      </View>

      {/* View Mode Tabs */}
      <View style={styles.tabBar}>
        {[
          { key: 'products' as const, label: 'Productos', icon: '📦' },
          { key: 'alerts' as const, label: 'Alertas', icon: '🔔', badge: alerts.filter((a) => !a.read).length },
          { key: 'savings' as const, label: 'Ahorro', icon: '💰' },
        ].map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tab, viewMode === tab.key && styles.tabActive]}
            onPress={() => setViewMode(tab.key)}
          >
            <Text style={[styles.tabIcon, viewMode === tab.key && styles.tabIconActive]}>
              {tab.icon}
            </Text>
            <Text style={[styles.tabLabel, viewMode === tab.key && styles.tabLabelActive]}>
              {tab.label}
            </Text>
            {tab.badge !== undefined && tab.badge > 0 && (
              <View style={styles.tabBadge}>
                <Text style={styles.tabBadgeText}>{tab.badge}</Text>
              </View>
            )}
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {viewMode === 'products' && (
          <>
            {/* Product Detail View */}
            {selectedProductData ? (
              <Card>
                <View style={styles.detailHeader}>
                  <TouchableOpacity onPress={() => setSelectedProduct(null)}>
                    <Text style={styles.backBtn}>← Volver</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => handleDeleteItem(selectedProductData.id, selectedProductData.name)}
                  >
                    <Text style={styles.deleteBtn}>🗑 Eliminar</Text>
                  </TouchableOpacity>
                </View>

                <Text style={styles.detailName}>{selectedProductData.name}</Text>
                <Text style={styles.detailStore}>{selectedProductData.store}</Text>
                <Text style={styles.detailPrice}>${selectedProductData.price.toFixed(2)}</Text>

                {selectedProductData.previousPrice && (
                  <View style={styles.detailPrevRow}>
                    <Text style={styles.detailPrevLabel}>Anterior:</Text>
                    <Text style={styles.detailPrev}>${selectedProductData.previousPrice.toFixed(2)}</Text>
                    {selectedProductData.price < selectedProductData.previousPrice && (
                      <Text style={styles.detailSavings}>
                        ↓ ${((selectedProductData.previousPrice - selectedProductData.price)).toFixed(2)}
                      </Text>
                    )}
                  </View>
                )}

                {/* Price Chart */}
                <View style={styles.chartContainer}>
                  <Text style={styles.chartTitle}>Historial de Precios</Text>
                  <SimpleLineChart data={chartData} />
                </View>

                {/* Price History List */}
                <Text style={styles.historyTitle}>Historial Completo</Text>
                {selectedProductData.allPrices.map((p: any, i: number) => (
                  <View key={i} style={styles.historyEntry}>
                    <View style={styles.historyEntryLeft}>
                      <Text style={styles.historyEntryPrice}>${p.price.toFixed(2)}</Text>
                      <Text style={styles.historyEntryStore}>{p.store}</Text>
                    </View>
                    <Text style={styles.historyEntryDate}>
                      {new Date(p.date).toLocaleDateString('es-MX', {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </Text>
                  </View>
                ))}
              </Card>
            ) : (
              <>
                <SectionHeader
                  title="Productos con Historial"
                  subtitle="Toca para ver detalles"
                />
                {items.filter((i) => i.priceHistory.length > 0).length === 0 ? (
                  <Card>
                    <View style={styles.emptyState}>
                      <Text style={styles.emptyIcon}>📊</Text>
                      <Text style={styles.emptyTitle}>Sin historial</Text>
                      <Text style={styles.emptyText}>
                        Agrega múltiples precios para ver el historial
                      </Text>
                    </View>
                  </Card>
                ) : (
                  items
                    .filter((i) => i.priceHistory.length > 0)
                    .map((item) => (
                      <ProductCard
                        key={item.id}
                        name={item.name}
                        price={item.price}
                        store={item.store}
                        category={item.category}
                        previousPrice={item.previousPrice}
                        trend={usePriceStore.getState().getPriceTrend(item.id)}
                        historyCount={item.priceHistory.length}
                        onPress={() => {
                          setSelectedProduct(item.id);
                          haptic('light');
                        }}
                      />
                    ))
                )}
              </>
            )}
          </>
        )}

        {viewMode === 'alerts' && (
          <>
            <SectionHeader
              title="Alertas de Bajada de Precio"
              subtitle={`${alerts.filter((a) => !a.read).length} sin leer`}
            />
            {alerts.length === 0 ? (
              <Card>
                <View style={styles.emptyState}>
                  <Text style={styles.emptyIcon}>🔔</Text>
                  <Text style={styles.emptyTitle}>Sin alertas</Text>
                  <Text style={styles.emptyText}>
                    Recibirás una alerta cuando un producto baje de precio
                  </Text>
                </View>
              </Card>
            ) : (
              alerts.map((alert) => (
                <Card key={alert.id}>
                  <View style={styles.alertRow}>
                    <View style={styles.alertIcon}>
                      <Text style={styles.alertIconText}>📉</Text>
                    </View>
                    <View style={styles.alertContent}>
                      <Text style={styles.alertProduct}>
                        {alert.productName}
                      </Text>
                      <View style={styles.alertPrices}>
                        <Text style={styles.alertOldPrice}>
                          ${alert.previousPrice.toFixed(2)}
                        </Text>
                        <Text style={styles.alertArrow}>→</Text>
                        <Text style={styles.alertNewPrice}>
                          ${alert.newPrice.toFixed(2)}
                        </Text>
                      </View>
                      <Text style={styles.alertDrop}>
                        ↓ Bajó {alert.dropPercentage}%
                      </Text>
                      <Text style={styles.alertDate}>
                        {new Date(alert.date).toLocaleDateString('es-MX', {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </Text>
                    </View>
                    {!alert.read && <View style={styles.unreadDot} />}
                  </View>
                  {!alert.read && (
                    <TouchableOpacity
                      style={styles.markReadBtn}
                      onPress={() => {
                        markRead(alert.id);
                        haptic('light');
                      }}
                    >
                      <Text style={styles.markReadText}>Marcar como leída</Text>
                    </TouchableOpacity>
                  )}
                </Card>
              ))
            )}
          </>
        )}

        {viewMode === 'savings' && (
          <>
            <Card>
              <Text style={styles.savingsSummaryTitle}>Resumen de Ahorro</Text>
              <View style={styles.savingsSummaryRow}>
                <View style={styles.savingsSummaryItem}>
                  <Text style={styles.savingsSummaryLabel}>Total Gastado</Text>
                  <Text style={styles.savingsSummaryValue}>${totalSpent.toFixed(2)}</Text>
                </View>
                <View style={styles.savingsDivider} />
                <View style={styles.savingsSummaryItem}>
                  <Text style={styles.savingsSummaryLabel}>Total Ahorrado</Text>
                  <Text style={[styles.savingsSummaryValue, { color: '#51cf66' }]}>
                    ${totalSaved.toFixed(2)}
                  </Text>
                </View>
              </View>
            </Card>

            {savings.length === 0 ? (
              <Card>
                <View style={styles.emptyState}>
                  <Text style={styles.emptyIcon}>💰</Text>
                  <Text style={styles.emptyTitle}>Sin datos</Text>
                  <Text style={styles.emptyText}>
                    Agrega productos con historial para ver el ahorro mensual
                  </Text>
                </View>
              </Card>
            ) : (
              savings.map((month) => (
                <Card key={month.month}>
                  <View style={styles.monthRow}>
                    <Text style={styles.monthLabel}>
                      {new Date(month.month + '-01').toLocaleDateString('es-MX', {
                        month: 'long',
                        year: 'numeric',
                      })}
                    </Text>
                    <Text style={styles.monthSaved}>-${month.totalSaved.toFixed(2)}</Text>
                  </View>
                  <View style={styles.monthStats}>
                    <Badge label={`${month.itemsTracked} tracked`} color="#fff" backgroundColor="#74c0fc" />
                    <Badge label={`${month.priceDrops} drops`} color="#fff" backgroundColor="#ffd43b" />
                    <Text style={styles.monthSpent}>Gastado: ${month.totalSpent.toFixed(2)}</Text>
                  </View>
                </Card>
              ))
            )}
          </>
        )}

        <AdBanner size="banner" />
      </ScrollView>
    </SafeAreaView>
  );
}

function SimpleLineChart({ data }: { data: { label: string; value: number }[] }) {
  if (data.length === 0) {
    return (
      <View style={styles.chartEmpty}>
        <Text style={styles.chartEmptyText}>Sin datos suficientes</Text>
      </View>
    );
  }

  const values = data.map((d) => d.value);
  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);
  const range = maxVal - minVal || 1;
  const w = 280;
  const h = 120;
  const pad = 30;
  const cw = w - pad * 2;
  const ch = h - pad * 2;

  const points = data.map((d, i) => ({
    x: pad + (i / Math.max(data.length - 1, 1)) * cw,
    y: pad + ch - ((d.value - minVal) / range) * ch,
  }));

  const pathD = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaD = pathD + ` L ${points[points.length - 1].x} ${h - pad} L ${points[0].x} ${h - pad} Z`;

  return (
    <View style={styles.chartSvgContainer}>
      <svg width={w} height={h} style={styles.chartSvg}>
        <defs>
          <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#51cf66" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#51cf66" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        {points.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r="4" fill="#51cf66" />
        ))}
        <path d={pathD} fill="none" stroke="#51cf66" strokeWidth="2.5" />
        <path d={areaD} fill="url(#chartGrad)" />
        {data.map((d, i) => {
          const x = pad + (i / Math.max(data.length - 1, 1)) * cw;
          return (
            <text key={i} x={x} y={h - 6} fontSize="9" fill="#666" textAnchor="middle">
              {d.label}
            </text>
          );
        })}
      </svg>
    </View>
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
    paddingBottom: 12,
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
  tabBar: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 8,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#1a1a2e',
    gap: 6,
    position: 'relative',
  },
  tabActive: {
    backgroundColor: '#51cf6620',
    borderColor: '#51cf66',
    borderWidth: 1,
  },
  tabIcon: { fontSize: 14 },
  tabIconActive: {},
  tabLabel: {
    fontSize: 13,
    color: '#888',
    fontWeight: '600',
  },
  tabLabelActive: {
    color: '#51cf66',
  },
  tabBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#ff6b6b',
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  tabBadgeText: {
    fontSize: 10,
    color: '#fff',
    fontWeight: 'bold',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  detailHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  backBtn: {
    fontSize: 14,
    color: '#74c0fc',
    fontWeight: '600',
  },
  deleteBtn: {
    fontSize: 14,
    color: '#ff6b6b',
    fontWeight: '600',
  },
  detailName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  detailStore: {
    fontSize: 14,
    color: '#888',
    marginBottom: 8,
  },
  detailPrice: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#51cf66',
    marginBottom: 8,
  },
  detailPrevRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#2a2a3e',
  },
  detailPrevLabel: {
    fontSize: 13,
    color: '#888',
  },
  detailPrev: {
    fontSize: 14,
    color: '#aaa',
    textDecorationLine: 'line-through',
  },
  detailSavings: {
    fontSize: 13,
    color: '#51cf66',
    fontWeight: '600',
  },
  chartContainer: {
    marginBottom: 16,
  },
  chartTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 8,
  },
  chartSvgContainer: {
    alignItems: 'center',
  },
  chartSvg: {},
  chartEmpty: {
    padding: 20,
    alignItems: 'center',
  },
  chartEmptyText: {
    color: '#666',
    fontSize: 13,
  },
  historyTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 8,
  },
  historyEntry: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a3e',
  },
  historyEntryLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  historyEntryPrice: {
    fontSize: 15,
    fontWeight: '700',
    color: '#51cf66',
  },
  historyEntryStore: {
    fontSize: 12,
    color: '#888',
  },
  historyEntryDate: {
    fontSize: 12,
    color: '#888',
  },
  alertRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
    position: 'relative',
  },
  alertIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#ff6b6b20',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  alertIconText: {
    fontSize: 18,
  },
  alertContent: {
    flex: 1,
  },
  alertProduct: {
    fontSize: 15,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 4,
  },
  alertPrices: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  alertOldPrice: {
    fontSize: 14,
    color: '#888',
    textDecorationLine: 'line-through',
  },
  alertArrow: {
    fontSize: 14,
    color: '#555',
  },
  alertNewPrice: {
    fontSize: 14,
    fontWeight: '700',
    color: '#51cf66',
  },
  alertDrop: {
    fontSize: 12,
    color: '#ff6b6b',
    fontWeight: '600',
    marginTop: 2,
  },
  alertDate: {
    fontSize: 11,
    color: '#666',
    marginTop: 4,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#51cf66',
    position: 'absolute',
    top: 16,
    right: 0,
  },
  markReadBtn: {
    paddingVertical: 8,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#2a2a3e',
    marginTop: 4,
  },
  markReadText: {
    fontSize: 13,
    color: '#74c0fc',
    fontWeight: '600',
  },
  savingsSummaryTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 12,
  },
  savingsSummaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  savingsSummaryItem: {
    alignItems: 'center',
  },
  savingsSummaryLabel: {
    fontSize: 12,
    color: '#888',
    marginBottom: 4,
  },
  savingsSummaryValue: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#ffd43b',
  },
  savingsDivider: {
    width: 1,
    height: 50,
    backgroundColor: '#2a2a3e',
  },
  monthRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  monthLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: '#fff',
    textTransform: 'capitalize',
  },
  monthSaved: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#51cf66',
  },
  monthStats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  monthSpent: {
    fontSize: 12,
    color: '#888',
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
