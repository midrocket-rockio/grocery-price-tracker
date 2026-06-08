import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  GestureResponderEvent,
} from 'react-native';

interface ProductCardProps {
  name: string;
  price: number;
  store: string;
  category: string;
  previousPrice?: number | null;
  trend?: 'up' | 'down' | 'stable' | null;
  historyCount?: number;
  onPress?: (event: GestureResponderEvent) => void;
  onAddToShoppingList?: (event: GestureResponderEvent) => void;
}

const TREND_CONFIG = {
  up: { emoji: '📈', label: '↑ Subió', color: '#ff6b6b' },
  down: { emoji: '📉', label: '↓ Bajó', color: '#51cf66' },
  stable: { emoji: '➡️', label: '→ Igual', color: '#868e96' },
};

export function ProductCard({
  name,
  price,
  store,
  category,
  previousPrice,
  trend,
  historyCount,
  onPress,
  onAddToShoppingList,
}: ProductCardProps) {
  const trendConfig = trend ? TREND_CONFIG[trend] : null;

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.cardTop}>
        <View style={styles.cardInfo}>
          <Text style={styles.cardName} numberOfLines={1}>{name}</Text>
          <View style={styles.cardMeta}>
            <Text style={styles.cardStore}>{store}</Text>
            <Text style={styles.metaSeparator}>·</Text>
            <Text style={styles.cardCategory}>{category}</Text>
          </View>
        </View>
        <View style={styles.cardPrice}>
          <Text style={styles.priceValue}>${price.toFixed(2)}</Text>
          {trendConfig && (
            <View style={styles.trendBadge}>
              <Text style={[styles.trendText, { color: trendConfig.color }]}>
                {trendConfig.emoji} {trendConfig.label}
              </Text>
            </View>
          )}
        </View>
      </View>

      {previousPrice !== null && previousPrice !== undefined && (
        <View style={styles.previousPriceRow}>
          <Text style={styles.previousLabel}>Anterior:</Text>
          <Text style={styles.previousPrice}>${previousPrice.toFixed(2)}</Text>
          {price < previousPrice && (
            <Text style={styles.savingsText}>
              Ahorro: ${(previousPrice - price).toFixed(2)}
            </Text>
          )}
        </View>
      )}

      {historyCount !== undefined && historyCount > 0 && (
        <Text style={styles.historyCount}>{historyCount} precios registrados</Text>
      )}

      {onAddToShoppingList && (
        <TouchableOpacity
          style={styles.shoppingListBtn}
          onPress={onAddToShoppingList}
        >
          <Text style={styles.shoppingListText}>🛒 Agregar a Lista</Text>
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#1e1e2e',
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 6,
    borderWidth: 1,
    borderColor: '#2a2a3e',
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  cardInfo: {
    flex: 1,
    marginRight: 12,
  },
  cardName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
  },
  cardMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  cardStore: {
    fontSize: 12,
    color: '#888',
  },
  metaSeparator: {
    fontSize: 12,
    color: '#555',
    marginHorizontal: 4,
  },
  cardCategory: {
    fontSize: 12,
    color: '#888',
  },
  cardPrice: {
    alignItems: 'flex-end',
  },
  priceValue: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#51cf66',
  },
  trendBadge: {
    marginTop: 4,
  },
  trendText: {
    fontSize: 11,
    fontWeight: '600',
  },
  previousPriceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    gap: 6,
  },
  previousLabel: {
    fontSize: 12,
    color: '#888',
  },
  previousPrice: {
    fontSize: 12,
    color: '#aaa',
    textDecorationLine: 'line-through',
  },
  savingsText: {
    fontSize: 11,
    color: '#51cf66',
    fontWeight: '600',
  },
  historyCount: {
    fontSize: 11,
    color: '#51cf66',
    marginTop: 6,
  },
  shoppingListBtn: {
    marginTop: 12,
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#2a2a3e',
    borderRadius: 8,
    alignItems: 'center',
  },
  shoppingListText: {
    fontSize: 13,
    color: '#51cf66',
    fontWeight: '600',
  },
});

export default ProductCard;
