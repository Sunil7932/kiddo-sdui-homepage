import { create } from 'zustand';

export type CheckoutStep = 'closed' | 'address' | 'summary' | 'processing' | 'success';

export interface DeliveryAddress {
  name: string;
  phone: string;
  addressLine: string;
  city: string;
  pincode: string;
}

export type PaymentMethod = 'cod' | 'upi' | 'card';

interface CheckoutState {
  step: CheckoutStep;
  address: DeliveryAddress;
  paymentMethod: PaymentMethod;
  orderId: string | null;
  openCheckout: () => void;
  closeCheckout: () => void;
  setStep: (step: CheckoutStep) => void;
  setAddress: (address: DeliveryAddress) => void;
  setPaymentMethod: (method: PaymentMethod) => void;
  placeOrder: () => void;
}

function generateOrderId(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let id = 'KD-';
  for (let i = 0; i < 8; i++) {
    id += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return id;
}

export const useCheckoutStore = create<CheckoutState>((set) => ({
  step: 'closed',
  address: {
    name: '',
    phone: '',
    addressLine: '',
    city: '',
    pincode: '',
  },
  paymentMethod: 'cod',
  orderId: null,

  openCheckout: () => set({ step: 'address' }),
  closeCheckout: () => set({ step: 'closed', orderId: null }),
  setStep: (step) => set({ step }),
  setAddress: (address) => set({ address }),
  setPaymentMethod: (method) => set({ paymentMethod: method }),
  placeOrder: () => set({ step: 'success', orderId: generateOrderId() }),
}));
