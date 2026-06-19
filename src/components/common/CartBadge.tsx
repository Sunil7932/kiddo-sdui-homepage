import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTotalCartCount, useCartStore } from '../../store/cartStore';
import { useTheme } from '../../context/ThemeContext';

function CartBadgeInner() {
  const theme = useTheme();
  const count = useTotalCartCount();
  const toggleCart = useCartStore((s) => s.toggleCart);

  return (
    <TouchableOpacity onPress={toggleCart} activeOpacity={0.7}>
      <View style={styles.container}>
        <Text style={styles.icon}>🛒</Text>
        {count > 0 ? (
          <View style={[styles.badge, { backgroundColor: theme.accent }]}>
            <Text style={styles.badgeText}>
              {count > 99 ? '99+' : count}
            </Text>
          </View>
        ) : null}
      </View>
    </TouchableOpacity>
  );
}

export const CartBadge = React.memo(CartBadgeInner);

const styles = StyleSheet.create({
  container: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  icon: {
    fontSize: 18,
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  badgeText: {
    color: '#1A1A2E',
    fontSize: 10,
    fontWeight: '800',
  },
});
