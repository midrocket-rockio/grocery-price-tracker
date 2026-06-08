import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Modal,
  FlatList,
} from 'react-native';
import { useGroceryStore } from '../src/stores/groceryStore';
import { CATEGORIES, STORES } from '../src/types/grocery';

export default function Index() {
  const items = useGroceryStore((s) => s.items);
  const addItem = useGroceryStore((s) => s.addItem);
  const deleteItem = useGroceryStore((s) => s.deleteItem);
  const addItemPrice = useGroceryStore((s) => s.addItemPrice);
  const getPriceTrend = useGroceryStore((s) => s.getPriceTrend);

  const [showForm, setShowForm] = useState(false);
  const [showAddPrice, setShowAddPrice] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [store, setStore] = useState('');
  const [category, setCategory] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const [newStore, setNewStore] = useState('');

  const handleSubmit = () => {
    if (!name.trim() || !price || !store || !category) {
      Alert.alert('Error', 'Completa todos los campos');
      return;
    }
    addItem({
      name: name.trim(),
      price: parseFloat(price),
      previousPrice: null,
      store,
      category,
      date: new Date().toISOString(),
    });
    setName('');
    setPrice('');
    setStore('');
    setCategory('');
    setShowForm(false);
  };

  const handleAddPrice = (itemId: string) => {
    if (!newPrice || !newStore) {
      Alert.alert('Error', 'Completa todos los campos');
      return;
    }
    addItemPrice(itemId, parseFloat(newPrice), newStore);
    setNewPrice('');
    setNewStore('');
    setShowAddPrice(null);
  };

  const renderTrend = (itemId: string) => {
    const trend = getPriceTrend(itemId);
    if (!trend) return <Text style={styles.noTrend}>Sin historial</Text>;
    const colors = { up: '#f44336', down: '#4CAF50', stable: '#9e9e9e' };
    const labels = { up: '↑ Subió', down: '↓ Bajó', stable: '→ Igual' };
    return (
      <Text style={[styles.trend, { color: colors[trend] }]}>
        {labels[trend]}
      </Text>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>🛒 Grocery Price Tracker</Text>
        <Text style={styles.subtitle}>Rastreador de Precios del Super</Text>
      </View>

      <View style={styles.stats}>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{items.length}</Text>
          <Text style={styles.statLabel}>Productos</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>
            ${items.reduce((sum, i) => sum + i.price, 0).toFixed(2)}
          </Text>
          <Text style={styles.statLabel}>Precio Total</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>
            {[...new Set(items.map((i) => i.store))].length}
          </Text>
          <Text style={styles.statLabel}>Tiendas</Text>
        </View>
      </View>

      <ScrollView style={styles.list}>
        {items.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyText}>
              No hay productos registrados
            </Text>
            <Text style={styles.emptySubtext}>
              Agrega un producto para empezar a rastrear precios
            </Text>
          </View>
        ) : (
          items.map((item) => (
            <View key={item.id} style={styles.card}>
              <View style={styles.cardHeader}>
                <View>
                  <Text style={styles.cardName}>{item.name}</Text>
                  <Text style={styles.cardMeta}>
                    {item.store} · {item.category}
                  </Text>
                </View>
                <View style={styles.cardPrice}>
                  <Text style={styles.cardPriceValue}>
                    ${item.price.toFixed(2)}
                  </Text>
                  {renderTrend(item.id)}
                </View>
              </View>
              {item.previousPrice && (
                <Text style={styles.prevPrice}>
                  Anterior: ${item.previousPrice.toFixed(2)}
                </Text>
              )}
              {item.priceHistory.length > 0 && (
                <Text style={styles.historyCount}>
                  {item.priceHistory.length} precios registrados
                </Text>
              )}
              <View style={styles.cardActions}>
                <TouchableOpacity
                  style={[styles.actionBtn, styles.priceBtn]}
                  onPress={() => setShowAddPrice(item.id)}
                >
                  <Text style={styles.actionText}>+ Nuevo Precio</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionBtn, styles.deleteBtn]}
                  onPress={() => deleteItem(item.id)}
                >
                  <Text style={styles.actionText}>Eliminar</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </ScrollView>

      <TouchableOpacity
        style={styles.fab}
        onPress={() => setShowForm(true)}
      >
        <Text style={styles.fabText}>+ Agregar</Text>
      </TouchableOpacity>

      <Modal visible={showForm} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Agregar Producto</Text>
            <TextInput
              style={styles.input}
              placeholder="Nombre del producto"
              value={name}
              onChangeText={setName}
            />
            <TextInput
              style={styles.input}
              placeholder="Precio ($)"
              keyboardType="numeric"
              value={price}
              onChangeText={setPrice}
            />
            <Text style={styles.label}>Tienda</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {STORES.map((s) => (
                <TouchableOpacity
                  key={s}
                  style={[styles.chip, store === s && styles.chipActive]}
                  onPress={() => setStore(s)}
                >
                  <Text
                    style={[styles.chipText, store === s && styles.chipTextActive]}
                  >
                    {s}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <Text style={styles.label}>Categoría</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {CATEGORIES.map((c) => (
                <TouchableOpacity
                  key={c}
                  style={[styles.chip, category === c && styles.chipActive]}
                  onPress={() => setCategory(c)}
                >
                  <Text
                    style={[styles.chipText, category === c && styles.chipTextActive]}
                  >
                    {c}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowForm(false)}>
                <Text style={styles.cancelText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit}>
                <Text style={styles.submitText}>Guardar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        visible={!!showAddPrice}
        animationType="slide"
        transparent
        onRequestClose={() => setShowAddPrice(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Nuevo Precio</Text>
            <TextInput
              style={styles.input}
              placeholder="Precio ($)"
              keyboardType="numeric"
              value={newPrice}
              onChangeText={setNewPrice}
            />
            <Text style={styles.label}>Tienda</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {STORES.map((s) => (
                <TouchableOpacity
                  key={s}
                  style={[styles.chip, newStore === s && styles.chipActive]}
                  onPress={() => setNewStore(s)}
                >
                  <Text
                    style={[styles.chipText, newStore === s && styles.chipTextActive]}
                  >
                    {s}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setShowAddPrice(null)}
              >
                <Text style={styles.cancelText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.submitBtn}
                onPress={() => showAddPrice && handleAddPrice(showAddPrice)}
              >
                <Text style={styles.submitText}>Guardar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: {
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: 20,
    backgroundColor: '#4CAF50',
  },
  title: { fontSize: 24, fontWeight: 'bold', color: '#fff' },
  subtitle: { fontSize: 14, color: 'rgba(255,255,255,0.8)', marginTop: 4 },
  stats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  statItem: { alignItems: 'center' },
  statNumber: { fontSize: 20, fontWeight: 'bold', color: '#333' },
  statLabel: { fontSize: 11, color: '#888', marginTop: 2 },
  list: { flex: 1, padding: 16 },
  empty: { alignItems: 'center', justifyContent: 'center', padding: 40 },
  emptyText: { fontSize: 18, color: '#999', fontWeight: '600' },
  emptySubtext: { fontSize: 14, color: '#bbb', marginTop: 8, textAlign: 'center' },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  cardName: { fontSize: 16, fontWeight: '600', color: '#333' },
  cardMeta: { fontSize: 12, color: '#888', marginTop: 2 },
  cardPrice: { alignItems: 'flex-end' },
  cardPriceValue: { fontSize: 20, fontWeight: 'bold', color: '#4CAF50' },
  trend: { fontSize: 11, fontWeight: '600', marginTop: 2 },
  noTrend: { fontSize: 11, color: '#bbb', marginTop: 2 },
  prevPrice: { fontSize: 12, color: '#999', marginTop: 6 },
  historyCount: { fontSize: 11, color: '#4CAF50', marginTop: 4 },
  cardActions: {
    flexDirection: 'row',
    marginTop: 12,
    gap: 8,
  },
  actionBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  priceBtn: { backgroundColor: '#e8f5e9' },
  deleteBtn: { backgroundColor: '#ffebee' },
  actionText: { fontSize: 12, fontWeight: '600' },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    backgroundColor: '#4CAF50',
    borderRadius: 28,
    paddingHorizontal: 24,
    paddingVertical: 14,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 4,
  },
  fabText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
    paddingBottom: 40,
  },
  modalTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 16, color: '#333' },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
    marginBottom: 12,
  },
  label: { fontSize: 13, color: '#666', marginBottom: 8, marginTop: 4 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
    marginRight: 8,
    marginBottom: 8,
  },
  chipActive: { backgroundColor: '#4CAF50' },
  chipText: { fontSize: 13, color: '#666' },
  chipTextActive: { color: '#fff' },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    marginTop: 16,
  },
  cancelBtn: { paddingHorizontal: 20, paddingVertical: 10 },
  cancelText: { fontSize: 15, color: '#999' },
  submitBtn: {
    paddingHorizontal: 24,
    paddingVertical: 10,
    backgroundColor: '#4CAF50',
    borderRadius: 10,
  },
  submitText: { fontSize: 15, color: '#fff', fontWeight: '600' },
});
