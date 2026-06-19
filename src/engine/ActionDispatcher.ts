import { Platform } from 'react-native';
import type { SDUIAction } from '../types/actions';
import { useCartStore } from '../store/cartStore';
import { useNavigationStore } from '../components/common/DetailOverlay';

function showToast(message: string) {
  if (Platform.OS === 'web') {
    const existing = document.getElementById('kiddo-toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.id = 'kiddo-toast';
    toast.textContent = message;
    Object.assign(toast.style, {
      position: 'fixed',
      bottom: '80px',
      left: '50%',
      transform: 'translateX(-50%)',
      background: '#333',
      color: '#fff',
      padding: '10px 20px',
      borderRadius: '8px',
      fontSize: '14px',
      fontWeight: '600',
      zIndex: '10000',
      transition: 'opacity 0.3s',
      opacity: '1',
    });
    document.body.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      setTimeout(() => toast.remove(), 300);
    }, 2000);
  }
}

type ActionHandler = (payload: Record<string, unknown>) => void;

const handlers: Record<string, ActionHandler> = {
  ADD_TO_CART: (payload) => {
    const id = payload.id as string;
    const name = (payload.name as string) ?? 'Product';
    const price = (payload.price as number) ?? 0;
    const image = (payload.image as string) ?? '';
    if (!id) return;
    useCartStore.getState().addToCart({ id, name, price, image });
    showToast(`${name} added to cart`);
  },

  REMOVE_FROM_CART: (payload) => {
    const id = payload.id as string;
    if (!id) return;
    useCartStore.getState().removeFromCart(id);
  },

  DEEP_LINK: (payload) => {
    const url = payload.url as string;
    if (!url) return;
    useNavigationStore.getState().navigate({
      url,
      title: (payload.title as string) ?? undefined,
      image: (payload.image as string) ?? undefined,
    });
  },

  NAVIGATE: (payload) => {
    const screen = payload.screen as string;
    if (!screen) return;
    useNavigationStore.getState().navigate({
      url: `/screen/${screen}`,
      title: screen,
    });
  },

  APPLY_MYSTERY_GIFT_COUPON: (payload) => {
    const couponCode = payload.couponCode as string;
    if (!couponCode) return;
    showToast(`Coupon ${couponCode} applied! Surprise gift unlocked!`);
    const productId = payload.productId as string | undefined;
    if (productId) {
      useCartStore.getState().addToCart({
        id: productId,
        name: (payload.name as string) ?? 'Mystery Gift Item',
        price: (payload.price as number) ?? 0,
        image: (payload.image as string) ?? '',
      });
    }
  },

  OPEN_PRODUCT: (payload) => {
    const id = payload.id as string;
    if (!id) return;
    useNavigationStore.getState().navigate({
      url: `/product/${id}`,
      title: (payload.name as string) ?? `Product ${id}`,
      image: (payload.image as string) ?? undefined,
    });
  },

  SHARE: (payload) => {
    const message = (payload.message as string) ?? 'Check this out on Kiddo!';
    showToast(message);
  },
};

export function handleAction(action: SDUIAction): void {
  const handler = handlers[action.type];
  if (!handler) {
    if (__DEV__) {
      console.warn(`[ActionDispatcher] Unknown action type: ${action.type}`);
    }
    return;
  }
  handler(action.payload as Record<string, unknown>);
}
