import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput } from 'react-native';
import { PriceAlert, createPriceAlert, removePriceAlert, getActiveAlerts } from '../services/priceAlertService';

interface PriceAlertsProps {
  alerts: PriceAlert[];
  onAddAlert: (alert: PriceAlert) => void;
  onRemoveAlert: (id: string) => void;
}

export default function PriceAlerts({ alerts, onAddAlert, onRemoveAlert }: PriceAlertsProps) {
  const [itemName, setItemName] = React.useState('');
  const [threshold, setThreshold] = React.useState('');
  const [direction, setDirection] = React.useState<'below' | 'above'>('below');

  const activeAlerts = getActiveAlerts(alerts, '');

  const handleAdd = () => {
    if (!itemName || !threshold) return;
    const alert = createPriceAlert(
      `item_${Date.now()}`,
      itemName,
      parseFloat(threshold),
      direction
    );
    onAddAlert(alert);
    setItemName('');
    setThreshold('');
  };

  const formatDate = (ts: number): string => {
    return new Date(ts).toLocaleDateString();
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Price Alerts</Text>

      {/* Add alert form */}
      <View style={styles.form}>
        <Text style={styles.formLabel}>Item Name</Text>
        <TextInput
          style={styles.input}
          value={itemName}
          onChangeText={setItemName}
          placeholder="e.g. Milk"
          placeholderTextColor="#666"
        />

        <Text style={styles.formLabel}>Alert When Price</Text>
        <View style={styles.directionRow}>
          <TouchableOpacity
            style={[styles.dirBtn, direction === 'below' && styles.dirBtnActive]}
            onPress={() => setDirection('below')}
          >
            <Text style={[styles.dirText, direction === 'below' && styles.dirTextActive]}>
              Goes Below $
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.dirBtn, direction === 'above' && styles.dirBtnActive]}
            onPress={() => setDirection('above')}
          >
            <Text style={[styles.dirText, direction === 'above' && styles.dirTextActive]}>
              Goes Above $
            </Text>
          </TouchableOpacity>
        </View>

        <TextInput
          style={styles.input}
          value={threshold}
          onChangeText={setThreshold}
          placeholder="0.00"
          keyboardType="decimal-pad"
          placeholderTextColor="#666"
        />

        <TouchableOpacity style={styles.addBtn} onPress={handleAdd}>
          <Text style={styles.addBtnText}>Add Alert</Text>
        </TouchableOpacity>
      </View>

      {/* Active alerts list */}
      <Text style={styles.listTitle}>Active Alerts ({activeAlerts.length})</Text>
      {activeAlerts.length === 0 ? (
        <Text style={styles.emptyText}>No active alerts. Add one above!</Text>
      ) : (
        activeAlerts.map((alert) => (
          <View key={alert.id} style={styles.alertCard}>
            <View style={styles.alertInfo}>
              <Text style={styles.alertItem}>{alert.itemName}</Text>
              <Text style={styles.alertCondition}>
                {alert.direction === 'below' ? '⬇️' : '⬆️'} ${alert.thresholdPrice.toFixed(2)}
              </Text>
              <Text style={styles.alertDate}>Created: {formatDate(alert.createdAt)}</Text>
            </View>
            <TouchableOpacity
              style={styles.removeBtn}
              onPress={() => onRemoveAlert(alert.id)}
            >
              <Text style={styles.removeText}>✕</Text>
            </TouchableOpacity>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1a2e', padding: 16 },
  title: { fontSize: 22, fontWeight: 'bold', color: '#e94560', marginBottom: 16 },
  form: {
    backgroundColor: '#16213e',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#0f3460',
  },
  formLabel: { color: '#ccc', fontSize: 13, marginBottom: 4, marginTop: 8 },
  input: {
    backgroundColor: '#0f3460',
    borderRadius: 8,
    padding: 12,
    color: '#fff',
    fontSize: 16,
    marginBottom: 4,
  },
  directionRow: { flexDirection: 'row', gap: 8, marginBottom: 4 },
  dirBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#0f3460',
    alignItems: 'center',
  },
  dirBtnActive: { backgroundColor: '#e94560' },
  dirText: { color: '#aaa', fontSize: 13 },
  dirTextActive: { color: '#fff', fontWeight: 'bold' },
  addBtn: {
    backgroundColor: '#53d769',
    borderRadius: 10,
    padding: 14,
    alignItems: 'center',
    marginTop: 12,
  },
  addBtnText: { color: '#1a1a2e', fontSize: 16, fontWeight: 'bold' },
  listTitle: { color: '#ccc', fontSize: 16, marginBottom: 8 },
  alertCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#16213e',
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#0f3460',
  },
  alertInfo: { flex: 1 },
  alertItem: { color: '#fff', fontSize: 15, fontWeight: '600' },
  alertCondition: { color: '#e94560', fontSize: 14, marginTop: 2 },
  alertDate: { color: '#666', fontSize: 11, marginTop: 2 },
  removeBtn: { padding: 8 },
  removeText: { color: '#e94560', fontSize: 16 },
  emptyText: { color: '#666', textAlign: 'center', marginTop: 20 },
});
