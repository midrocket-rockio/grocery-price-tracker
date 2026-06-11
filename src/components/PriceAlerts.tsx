// ─── Price Alerts Component ─────────────────────────────────────

import React from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import { usePriceStore } from '@/stores/priceStore';

export default function PriceAlerts() {
  const alerts = usePriceStore((s) => s.alerts);
  const removeAlert = usePriceStore((s) => s.removeAlert);
  const addAlert = usePriceStore((s) => s.addAlert);

  const toggleAlert = (id: string) => {
    const alert = alerts.find((a) => a.id === id);
    if (alert) {
      removeAlert(id);
      addAlert({ ...alert, id: undefined, isActive: !alert.isActive });
    }
  };

  const renderAlert = ({ item }: { item: typeof alerts[0] }) => (
    <View style={[styles.card, !item.isActive && styles.cardInactive]}>
      <View style={styles.cardHeader}>
        <View>
          <Text style={styles.itemName}>{item.itemName}</Text>
          <Text style={styles.priceInfo}>
            Current: ${item.currentPrice.toFixed(2)} → Target: ${item.targetPrice.toFixed(2)}
          </Text>
        </View>
        <TouchableOpacity onPress={() => toggleAlert(item.id)}>
          <View style={[styles.toggle, item.isActive && styles.toggleActive]}>
            <Text style={styles.toggleText}>{item.isActive ? 'ON' : 'OFF'}</Text>
          </View>
        </TouchableOpacity>
      </View>
      <View style={styles.alertType}>
        <Text style={styles.alertTypeText}>
          {item.notificationType === 'below' ? '⬇️ Price below target' :
           item.notificationType === 'drop' ? '📉 Price drop' : '📈 Price increase'}
        </Text>
      </View>
      {item.triggeredAt && (
        <Text style={styles.triggered}>
          ✅ Triggered on {new Date(item.triggeredAt).toLocaleDateString()}
        </Text>
      )}
      <TouchableOpacity onPress={() => removeAlert(item.id)}>
        <Text style={styles.deleteText}>Remove Alert</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <FlatList
      data={alerts}
      keyExtractor={(item) => item.id}
      renderItem={renderAlert}
      contentContainerStyle={styles.list}
      ListEmptyComponent={
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>🔔</Text>
          <Text style={styles.emptyText}>No price alerts set</Text>
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  list: { padding: 16, gap: 10 },
  card: {
    backgroundColor: '#1a1a2e',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#2a2a3e',
  },
  cardInactive: { opacity: 0.5 },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemName: { fontSize: 16, fontWeight: 'bold', color: '#fff' },
  priceInfo: { fontSize: 13, color: '#888', marginTop: 2 },
  toggle: {
    backgroundColor: '#333',
    borderRadius: 12,
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  toggleActive: { backgroundColor: '#4ADE80' },
  toggleText: { fontSize: 11, fontWeight: 'bold', color: '#fff' },
  alertType: { marginTop: 6 },
  alertTypeText: { fontSize: 12, color: '#aaa' },
  triggered: { fontSize: 12, color: '#4ADE80', marginTop: 4 },
  deleteText: { fontSize: 12, color: '#F87171', marginTop: 6 },
  empty: { padding: 32, alignItems: 'center' },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyText: { fontSize: 16, color: '#888' },
});
