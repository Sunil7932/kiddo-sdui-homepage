import React, { useCallback, useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
  StyleSheet,
  Platform,
  Animated,
  ActivityIndicator,
  useWindowDimensions,
} from 'react-native';
import { Image } from 'expo-image';
import { useTheme } from '../../context/ThemeContext';
import { shadow } from '../../utils/shadow';
import { useCartStore } from '../../store/cartStore';
import {
  useCheckoutStore,
  type DeliveryAddress,
  type PaymentMethod,
} from '../../store/checkoutStore';
import { useOrderStore } from '../../store/orderStore';

const PAYMENT_OPTIONS: { key: PaymentMethod; label: string; icon: string; desc: string }[] = [
  { key: 'cod', label: 'Cash on Delivery', icon: '💵', desc: 'Pay when you receive' },
  { key: 'upi', label: 'UPI', icon: '📱', desc: 'GPay, PhonePe, Paytm' },
  { key: 'card', label: 'Credit / Debit Card', icon: '💳', desc: 'Visa, Mastercard, RuPay' },
];

function AddressStep() {
  const theme = useTheme();
  const address = useCheckoutStore((s) => s.address);
  const setAddress = useCheckoutStore((s) => s.setAddress);
  const setStep = useCheckoutStore((s) => s.setStep);

  const [form, setForm] = useState<DeliveryAddress>(address);
  const [errors, setErrors] = useState<Partial<Record<keyof DeliveryAddress, string>>>({});

  const updateField = useCallback(
    (field: keyof DeliveryAddress, value: string) => {
      setForm((prev) => ({ ...prev, [field]: value }));
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    },
    [],
  );

  const validate = useCallback((): boolean => {
    const e: Partial<Record<keyof DeliveryAddress, string>> = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!form.phone.trim() || form.phone.replace(/\D/g, '').length < 10)
      e.phone = 'Valid 10-digit phone required';
    if (!form.addressLine.trim()) e.addressLine = 'Address is required';
    if (!form.city.trim()) e.city = 'City is required';
    if (!form.pincode.trim() || form.pincode.replace(/\D/g, '').length < 6)
      e.pincode = 'Valid 6-digit pincode required';
    setErrors(e);
    return Object.keys(e).length === 0;
  }, [form]);

  const onContinue = useCallback(() => {
    if (validate()) {
      setAddress(form);
      setStep('summary');
    }
  }, [validate, form, setAddress, setStep]);

  const fields: { key: keyof DeliveryAddress; label: string; placeholder: string; keyboard?: string }[] = [
    { key: 'name', label: 'Full Name', placeholder: 'John Doe' },
    { key: 'phone', label: 'Phone Number', placeholder: '9876543210', keyboard: 'phone-pad' },
    { key: 'addressLine', label: 'Delivery Address', placeholder: 'House no, Street, Landmark' },
    { key: 'city', label: 'City', placeholder: 'Mumbai' },
    { key: 'pincode', label: 'Pincode', placeholder: '400001', keyboard: 'number-pad' },
  ];

  return (
    <ScrollView style={styles.stepContent} keyboardShouldPersistTaps="handled">
      <Text style={[styles.stepTitle, { color: theme.text }]}>Delivery Address</Text>
      <Text style={[styles.stepSubtitle, { color: theme.textSecondary }]}>
        Where should we deliver your order?
      </Text>

      {fields.map(({ key, label, placeholder, keyboard }) => (
        <View key={key} style={styles.fieldGroup}>
          <Text style={[styles.fieldLabel, { color: theme.text }]}>{label}</Text>
          <TextInput
            style={[
              styles.input,
              {
                borderColor: errors[key] ? '#DC2626' : theme.border,
                color: theme.text,
                backgroundColor: theme.surface,
              },
            ]}
            placeholder={placeholder}
            placeholderTextColor={theme.textSecondary}
            value={form[key]}
            onChangeText={(v) => updateField(key, v)}
            keyboardType={keyboard as TextInput['props']['keyboardType']}
            autoCapitalize={key === 'name' ? 'words' : 'none'}
          />
          {errors[key] ? (
            <Text style={styles.errorText}>{errors[key]}</Text>
          ) : null}
        </View>
      ))}

      <TouchableOpacity
        style={[styles.primaryButton, { backgroundColor: theme.primary }]}
        onPress={onContinue}
        activeOpacity={0.8}
      >
        <Text style={styles.primaryButtonText}>Continue to Order Summary</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

function UpiInput({ value, onChange, theme }: { value: string; onChange: (v: string) => void; theme: ReturnType<typeof useTheme> }) {
  return (
    <View style={styles.paymentInputContainer}>
      <Text style={[styles.paymentInputLabel, { color: theme.text }]}>UPI ID</Text>
      <TextInput
        style={[styles.input, { borderColor: theme.border, color: theme.text, backgroundColor: theme.surface }]}
        placeholder="yourname@upi"
        placeholderTextColor={theme.textSecondary}
        value={value}
        onChangeText={onChange}
        autoCapitalize="none"
        keyboardType="email-address"
      />
    </View>
  );
}

function CardInput({
  cardNumber, setCardNumber,
  expiry, setExpiry,
  cvv, setCvv,
  nameOnCard, setNameOnCard,
  theme,
}: {
  cardNumber: string; setCardNumber: (v: string) => void;
  expiry: string; setExpiry: (v: string) => void;
  cvv: string; setCvv: (v: string) => void;
  nameOnCard: string; setNameOnCard: (v: string) => void;
  theme: ReturnType<typeof useTheme>;
}) {
  const formatCardNumber = useCallback((text: string) => {
    const digits = text.replace(/\D/g, '').slice(0, 16);
    const groups = digits.match(/.{1,4}/g);
    setCardNumber(groups ? groups.join(' ') : digits);
  }, [setCardNumber]);

  const formatExpiry = useCallback((text: string) => {
    const digits = text.replace(/\D/g, '').slice(0, 4);
    if (digits.length > 2) {
      setExpiry(digits.slice(0, 2) + '/' + digits.slice(2));
    } else {
      setExpiry(digits);
    }
  }, [setExpiry]);

  return (
    <View style={styles.paymentInputContainer}>
      <Text style={[styles.paymentInputLabel, { color: theme.text }]}>Card Number</Text>
      <TextInput
        style={[styles.input, { borderColor: theme.border, color: theme.text, backgroundColor: theme.surface }]}
        placeholder="1234 5678 9012 3456"
        placeholderTextColor={theme.textSecondary}
        value={cardNumber}
        onChangeText={formatCardNumber}
        keyboardType="number-pad"
        maxLength={19}
      />
      <View style={styles.cardRow}>
        <View style={styles.cardHalf}>
          <Text style={[styles.paymentInputLabel, { color: theme.text }]}>Expiry</Text>
          <TextInput
            style={[styles.input, { borderColor: theme.border, color: theme.text, backgroundColor: theme.surface }]}
            placeholder="MM/YY"
            placeholderTextColor={theme.textSecondary}
            value={expiry}
            onChangeText={formatExpiry}
            keyboardType="number-pad"
            maxLength={5}
          />
        </View>
        <View style={styles.cardHalf}>
          <Text style={[styles.paymentInputLabel, { color: theme.text }]}>CVV</Text>
          <TextInput
            style={[styles.input, { borderColor: theme.border, color: theme.text, backgroundColor: theme.surface }]}
            placeholder="•••"
            placeholderTextColor={theme.textSecondary}
            value={cvv}
            onChangeText={(t) => setCvv(t.replace(/\D/g, '').slice(0, 3))}
            keyboardType="number-pad"
            maxLength={3}
            secureTextEntry
          />
        </View>
      </View>
      <Text style={[styles.paymentInputLabel, { color: theme.text }]}>Name on Card</Text>
      <TextInput
        style={[styles.input, { borderColor: theme.border, color: theme.text, backgroundColor: theme.surface }]}
        placeholder="JOHN DOE"
        placeholderTextColor={theme.textSecondary}
        value={nameOnCard}
        onChangeText={setNameOnCard}
        autoCapitalize="characters"
      />
    </View>
  );
}

function SummaryStep() {
  const theme = useTheme();
  const address = useCheckoutStore((s) => s.address);
  const paymentMethod = useCheckoutStore((s) => s.paymentMethod);
  const setPaymentMethod = useCheckoutStore((s) => s.setPaymentMethod);
  const setStep = useCheckoutStore((s) => s.setStep);
  const placeOrder = useCheckoutStore((s) => s.placeOrder);
  const items = useCartStore((s) => s.items);
  const totalAmount = useCartStore((s) => s.totalAmount);
  const totalCount = useCartStore((s) => s.totalCount);
  const clearCart = useCartStore((s) => s.clearCart);
  const closeCart = useCartStore((s) => s.closeCart);
  const addOrder = useOrderStore((s) => s.addOrder);

  const [upiId, setUpiId] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [nameOnCard, setNameOnCard] = useState('');
  const [paymentError, setPaymentError] = useState('');

  const deliveryFee = totalAmount >= 299 ? 0 : 29;
  const grandTotal = totalAmount + deliveryFee;
  const cartItems = Object.values(items);

  const validatePayment = useCallback((): boolean => {
    if (paymentMethod === 'upi') {
      if (!upiId.trim() || !upiId.includes('@')) {
        setPaymentError('Enter a valid UPI ID (e.g. name@upi)');
        return false;
      }
    }
    if (paymentMethod === 'card') {
      const digits = cardNumber.replace(/\D/g, '');
      if (digits.length < 16) {
        setPaymentError('Enter a valid 16-digit card number');
        return false;
      }
      if (expiry.length < 5) {
        setPaymentError('Enter a valid expiry (MM/YY)');
        return false;
      }
      if (cvv.length < 3) {
        setPaymentError('Enter a valid 3-digit CVV');
        return false;
      }
      if (!nameOnCard.trim()) {
        setPaymentError('Enter name on card');
        return false;
      }
    }
    setPaymentError('');
    return true;
  }, [paymentMethod, upiId, cardNumber, expiry, cvv, nameOnCard]);

  const onPlaceOrder = useCallback(() => {
    if (!validatePayment()) return;

    placeOrder();
    addOrder({
      id: useCheckoutStore.getState().orderId!,
      items: cartItems.map((item) => ({ ...item })),
      address: { ...address },
      paymentMethod,
      totalAmount,
      deliveryFee,
      grandTotal,
      status: 'confirmed',
      placedAt: Date.now(),
      estimatedDelivery: '10 - 15 minutes',
    });
    clearCart();
    closeCart();

    // Start processing step, then move to success
    const store = useCheckoutStore.getState();
    useCheckoutStore.setState({ step: 'processing' });
    setTimeout(() => {
      useCheckoutStore.setState({ step: 'success' });
    }, 2200);
  }, [validatePayment, placeOrder, addOrder, cartItems, address, paymentMethod, totalAmount, deliveryFee, grandTotal, clearCart, closeCart]);

  const onSelectPayment = useCallback((method: PaymentMethod) => {
    setPaymentMethod(method);
    setPaymentError('');
  }, [setPaymentMethod]);

  return (
    <ScrollView style={styles.stepContent} keyboardShouldPersistTaps="handled">
      <Text style={[styles.stepTitle, { color: theme.text }]}>Order Summary</Text>

      {/* Delivery Address Card */}
      <View style={[styles.sectionCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <View style={styles.sectionCardHeader}>
          <Text style={[styles.sectionLabel, { color: theme.text }]}>Deliver to</Text>
          <TouchableOpacity onPress={() => setStep('address')}>
            <Text style={[styles.changeLink, { color: theme.primary }]}>Change</Text>
          </TouchableOpacity>
        </View>
        <Text style={[styles.addressName, { color: theme.text }]}>{address.name}</Text>
        <Text style={[styles.addressDetail, { color: theme.textSecondary }]}>
          {address.addressLine}, {address.city} - {address.pincode}
        </Text>
        <Text style={[styles.addressDetail, { color: theme.textSecondary }]}>
          Phone: {address.phone}
        </Text>
      </View>

      {/* Items */}
      <View style={[styles.sectionCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <Text style={[styles.sectionLabel, { color: theme.text }]}>
          Items ({totalCount})
        </Text>
        {cartItems.map((item) => (
          <View key={item.id} style={[styles.summaryItem, { borderBottomColor: theme.border }]}>
            {item.image ? (
              <Image
                source={{ uri: item.image }}
                style={styles.summaryItemImage}
                contentFit="cover"
              />
            ) : (
              <View style={[styles.summaryItemImage, { backgroundColor: theme.border }]}>
                <Text style={{ fontSize: 16 }}>📦</Text>
              </View>
            )}
            <View style={styles.summaryItemInfo}>
              <Text style={[styles.summaryItemName, { color: theme.text }]} numberOfLines={1}>
                {item.name}
              </Text>
              <Text style={[styles.summaryItemQty, { color: theme.textSecondary }]}>
                Qty: {item.quantity}
              </Text>
            </View>
            <Text style={[styles.summaryItemPrice, { color: theme.text }]}>
              ₹{item.price * item.quantity}
            </Text>
          </View>
        ))}
      </View>

      {/* Payment Method */}
      <View style={[styles.sectionCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <Text style={[styles.sectionLabel, { color: theme.text }]}>Payment Method</Text>
        {PAYMENT_OPTIONS.map((opt) => (
          <TouchableOpacity
            key={opt.key}
            style={[
              styles.paymentOption,
              {
                borderColor: paymentMethod === opt.key ? theme.primary : theme.border,
                backgroundColor: paymentMethod === opt.key ? theme.primary + '10' : 'transparent',
              },
            ]}
            onPress={() => onSelectPayment(opt.key)}
            activeOpacity={0.7}
          >
            <Text style={styles.paymentIcon}>{opt.icon}</Text>
            <View style={styles.paymentInfo}>
              <Text style={[styles.paymentLabel, { color: theme.text }]}>{opt.label}</Text>
              <Text style={[styles.paymentDesc, { color: theme.textSecondary }]}>{opt.desc}</Text>
            </View>
            <View
              style={[
                styles.radio,
                { borderColor: paymentMethod === opt.key ? theme.primary : theme.border },
              ]}
            >
              {paymentMethod === opt.key ? (
                <View style={[styles.radioFill, { backgroundColor: theme.primary }]} />
              ) : null}
            </View>
          </TouchableOpacity>
        ))}

        {paymentMethod === 'upi' ? (
          <UpiInput value={upiId} onChange={(v) => { setUpiId(v); setPaymentError(''); }} theme={theme} />
        ) : null}

        {paymentMethod === 'card' ? (
          <CardInput
            cardNumber={cardNumber} setCardNumber={(v) => { setCardNumber(v); setPaymentError(''); }}
            expiry={expiry} setExpiry={(v) => { setExpiry(v); setPaymentError(''); }}
            cvv={cvv} setCvv={(v) => { setCvv(v); setPaymentError(''); }}
            nameOnCard={nameOnCard} setNameOnCard={(v) => { setNameOnCard(v); setPaymentError(''); }}
            theme={theme}
          />
        ) : null}

        {paymentError ? (
          <Text style={styles.paymentErrorText}>{paymentError}</Text>
        ) : null}
      </View>

      {/* Price Breakdown */}
      <View style={[styles.sectionCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <Text style={[styles.sectionLabel, { color: theme.text }]}>Price Details</Text>
        <View style={styles.priceRow}>
          <Text style={[styles.priceLabel, { color: theme.textSecondary }]}>
            Items ({totalCount})
          </Text>
          <Text style={[styles.priceValue, { color: theme.text }]}>₹{totalAmount}</Text>
        </View>
        <View style={styles.priceRow}>
          <Text style={[styles.priceLabel, { color: theme.textSecondary }]}>Delivery Fee</Text>
          <Text
            style={[
              styles.priceValue,
              { color: deliveryFee === 0 ? '#16A34A' : theme.text },
            ]}
          >
            {deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}
          </Text>
        </View>
        <View style={[styles.divider, { backgroundColor: theme.border }]} />
        <View style={styles.priceRow}>
          <Text style={[styles.totalLabel, { color: theme.text }]}>Total</Text>
          <Text style={[styles.totalValue, { color: theme.primary }]}>₹{grandTotal}</Text>
        </View>
      </View>

      <TouchableOpacity
        style={[styles.primaryButton, { backgroundColor: theme.primary }]}
        onPress={onPlaceOrder}
        activeOpacity={0.8}
      >
        <Text style={styles.primaryButtonText}>
          {paymentMethod === 'cod' ? 'Place Order' : `Pay ₹${grandTotal}`}
        </Text>
      </TouchableOpacity>

      <View style={styles.bottomSpacer} />
    </ScrollView>
  );
}

function ProcessingStep() {
  const theme = useTheme();
  const paymentMethod = useCheckoutStore((s) => s.paymentMethod);

  const pulseAnim = useRef(new Animated.Value(0.3)).current;
  const dotAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 0.3, duration: 800, useNativeDriver: true }),
      ]),
    );
    pulse.start();

    const dots = Animated.loop(
      Animated.timing(dotAnim, { toValue: 3, duration: 1500, useNativeDriver: false }),
    );
    dots.start();

    return () => {
      pulse.stop();
      dots.stop();
    };
  }, [pulseAnim, dotAnim]);

  const label =
    paymentMethod === 'upi'
      ? 'Processing UPI Payment'
      : paymentMethod === 'card'
        ? 'Processing Card Payment'
        : 'Confirming Your Order';

  const sublabel =
    paymentMethod === 'cod'
      ? 'Setting up your order...'
      : 'Please do not close this screen';

  return (
    <View style={styles.processingContainer}>
      <Animated.View style={[styles.processingCircle, { backgroundColor: theme.primary, opacity: pulseAnim }]}>
        <ActivityIndicator size="large" color="#FFFFFF" />
      </Animated.View>
      <Text style={[styles.processingTitle, { color: theme.text }]}>{label}</Text>
      <Text style={[styles.processingSubtitle, { color: theme.textSecondary }]}>{sublabel}</Text>
      <View style={[styles.processingSecure, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <Text style={styles.processingSecureIcon}>🔒</Text>
        <Text style={[styles.processingSecureText, { color: theme.textSecondary }]}>
          Secured by 256-bit encryption
        </Text>
      </View>
    </View>
  );
}

function SuccessStep() {
  const theme = useTheme();
  const orderId = useCheckoutStore((s) => s.orderId);
  const closeCheckout = useCheckoutStore((s) => s.closeCheckout);
  const openOrders = useOrderStore((s) => s.openOrders);
  const selectOrder = useOrderStore((s) => s.selectOrder);

  const scaleAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 4,
        tension: 60,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
    ]).start();
  }, [scaleAnim, fadeAnim]);

  const onViewOrders = useCallback(() => {
    closeCheckout();
    if (orderId) {
      selectOrder(orderId);
    }
    openOrders();
  }, [closeCheckout, openOrders, selectOrder, orderId]);

  return (
    <View style={styles.successContainer}>
      <Animated.View style={[styles.successIcon, { transform: [{ scale: scaleAnim }] }]}>
        <View style={[styles.successCircle, { backgroundColor: '#16A34A' }]}>
          <Text style={styles.successCheck}>✓</Text>
        </View>
      </Animated.View>

      <Animated.View style={[styles.successContent, { opacity: fadeAnim }]}>
        <Text style={[styles.successTitle, { color: theme.text }]}>Order Placed!</Text>
        <Text style={[styles.successSubtitle, { color: theme.textSecondary }]}>
          Your order has been confirmed
        </Text>

        <View style={[styles.orderIdCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.orderIdLabel, { color: theme.textSecondary }]}>Order ID</Text>
          <Text style={[styles.orderIdValue, { color: theme.primary }]}>{orderId}</Text>
        </View>

        <View style={[styles.deliveryCard, { backgroundColor: '#F0FDF4', borderColor: '#BBF7D0' }]}>
          <Text style={styles.deliveryIcon}>🚀</Text>
          <View style={styles.deliveryInfo}>
            <Text style={[styles.deliveryTitle, { color: '#166534' }]}>
              Estimated Delivery
            </Text>
            <Text style={[styles.deliveryTime, { color: '#15803D' }]}>
              10 - 15 minutes
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.primaryButton, { backgroundColor: theme.primary }]}
          onPress={onViewOrders}
          activeOpacity={0.8}
        >
          <Text style={styles.primaryButtonText}>View Order Details</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.secondaryButton, { borderColor: theme.border }]}
          onPress={closeCheckout}
          activeOpacity={0.8}
        >
          <Text style={[styles.secondaryButtonText, { color: theme.text }]}>Continue Shopping</Text>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

function CheckoutOverlayInner() {
  const theme = useTheme();
  const step = useCheckoutStore((s) => s.step);
  const closeCheckout = useCheckoutStore((s) => s.closeCheckout);
  const setStep = useCheckoutStore((s) => s.setStep);
  const { width: windowWidth } = useWindowDimensions();

  if (step === 'closed') return null;

  const modalWidth = Platform.OS === 'web' ? Math.min(480, windowWidth) : windowWidth;

  const title =
    step === 'address'
      ? 'Checkout'
      : step === 'summary'
        ? 'Review Order'
        : step === 'processing'
          ? 'Processing'
          : 'Confirmation';

  const showBack = step === 'summary';
  const showClose = step === 'address' || step === 'summary';

  return (
    <View style={styles.overlay}>
      <TouchableOpacity
        style={styles.backdrop}
        onPress={step === 'success' ? closeCheckout : undefined}
        activeOpacity={1}
      />
      <View style={[styles.modal, { backgroundColor: theme.background, width: modalWidth }]}>
        {/* Header */}
        <View style={[styles.header, { borderBottomColor: theme.border }]}>
          {showBack ? (
            <TouchableOpacity onPress={() => setStep('address')} style={styles.backButton}>
              <Text style={[styles.backArrow, { color: theme.primary }]}>←</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.backButton} />
          )}
          <Text style={[styles.headerTitle, { color: theme.text }]}>{title}</Text>
          {showClose ? (
            <TouchableOpacity onPress={closeCheckout} style={styles.closeBtn}>
              <Text style={[styles.closeBtnText, { color: theme.textSecondary }]}>✕</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.closeBtn} />
          )}
        </View>

        {/* Step Content */}
        {step === 'address' ? <AddressStep /> : null}
        {step === 'summary' ? <SummaryStep /> : null}
        {step === 'processing' ? <ProcessingStep /> : null}
        {step === 'success' ? <SuccessStep /> : null}
      </View>
    </View>
  );
}

export const CheckoutOverlay = React.memo(CheckoutOverlayInner);

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1100,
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
  backButton: {
    width: 32,
    alignItems: 'center',
  },
  backArrow: {
    fontSize: 22,
    fontWeight: '700',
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
  stepContent: {
    flex: 1,
    padding: 16,
  },
  stepTitle: {
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 4,
  },
  stepSubtitle: {
    fontSize: 14,
    marginBottom: 20,
  },
  fieldGroup: {
    marginBottom: 16,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 6,
  },
  input: {
    borderWidth: 1.5,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
  },
  errorText: {
    color: '#DC2626',
    fontSize: 12,
    marginTop: 4,
    fontWeight: '500',
  },
  primaryButton: {
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 8,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  secondaryButton: {
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1.5,
    marginBottom: 16,
  },
  secondaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  sectionCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    marginBottom: 14,
  },
  sectionCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  sectionLabel: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 8,
  },
  changeLink: {
    fontSize: 13,
    fontWeight: '600',
  },
  addressName: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 2,
  },
  addressDetail: {
    fontSize: 13,
    lineHeight: 20,
  },
  summaryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 0.5,
  },
  summaryItemImage: {
    width: 40,
    height: 40,
    borderRadius: 8,
    marginRight: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryItemInfo: {
    flex: 1,
    marginRight: 8,
  },
  summaryItemName: {
    fontSize: 13,
    fontWeight: '500',
  },
  summaryItemQty: {
    fontSize: 12,
    marginTop: 1,
  },
  summaryItemPrice: {
    fontSize: 14,
    fontWeight: '700',
  },
  paymentOption: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
  },
  paymentIcon: {
    fontSize: 22,
    marginRight: 12,
  },
  paymentInfo: {
    flex: 1,
  },
  paymentLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  paymentDesc: {
    fontSize: 12,
    marginTop: 1,
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioFill: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  paymentInputContainer: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  paymentInputLabel: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 6,
    marginTop: 4,
  },
  cardRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 4,
  },
  cardHalf: {
    flex: 1,
  },
  paymentErrorText: {
    color: '#DC2626',
    fontSize: 13,
    fontWeight: '600',
    marginTop: 8,
    textAlign: 'center',
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  priceLabel: {
    fontSize: 14,
  },
  priceValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    marginVertical: 8,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '700',
  },
  totalValue: {
    fontSize: 20,
    fontWeight: '800',
  },
  bottomSpacer: {
    height: 40,
  },
  processingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  processingCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 28,
  },
  processingTitle: {
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 8,
    textAlign: 'center',
  },
  processingSubtitle: {
    fontSize: 14,
    marginBottom: 32,
    textAlign: 'center',
  },
  processingSecure: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
  },
  processingSecureIcon: {
    fontSize: 14,
    marginRight: 6,
  },
  processingSecureText: {
    fontSize: 13,
    fontWeight: '500',
  },
  successContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  successIcon: {
    marginBottom: 24,
  },
  successCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  successCheck: {
    color: '#FFFFFF',
    fontSize: 40,
    fontWeight: '800',
  },
  successContent: {
    alignItems: 'center',
    width: '100%',
  },
  successTitle: {
    fontSize: 26,
    fontWeight: '800',
    marginBottom: 4,
  },
  successSubtitle: {
    fontSize: 15,
    marginBottom: 24,
  },
  orderIdCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    alignItems: 'center',
    width: '100%',
    marginBottom: 16,
  },
  orderIdLabel: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  orderIdValue: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 1,
  },
  deliveryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    width: '100%',
    marginBottom: 24,
  },
  deliveryIcon: {
    fontSize: 28,
    marginRight: 12,
  },
  deliveryInfo: {
    flex: 1,
  },
  deliveryTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  deliveryTime: {
    fontSize: 18,
    fontWeight: '800',
    marginTop: 2,
  },
});
