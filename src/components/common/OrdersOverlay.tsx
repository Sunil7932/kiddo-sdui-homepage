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
import { useTheme } from '../../context/ThemeContext';
import { shadow } from '../../utils/shadow';
import {
  useOrderStore,
  STATUS_SEQUENCE,
  type Order,
  type OrderStatus,
} from '../../store/orderStore';
import { useCartStore } from '../../store/cartStore';

const STATUS_CONFIG: Record<OrderStatus, { label: string; color: string; bg: string; icon: string }> = {
  confirmed: { label: 'Confirmed', color: '#1D4ED8', bg: '#DBEAFE', icon: '✓' },
  packed: { label: 'Packed', color: '#9333EA', bg: '#F3E8FF', icon: '📦' },
  delivered: { label: 'Delivered', color: '#16A34A', bg: '#F0FDF4', icon: '✓' },
};

const PAYMENT_LABELS: Record<string, string> = {
  cod: 'Cash on Delivery',
  upi: 'UPI',
  card: 'Credit / Debit Card',
};

function formatDate(ts: number): string {
  const d = new Date(ts);
  const day = d.getDate();
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const month = months[d.getMonth()];
  const year = d.getFullYear();
  const hours = d.getHours();
  const mins = d.getMinutes().toString().padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const h12 = hours % 12 || 12;
  return `${day} ${month} ${year}, ${h12}:${mins} ${ampm}`;
}

function formatTime(ts: number): string {
  const d = new Date(ts);
  const hours = d.getHours();
  const mins = d.getMinutes().toString().padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const h12 = hours % 12 || 12;
  return `${h12}:${mins} ${ampm}`;
}

function TrackingTimeline({ currentStatus }: { currentStatus: OrderStatus }) {
  const theme = useTheme();
  const currentIdx = STATUS_SEQUENCE.indexOf(currentStatus);

  return (
    <View style={[tStyles.container, { backgroundColor: theme.surface, borderColor: theme.border }]}>
      <Text style={[tStyles.title, { color: theme.text }]}>Order Tracking</Text>
      {STATUS_SEQUENCE.map((status, idx) => {
        const cfg = STATUS_CONFIG[status];
        const isComplete = idx <= currentIdx;
        const isCurrent = idx === currentIdx;
        const isLast = idx === STATUS_SEQUENCE.length - 1;

        return (
          <View key={status} style={tStyles.step}>
            <View style={tStyles.stepIndicator}>
              <View
                style={[
                  tStyles.dot,
                  {
                    backgroundColor: isComplete ? cfg.color : '#D1D5DB',
                    borderColor: isCurrent ? cfg.color : 'transparent',
                    borderWidth: isCurrent ? 3 : 0,
                  },
                ]}
              >
                {isComplete ? (
                  <Text style={tStyles.dotIcon}>{isCurrent ? cfg.icon : '✓'}</Text>
                ) : null}
              </View>
              {!isLast ? (
                <View
                  style={[
                    tStyles.line,
                    { backgroundColor: idx < currentIdx ? STATUS_CONFIG[STATUS_SEQUENCE[idx + 1]].color : '#E5E7EB' },
                  ]}
                />
              ) : null}
            </View>
            <View style={tStyles.stepContent}>
              <Text
                style={[
                  tStyles.stepLabel,
                  {
                    color: isComplete ? theme.text : theme.textSecondary,
                    fontWeight: isCurrent ? '700' : '500',
                  },
                ]}
              >
                {cfg.label}
              </Text>
              {isCurrent && status !== 'delivered' ? (
                <Text style={[tStyles.stepActive, { color: cfg.color }]}>
                  In progress...
                </Text>
              ) : null}
              {isCurrent && status === 'delivered' ? (
                <Text style={[tStyles.stepActive, { color: cfg.color }]}>
                  Delivered at {formatTime(Date.now())}
                </Text>
              ) : null}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const tStyles = StyleSheet.create({
  container: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    marginBottom: 12,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 14,
  },
  step: {
    flexDirection: 'row',
    minHeight: 48,
  },
  stepIndicator: {
    width: 32,
    alignItems: 'center',
  },
  dot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotIcon: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  line: {
    width: 3,
    flex: 1,
    borderRadius: 2,
    marginVertical: 2,
  },
  stepContent: {
    flex: 1,
    marginLeft: 10,
    paddingBottom: 12,
  },
  stepLabel: {
    fontSize: 14,
  },
  stepActive: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
});

function OrderDetail({ order }: { order: Order }) {
  const theme = useTheme();
  const selectOrder = useOrderStore((s) => s.selectOrder);
  const closeOrders = useOrderStore((s) => s.closeOrders);
  const addToCart = useCartStore((s) => s.addToCart);
  const statusInfo = STATUS_CONFIG[order.status];

  const onReorder = useCallback(() => {
    for (const item of order.items) {
      for (let i = 0; i < item.quantity; i++) {
        addToCart({ id: item.id, name: item.name, price: item.price, image: item.image });
      }
    }
    closeOrders();
    useCartStore.getState().toggleCart();
  }, [order.items, addToCart, closeOrders]);

  return (
    <ScrollView style={styles.detailScroll}>
      <TouchableOpacity onPress={() => selectOrder(null)} style={styles.detailBack}>
        <Text style={[styles.detailBackText, { color: theme.primary }]}>← All Orders</Text>
      </TouchableOpacity>

      {/* Status Banner */}
      <View style={[styles.statusBanner, { backgroundColor: statusInfo.bg }]}>
        <View style={[styles.statusDot, { backgroundColor: statusInfo.color }]} />
        <View style={styles.statusBannerInfo}>
          <Text style={[styles.statusBannerLabel, { color: statusInfo.color }]}>
            {statusInfo.label}
          </Text>
          <Text style={[styles.statusBannerTime, { color: statusInfo.color + 'AA' }]}>
            {order.status === 'delivered'
              ? 'Delivered successfully'
              : `Placed at ${formatTime(order.placedAt)}`}
          </Text>
        </View>
        {order.status !== 'delivered' ? (
          <Text style={[styles.statusEta, { color: statusInfo.color }]}>
            ETA: {order.estimatedDelivery}
          </Text>
        ) : null}
      </View>

      {/* Tracking Timeline */}
      <TrackingTimeline currentStatus={order.status} />

      {/* Order ID */}
      <View style={[styles.detailCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <Text style={[styles.detailCardLabel, { color: theme.textSecondary }]}>Order ID</Text>
        <Text style={[styles.detailOrderId, { color: theme.primary }]}>{order.id}</Text>
        <Text style={[styles.detailDate, { color: theme.textSecondary }]}>
          {formatDate(order.placedAt)}
        </Text>
      </View>

      {/* Items */}
      <View style={[styles.detailCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <Text style={[styles.detailCardTitle, { color: theme.text }]}>
          Items ({order.items.reduce((sum, i) => sum + i.quantity, 0)})
        </Text>
        {order.items.map((item) => (
          <View key={item.id} style={[styles.detailItem, { borderBottomColor: theme.border }]}>
            {item.image ? (
              <Image source={{ uri: item.image }} style={styles.detailItemImage} contentFit="cover" />
            ) : (
              <View style={[styles.detailItemImage, { backgroundColor: theme.border }]}>
                <Text style={{ fontSize: 16 }}>📦</Text>
              </View>
            )}
            <View style={styles.detailItemInfo}>
              <Text style={[styles.detailItemName, { color: theme.text }]} numberOfLines={2}>
                {item.name}
              </Text>
              <Text style={[styles.detailItemQty, { color: theme.textSecondary }]}>
                ₹{item.price} x {item.quantity}
              </Text>
            </View>
            <Text style={[styles.detailItemTotal, { color: theme.text }]}>
              ₹{item.price * item.quantity}
            </Text>
          </View>
        ))}
      </View>

      {/* Delivery Address */}
      <View style={[styles.detailCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <Text style={[styles.detailCardTitle, { color: theme.text }]}>Delivery Address</Text>
        <Text style={[styles.detailAddressName, { color: theme.text }]}>{order.address.name}</Text>
        <Text style={[styles.detailAddressLine, { color: theme.textSecondary }]}>
          {order.address.addressLine}
        </Text>
        <Text style={[styles.detailAddressLine, { color: theme.textSecondary }]}>
          {order.address.city} - {order.address.pincode}
        </Text>
        <Text style={[styles.detailAddressLine, { color: theme.textSecondary }]}>
          Phone: {order.address.phone}
        </Text>
      </View>

      {/* Payment */}
      <View style={[styles.detailCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <Text style={[styles.detailCardTitle, { color: theme.text }]}>Payment</Text>
        <Text style={[styles.detailPayment, { color: theme.text }]}>
          {PAYMENT_LABELS[order.paymentMethod] ?? order.paymentMethod}
        </Text>
        <View style={[styles.detailDivider, { backgroundColor: theme.border }]} />
        <View style={styles.detailPriceRow}>
          <Text style={[styles.detailPriceLabel, { color: theme.textSecondary }]}>Subtotal</Text>
          <Text style={[styles.detailPriceValue, { color: theme.text }]}>₹{order.totalAmount}</Text>
        </View>
        <View style={styles.detailPriceRow}>
          <Text style={[styles.detailPriceLabel, { color: theme.textSecondary }]}>Delivery</Text>
          <Text
            style={[
              styles.detailPriceValue,
              { color: order.deliveryFee === 0 ? '#16A34A' : theme.text },
            ]}
          >
            {order.deliveryFee === 0 ? 'FREE' : `₹${order.deliveryFee}`}
          </Text>
        </View>
        <View style={[styles.detailDivider, { backgroundColor: theme.border }]} />
        <View style={styles.detailPriceRow}>
          <Text style={[styles.detailTotalLabel, { color: theme.text }]}>Total Paid</Text>
          <Text style={[styles.detailTotalValue, { color: theme.primary }]}>₹{order.grandTotal}</Text>
        </View>
      </View>

      {/* Reorder Button */}
      <TouchableOpacity
        style={[styles.reorderButton, { backgroundColor: theme.primary }]}
        onPress={onReorder}
        activeOpacity={0.8}
      >
        <Text style={styles.reorderIcon}>🔄</Text>
        <Text style={styles.reorderText}>Reorder These Items</Text>
      </TouchableOpacity>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

function OrderCard({ order }: { order: Order }) {
  const theme = useTheme();
  const selectOrder = useOrderStore((s) => s.selectOrder);
  const statusInfo = STATUS_CONFIG[order.status];
  const itemCount = order.items.reduce((sum, i) => sum + i.quantity, 0);
  const previewItems = order.items.slice(0, 3);

  return (
    <TouchableOpacity
      style={[styles.orderCard, { backgroundColor: theme.surface, borderColor: theme.border }]}
      onPress={() => selectOrder(order.id)}
      activeOpacity={0.7}
    >
      <View style={styles.orderCardTop}>
        <View>
          <Text style={[styles.orderCardId, { color: theme.text }]}>{order.id}</Text>
          <Text style={[styles.orderCardDate, { color: theme.textSecondary }]}>
            {formatDate(order.placedAt)}
          </Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: statusInfo.bg }]}>
          <View style={[styles.statusBadgeDot, { backgroundColor: statusInfo.color }]} />
          <Text style={[styles.statusBadgeText, { color: statusInfo.color }]}>
            {statusInfo.label}
          </Text>
        </View>
      </View>

      <View style={styles.orderCardItems}>
        {previewItems.map((item) => (
          item.image ? (
            <Image
              key={item.id}
              source={{ uri: item.image }}
              style={styles.orderCardItemImage}
              contentFit="cover"
            />
          ) : (
            <View
              key={item.id}
              style={[styles.orderCardItemImage, { backgroundColor: theme.border }]}
            >
              <Text style={{ fontSize: 12 }}>📦</Text>
            </View>
          )
        ))}
        {order.items.length > 3 ? (
          <View style={[styles.orderCardMoreBadge, { backgroundColor: theme.border }]}>
            <Text style={[styles.orderCardMoreText, { color: theme.text }]}>
              +{order.items.length - 3}
            </Text>
          </View>
        ) : null}
        <View style={styles.orderCardItemsSpacer} />
        <Text style={[styles.orderCardItemCount, { color: theme.textSecondary }]}>
          {itemCount} item{itemCount > 1 ? 's' : ''}
        </Text>
      </View>

      <View style={[styles.orderCardBottom, { borderTopColor: theme.border }]}>
        <Text style={[styles.orderCardTotal, { color: theme.primary }]}>₹{order.grandTotal}</Text>
        <Text style={[styles.orderCardArrow, { color: theme.textSecondary }]}>View Details →</Text>
      </View>
    </TouchableOpacity>
  );
}

function OrdersOverlayInner() {
  const theme = useTheme();
  const isOpen = useOrderStore((s) => s.isOpen);
  const orders = useOrderStore((s) => s.orders);
  const selectedOrderId = useOrderStore((s) => s.selectedOrderId);
  const closeOrders = useOrderStore((s) => s.closeOrders);
  const { width: windowWidth } = useWindowDimensions();

  if (!isOpen) return null;

  const modalWidth = Platform.OS === 'web' ? Math.min(480, windowWidth) : windowWidth;
  const selectedOrder = selectedOrderId
    ? orders.find((o) => o.id === selectedOrderId) ?? null
    : null;

  return (
    <View style={styles.overlay}>
      <TouchableOpacity style={styles.backdrop} onPress={closeOrders} activeOpacity={1} />
      <View style={[styles.modal, { backgroundColor: theme.background, width: modalWidth }]}>
        {/* Header */}
        <View style={[styles.header, { borderBottomColor: theme.border }]}>
          <View style={styles.headerSpacer} />
          <Text style={[styles.headerTitle, { color: theme.text }]}>
            {selectedOrder ? 'Order Details' : 'My Orders'}
          </Text>
          <TouchableOpacity onPress={closeOrders} style={styles.closeBtn}>
            <Text style={[styles.closeBtnText, { color: theme.textSecondary }]}>✕</Text>
          </TouchableOpacity>
        </View>

        {selectedOrder ? (
          <OrderDetail order={selectedOrder} />
        ) : orders.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>📋</Text>
            <Text style={[styles.emptyTitle, { color: theme.text }]}>No orders yet</Text>
            <Text style={[styles.emptySubtitle, { color: theme.textSecondary }]}>
              Your placed orders will appear here
            </Text>
            <TouchableOpacity
              style={[styles.emptyButton, { backgroundColor: theme.primary }]}
              onPress={closeOrders}
              activeOpacity={0.8}
            >
              <Text style={styles.emptyButtonText}>Start Shopping</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <ScrollView style={styles.ordersList} contentContainerStyle={styles.ordersListContent}>
            <Text style={[styles.ordersCount, { color: theme.textSecondary }]}>
              {orders.length} order{orders.length > 1 ? 's' : ''} placed
            </Text>
            {orders.map((order) => (
              <OrderCard key={order.id} order={order} />
            ))}
          </ScrollView>
        )}
      </View>
    </View>
  );
}

export const OrdersOverlay = React.memo(OrdersOverlayInner);

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 950,
    alignItems: 'center',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modal: {
    position: 'absolute',
    top: Platform.OS === 'web' ? 20 : 0,
    bottom: 0,
    borderTopLeftRadius: Platform.OS === 'web' ? 16 : 0,
    borderTopRightRadius: Platform.OS === 'web' ? 16 : 0,
    overflow: 'hidden',
    ...shadow(0, -2, 12, 0.15, 10),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  headerSpacer: {
    width: 32,
  },
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtnText: {
    fontSize: 14,
    fontWeight: '600',
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  emptyEmoji: {
    fontSize: 56,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 24,
  },
  emptyButton: {
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 12,
  },
  emptyButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  ordersList: {
    flex: 1,
  },
  ordersListContent: {
    padding: 16,
    paddingBottom: 40,
  },
  ordersCount: {
    fontSize: 13,
    fontWeight: '500',
    marginBottom: 12,
  },
  orderCard: {
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 12,
    overflow: 'hidden',
  },
  orderCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: 14,
    paddingBottom: 10,
  },
  orderCardId: {
    fontSize: 15,
    fontWeight: '700',
  },
  orderCardDate: {
    fontSize: 12,
    marginTop: 2,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusBadgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 5,
  },
  statusBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  orderCardItems: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingBottom: 10,
  },
  orderCardItemImage: {
    width: 36,
    height: 36,
    borderRadius: 8,
    marginRight: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  orderCardMoreBadge: {
    width: 36,
    height: 36,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 6,
  },
  orderCardMoreText: {
    fontSize: 12,
    fontWeight: '700',
  },
  orderCardItemsSpacer: {
    flex: 1,
  },
  orderCardItemCount: {
    fontSize: 12,
    fontWeight: '500',
  },
  orderCardBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  orderCardTotal: {
    fontSize: 16,
    fontWeight: '800',
  },
  orderCardArrow: {
    fontSize: 13,
    fontWeight: '600',
  },
  // Detail styles
  detailScroll: {
    flex: 1,
    padding: 16,
  },
  detailBack: {
    marginBottom: 16,
  },
  detailBackText: {
    fontSize: 15,
    fontWeight: '600',
  },
  statusBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    marginBottom: 14,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 10,
  },
  statusBannerInfo: {
    flex: 1,
  },
  statusBannerLabel: {
    fontSize: 16,
    fontWeight: '700',
  },
  statusBannerTime: {
    fontSize: 12,
    marginTop: 1,
  },
  statusEta: {
    fontSize: 12,
    fontWeight: '600',
  },
  detailCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    marginBottom: 12,
  },
  detailCardLabel: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  detailOrderId: {
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: 1,
  },
  detailDate: {
    fontSize: 13,
    marginTop: 4,
  },
  detailCardTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 10,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 0.5,
  },
  detailItemImage: {
    width: 44,
    height: 44,
    borderRadius: 8,
    marginRight: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailItemInfo: {
    flex: 1,
    marginRight: 8,
  },
  detailItemName: {
    fontSize: 13,
    fontWeight: '500',
    lineHeight: 18,
  },
  detailItemQty: {
    fontSize: 12,
    marginTop: 2,
  },
  detailItemTotal: {
    fontSize: 14,
    fontWeight: '700',
  },
  detailAddressName: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 4,
  },
  detailAddressLine: {
    fontSize: 13,
    lineHeight: 20,
  },
  detailPayment: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 10,
  },
  detailDivider: {
    height: 1,
    marginVertical: 8,
  },
  detailPriceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  detailPriceLabel: {
    fontSize: 14,
  },
  detailPriceValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  detailTotalLabel: {
    fontSize: 16,
    fontWeight: '700',
  },
  detailTotalValue: {
    fontSize: 20,
    fontWeight: '800',
  },
  reorderButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    borderRadius: 12,
    marginTop: 4,
  },
  reorderIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  reorderText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
