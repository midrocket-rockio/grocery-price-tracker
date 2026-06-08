import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAddProduct } from '../../src/hooks/useAddProduct';
import { usePriceStore } from '../../src/stores/priceStore';
import { useHapticFeedback } from '../../src/hooks/useHapticFeedback';
import { ProductCard } from '../../src/components/ProductCard';
import { Card, SectionHeader } from '../../src/components/Card';

export default function AddProductScreen() {
  const {
    name, setName,
    price, setPrice,
    store, setStore,
    category, setCategory,
    previousPrice, setPreviousPrice,
    showForm, setShowForm,
    errors,
    submit,
    resetForm,
    CATEGORIES,
    STORES,
  } = useAddProduct();

  const haptic = useHapticFeedback();
  const items = usePriceStore((s) => s.items);
  const addItemPrice = usePriceStore((s) => s.addItemPrice);

  const [editingItemId, setEditingItemId] = React.useState<string | null>(null);
  const [editPrice, setEditPrice] = React.useState('');
  const [editStore, setEditStore] = React.useState('');

  const handleAddPrice = (itemId: string) => {
    if (!editPrice || !editStore) {
      Alert.alert('Error', 'Completa todos los campos');
      return;
    }
    addItemPrice(itemId, parseFloat(editPrice), editStore);
    setEditPrice('');
    setEditStore('');
    setEditingItemId(null);
    haptic('success');
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>➕ Agregar Producto</Text>
        <Text style={styles.headerSubtitle}>Registra precios de productos</Text>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Add New Product Form */}
        <Card>
          <Text style={styles.formTitle}>Nuevo Producto</Text>

          <TextInput
            style={[styles.input, errors.name && styles.inputError]}
            placeholder="Nombre del producto"
            placeholderTextColor="#555"
            value={name}
            onChangeText={setName}
            returnKeyType="next"
          />
          {errors.name ? <Text style={styles.errorText}>{errors.name}</Text> : null}

          <TextInput
            style={[styles.input, errors.price && styles.inputError]}
            placeholder="Precio actual ($)"
            placeholderTextColor="#555"
            value={price}
            onChangeText={setPrice}
            keyboardType="decimal-pad"
            returnKeyType="next"
          />
          {errors.price ? <Text style={styles.errorText}>{errors.price}</Text> : null}

          <TextInput
            style={[styles.input, errors.previousPrice && styles.inputError]}
            placeholder="Precio anterior (opcional)"
            placeholderTextColor="#555"
            value={previousPrice}
            onChangeText={setPreviousPrice}
            keyboardType="decimal-pad"
            returnKeyType="next"
          />
          {errors.previousPrice ? <Text style={styles.errorText}>{errors.previousPrice}</Text> : null}

          <Text style={styles.label}>Tienda</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
            {STORES.map((s) => (
              <TouchableOpacity
                key={s}
                style={[styles.chip, store === s && styles.chipActive]}
                onPress={() => setStore(s)}
              >
                <Text style={[styles.chipText, store === s && styles.chipTextActive]}>{s}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <Text style={styles.label}>Categoría</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
            {CATEGORIES.map((c) => (
              <TouchableOpacity
                key={c}
                style={[styles.chip, category === c && styles.chipActive]}
                onPress={() => setCategory(c)}
              >
                <Text style={[styles.chipText, category === c && styles.chipTextActive]}>{c}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <TouchableOpacity style={styles.submitBtn} onPress={submit}>
            <Text style={styles.submitBtnText}>💾 Guardar Producto</Text>
          </TouchableOpacity>
        </Card>

        {/* Existing Products - Add Price */}
        <SectionHeader
          title="Productos Existentes"
          subtitle="Agrega nuevos precios"
        />

        {items.length === 0 ? (
          <Card>
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>📝</Text>
              <Text style={styles.emptyTitle}>Sin productos</Text>
              <Text style={styles.emptyText}>
                Agrega un producto nuevo arriba
              </Text>
            </View>
          </Card>
        ) : (
          items.map((item) => (
            <Card key={item.id}>
              <View style={styles.existingProductRow}>
                <View style={styles.existingProductInfo}>
                  <Text style={styles.existingProductName}>{item.name}</Text>
                  <Text style={styles.existingProductMeta}>
                    {item.store} · ${item.price.toFixed(2)}
                  </Text>
                </View>
                <TouchableOpacity
                  style={styles.addPriceBtn}
                  onPress={() => {
                    setEditingItemId(item.id);
                    setEditPrice('');
                    setEditStore(item.store);
                  }}
                >
                  <Text style={styles.addPriceBtnText}>+ Precio</Text>
                </TouchableOpacity>
              </View>

              {editingItemId === item.id && (
                <View style={styles.editPriceForm}>
                  <TextInput
                    style={styles.input}
                    placeholder="Nuevo precio ($)"
                    placeholderTextColor="#555"
                    value={editPrice}
                    onChangeText={setEditPrice}
                    keyboardType="decimal-pad"
                  />
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
                    {STORES.map((s) => (
                      <TouchableOpacity
                        key={s}
                        style={[styles.chip, editStore === s && styles.chipActive]}
                        onPress={() => setEditStore(s)}
                      >
                        <Text style={[styles.chipText, editStore === s && styles.chipTextActive]}>{s}</Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                  <View style={styles.editPriceActions}>
                    <TouchableOpacity
                      style={styles.cancelBtn}
                      onPress={() => setEditingItemId(null)}
                    >
                      <Text style={styles.cancelBtnText}>Cancelar</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.submitBtn, { flex: 1, marginLeft: 8 }]}
                      onPress={() => handleAddPrice(item.id)}
                    >
                      <Text style={styles.submitBtnText}>Guardar</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}

              {item.priceHistory.length > 0 && (
                <View style={styles.historyPreview}>
                  <Text style={styles.historyPreviewLabel}>Historial ({item.priceHistory.length}):</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    {item.priceHistory.map((p, i) => (
                      <View key={i} style={styles.historyDot}>
                        <Text style={styles.historyDotPrice}>${p.price.toFixed(2)}</Text>
                        <Text style={styles.historyDotStore}>{p.store.slice(0, 3)}</Text>
                      </View>
                    ))}
                  </ScrollView>
                </View>
              )}
            </Card>
          ))
        )}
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  formTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 16,
  },
  input: {
    backgroundColor: '#1a1a2e',
    borderWidth: 1,
    borderColor: '#2a2a3e',
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    color: '#fff',
    marginBottom: 12,
  },
  inputError: {
    borderColor: '#ff6b6b',
  },
  errorText: {
    color: '#ff6b6b',
    fontSize: 12,
    marginBottom: 8,
    marginLeft: 4,
  },
  label: {
    fontSize: 13,
    color: '#888',
    marginBottom: 8,
    marginTop: 4,
  },
  chipScroll: {
    marginBottom: 12,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#1a1a2e',
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#2a2a3e',
  },
  chipActive: {
    backgroundColor: '#51cf66',
    borderColor: '#51cf66',
  },
  chipText: {
    fontSize: 13,
    color: '#888',
  },
  chipTextActive: {
    color: '#1e1e2e',
    fontWeight: '600',
  },
  submitBtn: {
    backgroundColor: '#51cf66',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  submitBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1e1e2e',
  },
  existingProductRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  existingProductName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
  },
  existingProductMeta: {
    fontSize: 12,
    color: '#888',
    marginTop: 2,
  },
  addPriceBtn: {
    backgroundColor: '#51cf6620',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  addPriceBtnText: {
    fontSize: 13,
    color: '#51cf66',
    fontWeight: '600',
  },
  editPriceForm: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#2a2a3e',
  },
  editPriceActions: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
  },
  cancelBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#2a2a3e',
  },
  cancelBtnText: {
    fontSize: 14,
    color: '#888',
    fontWeight: '600',
  },
  historyPreview: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#2a2a3e',
  },
  historyPreviewLabel: {
    fontSize: 12,
    color: '#888',
    marginBottom: 8,
  },
  historyDot: {
    backgroundColor: '#1a1a2e',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginRight: 8,
    alignItems: 'center',
  },
  historyDotPrice: {
    fontSize: 12,
    fontWeight: '600',
    color: '#51cf66',
  },
  historyDotStore: {
    fontSize: 9,
    color: '#666',
    marginTop: 2,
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
