import React, { useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { Image } from 'expo-image';
import { useCartStore, useCartOpen, type CartItem } from '../../store/cartStore';
import { useTheme } from '../../context/ThemeContext';
import { useCheckoutStore } from '../../store/checkoutStore';
import { shadow } from '../../utils/shadow';

function CartItemRow({ item }: { item: CartItem }) {
  const theme = useTheme();
  const addToCart = useCartStore((s) => s.addToCart);
  const removeFromCart = useCartStore((s) => s.removeFromCart);
  const deleteFromCart = useCartStore((s) => s.deleteFromCart);

  return (
    <View style={[styles.itemRow, { borderBottomColor: theme.border }]}>
      {item.image ? (
        <Image
          source={{ uri: item.image }}
          style={[styles.itemImage, { borderColor: theme.border }]}
          contentFit="cover"
        />
      ) : (
        <View style={[styles.itemImage, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={styles.placeholderEmoji}>📦</Text>
        </View>
      )}
      <View style={styles.itemInfo}>
        <Text style={[styles.itemName, { color: theme.text }]} numberOfLines={2}>
          {item.name}
        </Text>
        <Text style={[styles.itemPrice, { color: theme.primary }]}>
          ₹{item.price * item.quantity}
          {item.quantity > 1 ? (
            <Text style={[styles.unitPrice, { color: theme.textSecondary }]}>
              {' '}(₹{item.price} each)
            </Text>
          ) : null}
        </Text>
      </View>
      <View style={styles.qtyControls}>
        <TouchableOpacity
          onPress={() => removeFromCart(item.id)}
          style={[styles.qtyButton, { borderColor: theme.border, backgroundColor: theme.surface }]}
        >
          <Text style={[styles.qtyButtonText, { color: theme.primary }]}>−</Text>
        </TouchableOpacity>
        <Text style={[styles.qtyText, { color: theme.text }]}>{item.quantity}</Text>
        <TouchableOpacity
          onPress={() => addToCart({ id: item.id, name: item.name, price: item.price, image: item.image })}
          style={[styles.qtyButton, { borderColor: theme.primary, backgroundColor: theme.primary }]}
        >
          <Text style={[styles.qtyButtonText, { color: '#FFFFFF' }]}>+</Text>
        </TouchableOpacity>
      </View>
      <TouchableOpacity
        onPress={() => deleteFromCart(item.id)}
        style={styles.deleteButton}
      >
        <Text style={styles.deleteText}>✕</Text>
      </TouchableOpacity>
    </View>
  );
}

function CartDrawerInner() {
  const theme = useTheme();
  const isOpen = useCartOpen();
  const items = useCartStore((s) => s.items);
  const totalCount = useCartStore((s) => s.totalCount);
  const totalAmount = useCartStore((s) => s.totalAmount);
  const closeCart = useCartStore((s) => s.closeCart);
  const clearCart = useCartStore((s) => s.clearCart);
  const openCheckout = useCheckoutStore((s) => s.openCheckout);
  const { width: windowWidth } = useWindowDimensions();

  const drawerWidth = Platform.OS === 'web'
    ? Math.min(380, windowWidth * 0.9)
    : windowWidth * 0.85;

  const onClear = useCallback(() => {
    clearCart();
  }, [clearCart]);

  const onCheckout = useCallback(() => {
    closeCart();
    openCheckout();
  }, [closeCart, openCheckout]);

  if (!isOpen) return null;

  const cartItems = Object.values(items);

  return (
    <View style={styles.overlay}>
      <TouchableOpacity style={styles.backdrop} onPress={closeCart} activeOpacity={1} />
      <View style={[styles.drawer, { backgroundColor: theme.background, width: drawerWidth }]}>
        <View style={[styles.drawerHeader, { borderBottomColor: theme.border, backgroundColor: theme.background }]}>
          <View>
            <Text style={[styles.drawerTitle, { color: theme.text }]}>Your Cart</Text>
            <Text style={[styles.drawerItemCount, { color: theme.textSecondary }]}>{totalCount} item{totalCount !== 1 ? 's' : ''}</Text>
          </View>
          <TouchableOpacity onPress={closeCart} style={[styles.closeButton, { backgroundColor: theme.surface }]}>
            <Text style={[styles.closeText, { color: theme.textSecondary }]}>✕</Text>
          </TouchableOpacity>
        </View>

        {cartItems.length === 0 ? (
          <View style={styles.emptyCart}>
            <Text style={styles.emptyEmoji}>🛒</Text>
            <Text style={[styles.emptyTitle, { color: theme.text }]}>Your cart is empty</Text>
            <Text style={[styles.emptySubtitle, { color: theme.textSecondary }]}>
              Add items from the homepage to get started
            </Text>
          </View>
        ) : (
          <>
            <ScrollView style={styles.itemsList} showsVerticalScrollIndicator={false}>
              {cartItems.map((item) => (
                <CartItemRow key={item.id} item={item} />
              ))}
            </ScrollView>

            <View style={[styles.footer, { borderTopColor: theme.border, backgroundColor: theme.background }]}>
              <TouchableOpacity onPress={onClear}>
                <Text style={[styles.clearText, { color: theme.textSecondary }]}>Clear All</Text>
              </TouchableOpacity>
              <View style={[styles.totalRow, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                <Text style={[styles.totalLabel, { color: theme.text }]}>Total</Text>
                <Text style={[styles.totalAmount, { color: theme.primary }]}>₹{totalAmount}</Text>
              </View>
              <TouchableOpacity
                style={[styles.checkoutButton, { backgroundColor: theme.primary }]}
                activeOpacity={0.8}
                onPress={onCheckout}
              >
                <Text style={styles.checkoutText}>Proceed to Checkout →</Text>
              </TouchableOpacity>
            </View>
          </>
        )}
      </View>
    </View>
  );
}

export const CartDrawer = React.memo(CartDrawerInner);

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1000,
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  drawer: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    ...shadow(-4, 0, 16, 0.2, 12),
  },
  drawerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 18,
    borderBottomWidth: 1,
    ...shadow(0, 2, 4, 0.06, 2),
  },
  drawerTitle: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  drawerItemCount: {
    fontSize: 13,
    fontWeight: '500',
    marginTop: 2,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: {
    fontSize: 16,
    fontWeight: '600',
  },
  emptyCart: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: 'center',
  },
  itemsList: {
    flex: 1,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  itemImage: {
    width: 60,
    height: 60,
    borderRadius: 12,
    borderWidth: 1,
    marginRight: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderEmoji: {
    fontSize: 24,
  },
  itemInfo: {
    flex: 1,
    marginRight: 8,
  },
  itemName: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  itemPrice: {
    fontSize: 16,
    fontWeight: '800',
  },
  unitPrice: {
    fontSize: 11,
    fontWeight: '400',
  },
  qtyControls: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 8,
  },
  qtyButton: {
    width: 30,
    height: 30,
    borderRadius: 10,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyButtonText: {
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 18,
  },
  qtyText: {
    fontSize: 15,
    fontWeight: '700',
    marginHorizontal: 10,
    minWidth: 16,
    textAlign: 'center',
  },
  deleteButton: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteText: {
    color: '#DC2626',
    fontSize: 12,
    fontWeight: '700',
  },
  footer: {
    borderTopWidth: 1,
    paddingHorizontal: 20,
    paddingVertical: 16,
    ...shadow(0, -2, 4, 0.06, 4),
  },
  clearText: {
    fontSize: 13,
    fontWeight: '500',
    textDecorationLine: 'underline',
    marginBottom: 12,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
  totalAmount: {
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  checkoutButton: {
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
  },
  checkoutText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
});
