import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  GestureResponderEvent,
} from 'react-native';

interface ShoppingListRowProps {
  name: string;
  quantity: number;
  bestPrice: number;
  bestStore: string;
  checked: boolean;
  category: string;
  onToggleCheck?: () => void;
  onRemove?: () => void;
  onUpdateQuantity?: (qty: number) => void;
}

export function ShoppingListRow({
  name,
  quantity,
  bestPrice,
  bestStore,
  checked,
  category,
  onToggleCheck,
  onRemove,
  onUpdateQuantity,
}: ShoppingListRowProps) {
  return (
    <View style={[styles.row, checked && styles.rowChecked]}>
      <TouchableOpacity
        style={styles.checkbox}
        onPress={onToggleCheck}
        activeOpacity={0.7}
      >
        <View style={[styles.checkboxInner, checked && styles.checkboxChecked]}>
          {checked && <Text style={styles.checkmark}>✓</Text>}
        </View>
      </TouchableOpacity>

      <View style={styles.rowContent}>
        <Text style={[styles.rowName, checked && styles.rowNameChecked]} numberOfLines={1}>
          {name}
        </Text>
        <Text style={styles.rowStore}>{bestStore}</Text>
      </View>

      <View style={styles.rowRight}>
        {onUpdateQuantity && (
          <View style={styles.quantityControl}>
            <TouchableOpacity
              style={styles.qtyBtn}
              onPress={() => onUpdateQuantity(Math.max(1, quantity - 1))}
            >
              <Text style={styles.qtyBtnText}>−</Text>
            </TouchableOpacity>
            <Text style={styles.qtyText}>{quantity}</Text>
            <TouchableOpacity
              style={styles.qtyBtn}
              onPress={() => onUpdateQuantity(quantity + 1)}
            >
              <Text style={styles.qtyBtnText}>+</Text>
            </TouchableOpacity>
          </View>
        )}
        <Text style={styles.rowPrice}>${(bestPrice * quantity).toFixed(2)}</Text>
        {onRemove && (
          <TouchableOpacity style={styles.removeBtn} onPress={onRemove}>
            <Text style={styles.removeBtnText}>✕</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a3e',
  },
  rowChecked: {
    opacity: 0.5,
  },
  checkbox: {
    marginRight: 12,
  },
  checkboxInner: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#51cf66',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#51cf66',
  },
  checkmark: {
    color: '#1e1e2e',
    fontSize: 14,
    fontWeight: 'bold',
  },
  rowContent: {
    flex: 1,
  },
  rowName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#fff',
  },
  rowNameChecked: {
    textDecorationLine: 'line-through',
    color: '#666',
  },
  rowStore: {
    fontSize: 12,
    color: '#888',
    marginTop: 2,
  },
  rowRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  quantityControl: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  qtyBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#2a2a3e',
    justifyContent: 'center',
    alignItems: 'center',
  },
  qtyBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  qtyText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
    minWidth: 20,
    textAlign: 'center',
  },
  rowPrice: {
    fontSize: 15,
    fontWeight: '700',
    color: '#51cf66',
    minWidth: 60,
    textAlign: 'right',
  },
  removeBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#ff6b6b30',
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeBtnText: {
    color: '#ff6b6b',
    fontSize: 14,
    fontWeight: 'bold',
  },
});

export default ShoppingListRow;
