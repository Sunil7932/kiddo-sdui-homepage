import { create } from 'zustand';

export interface CartItem {
  id: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
}

interface CartState {
  items: Record<string, CartItem>;
  totalCount: number;
  totalAmount: number;
  cartOpen: boolean;
  addToCart: (product: { id: string; name: string; price: number; image: string }) => void;
  removeFromCart: (id: string) => void;
  deleteFromCart: (id: string) => void;
  clearCart: () => void;
  toggleCart: () => void;
  closeCart: () => void;
}

function recalcTotals(items: Record<string, CartItem>) {
  let totalCount = 0;
  let totalAmount = 0;
  for (const item of Object.values(items)) {
    totalCount += item.quantity;
    totalAmount += item.price * item.quantity;
  }
  return { totalCount, totalAmount };
}

export const useCartStore = create<CartState>((set) => ({
  items: {},
  totalCount: 0,
  totalAmount: 0,
  cartOpen: false,

  addToCart: (product) =>
    set((state) => {
      const existing = state.items[product.id];
      const newItems = {
        ...state.items,
        [product.id]: existing
          ? { ...existing, quantity: existing.quantity + 1 }
          : { ...product, quantity: 1 },
      };
      return { items: newItems, ...recalcTotals(newItems) };
    }),

  removeFromCart: (id: string) =>
    set((state) => {
      const existing = state.items[id];
      if (!existing) return state;
      const newItems = { ...state.items };
      if (existing.quantity <= 1) {
        delete newItems[id];
      } else {
        newItems[id] = { ...existing, quantity: existing.quantity - 1 };
      }
      return { items: newItems, ...recalcTotals(newItems) };
    }),

  deleteFromCart: (id: string) =>
    set((state) => {
      const newItems = { ...state.items };
      delete newItems[id];
      return { items: newItems, ...recalcTotals(newItems) };
    }),

  clearCart: () => set({ items: {}, totalCount: 0, totalAmount: 0 }),
  toggleCart: () => set((state) => ({ cartOpen: !state.cartOpen })),
  closeCart: () => set({ cartOpen: false }),
}));

export function useCartItemCount(id: string): number {
  return useCartStore((state) => state.items[id]?.quantity ?? 0);
}

export function useTotalCartCount(): number {
  return useCartStore((state) => state.totalCount);
}

export function useCartOpen(): boolean {
  return useCartStore((state) => state.cartOpen);
}
