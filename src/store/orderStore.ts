import { create } from 'zustand';
import type { CartItem } from './cartStore';
import type { DeliveryAddress, PaymentMethod } from './checkoutStore';

export type OrderStatus = 'confirmed' | 'packed' | 'delivered';

const STATUS_SEQUENCE: OrderStatus[] = ['confirmed', 'packed', 'delivered'];

export interface Order {
  id: string;
  items: CartItem[];
  address: DeliveryAddress;
  paymentMethod: PaymentMethod;
  totalAmount: number;
  deliveryFee: number;
  grandTotal: number;
  status: OrderStatus;
  placedAt: number;
  estimatedDelivery: string;
}

interface OrderState {
  orders: Order[];
  isOpen: boolean;
  selectedOrderId: string | null;
  addOrder: (order: Order) => void;
  openOrders: () => void;
  closeOrders: () => void;
  selectOrder: (id: string | null) => void;
  updateOrderStatus: (id: string, status: OrderStatus) => void;
}

const statusTimers = new Map<string, ReturnType<typeof setTimeout>[]>();

function scheduleStatusProgression(orderId: string) {
  const timers: ReturnType<typeof setTimeout>[] = [];

  const transitions: { status: OrderStatus; delay: number }[] = [
    { status: 'packed', delay: 8000 },
    { status: 'delivered', delay: 20000 },
  ];

  for (const { status, delay } of transitions) {
    const timer = setTimeout(() => {
      useOrderStore.getState().updateOrderStatus(orderId, status);
    }, delay);
    timers.push(timer);
  }

  statusTimers.set(orderId, timers);
}

export const useOrderStore = create<OrderState>((set) => ({
  orders: [],
  isOpen: false,
  selectedOrderId: null,

  addOrder: (order) => {
    set((state) => ({ orders: [order, ...state.orders] }));
    scheduleStatusProgression(order.id);
  },

  openOrders: () => set({ isOpen: true, selectedOrderId: null }),
  closeOrders: () => set({ isOpen: false, selectedOrderId: null }),
  selectOrder: (id) => set({ selectedOrderId: id }),

  updateOrderStatus: (id, status) =>
    set((state) => ({
      orders: state.orders.map((o) =>
        o.id === id ? { ...o, status } : o,
      ),
    })),
}));

export function useOrderCount(): number {
  return useOrderStore((s) => s.orders.length);
}

export { STATUS_SEQUENCE };
