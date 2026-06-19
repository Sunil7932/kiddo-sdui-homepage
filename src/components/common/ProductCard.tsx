import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { Image } from 'expo-image';
import type { ProductItem } from '../../types/schema';
import type { SDUIAction } from '../../types/actions';
import { useCartItemCount } from '../../store/cartStore';
import { useTheme } from '../../context/ThemeContext';
import { handleAction } from '../../engine/ActionDispatcher';
import { shadow } from '../../utils/shadow';

interface ProductCardProps {
  product: ProductItem;
  width?: number;
}

function ProductCardInner({ product, width }: ProductCardProps) {
  const theme = useTheme();
  // Read-only selector: only this card re-renders when its own quantity
  // changes — the other 30+ feed blocks stay untouched (spec §2C).
  const count = useCartItemCount(product.id);

  // The card is a "dumb" atomic node: pressing ADD forwards the declarative
  // action bound to this node (ADD_TO_CART, APPLY_MYSTERY_GIFT_COUPON, …) to
  // the central dispatcher, enriched with display data the payload may omit.
  // It never touches the cart store or business logic directly (spec §1C).
  const onAdd = useCallback(() => {
    const action: SDUIAction =
      product.action ?? { type: 'ADD_TO_CART', payload: { id: product.id } };
    handleAction({
      type: action.type,
      payload: {
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        ...(action.payload as Record<string, unknown>),
      },
    } as SDUIAction);
  }, [product]);

  // Stepper controls are pure quantity triggers, dispatched the same way so
  // the card stays decoupled from the store implementation.
  const onIncrement = useCallback(() => {
    handleAction({
      type: 'ADD_TO_CART',
      payload: {
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
      },
    });
  }, [product]);

  const onRemove = useCallback(() => {
    handleAction({ type: 'REMOVE_FROM_CART', payload: { id: product.id } });
  }, [product.id]);

  // Defensive image handling: if the remote asset is missing or fails to load,
  // fall back to a clean themed placeholder instead of an empty white card.
  const [imageFailed, setImageFailed] = useState(false);
  const showFallback = !product.image || imageFailed;

  return (
    <View style={[styles.card, { width: width ?? 150, borderColor: theme.border, backgroundColor: theme.background }]}>
      <View style={[styles.imageContainer, { width: width ?? 150 }]}>
        {showFallback ? (
          <View style={[styles.imageFallback, { backgroundColor: theme.surface }]}>
            <Text style={styles.imageFallbackEmoji}>🧸</Text>
          </View>
        ) : (
          <Image
            source={{ uri: product.image }}
            style={styles.image}
            contentFit="cover"
            recyclingKey={product.id}
            transition={200}
            onError={() => setImageFailed(true)}
            placeholder={{ uri: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mN88P/BfwAJhAPk3KFb2AAAAABJRU5ErkJggg==' }}
          />
        )}
        {product.discount ? (
          <View style={[styles.discountBadge, { backgroundColor: '#E11D48' }]}>
            <Text style={styles.discountText}>{product.discount}</Text>
          </View>
        ) : null}
        {product.badge ? (
          <View style={[styles.badgeContainer, { backgroundColor: theme.accent }]}>
            <Text style={styles.badgeText}>{product.badge}</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.info}>
        <Text style={[styles.name, { color: theme.text }]} numberOfLines={2}>
          {product.name}
        </Text>
        <View style={styles.priceRow}>
          <Text style={[styles.price, { color: theme.text }]}>
            ₹{product.price}
          </Text>
          {product.originalPrice ? (
            <Text style={[styles.originalPrice, { color: theme.textSecondary }]}>
              ₹{product.originalPrice}
            </Text>
          ) : null}
        </View>
      </View>

      {count === 0 ? (
        <TouchableOpacity
          onPress={onAdd}
          style={[styles.addButton, { borderColor: theme.primary }]}
          activeOpacity={0.8}
        >
          <Text style={[styles.addButtonText, { color: theme.primary }]}>ADD</Text>
        </TouchableOpacity>
      ) : (
        <View style={[styles.quantityRow, { backgroundColor: theme.primary }]}>
          <TouchableOpacity onPress={onRemove} style={styles.qtyTouchable} activeOpacity={0.7}>
            <Text style={styles.qtySymbol}>−</Text>
          </TouchableOpacity>
          <Text style={styles.qtyCount}>{count}</Text>
          <TouchableOpacity onPress={onIncrement} style={styles.qtyTouchable} activeOpacity={0.7}>
            <Text style={styles.qtySymbol}>+</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

export const ProductCard = React.memo(ProductCardInner);

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 8,
    ...shadow(0, 1, 4, 0.06, 2),
  },
  imageContainer: {
    aspectRatio: 1,
    position: 'relative',
    backgroundColor: '#F9FAFB',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imageFallback: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  imageFallbackEmoji: {
    fontSize: 40,
    opacity: 0.5,
  },
  discountBadge: {
    position: 'absolute',
    top: 6,
    left: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  discountText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '800',
  },
  badgeContainer: {
    position: 'absolute',
    bottom: 6,
    left: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  badgeText: {
    color: '#1A1A2E',
    fontSize: 9,
    fontWeight: '700',
  },
  info: {
    paddingHorizontal: 8,
    paddingTop: 8,
    paddingBottom: 4,
  },
  name: {
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 16,
    height: 32,
    marginBottom: 2,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  price: {
    fontSize: 14,
    fontWeight: '800',
  },
  originalPrice: {
    fontSize: 11,
    textDecorationLine: 'line-through',
  },
  addButton: {
    marginHorizontal: 8,
    marginBottom: 8,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1.5,
    alignItems: 'center',
  },
  addButtonText: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  quantityRow: {
    marginHorizontal: 8,
    marginBottom: 8,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  qtyTouchable: {
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  qtySymbol: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  qtyCount: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
});
