export type ActionType =
  | 'ADD_TO_CART'
  | 'REMOVE_FROM_CART'
  | 'DEEP_LINK'
  | 'NAVIGATE'
  | 'APPLY_MYSTERY_GIFT_COUPON'
  | 'OPEN_PRODUCT'
  | 'SHARE';

export interface AddToCartPayload {
  id: string;
  name?: string;
  price?: number;
  image?: string;
}

export interface RemoveFromCartPayload {
  id: string;
}

export interface DeepLinkPayload {
  url: string;
}

export interface NavigatePayload {
  screen: string;
  params?: Record<string, string>;
}

export interface CouponPayload {
  couponCode: string;
  productId?: string;
  name?: string;
  price?: number;
  image?: string;
}

export interface OpenProductPayload {
  id: string;
  slug?: string;
}

export interface SharePayload {
  url: string;
  message?: string;
}

export type SDUIAction =
  | { type: 'ADD_TO_CART'; payload: AddToCartPayload }
  | { type: 'REMOVE_FROM_CART'; payload: RemoveFromCartPayload }
  | { type: 'DEEP_LINK'; payload: DeepLinkPayload }
  | { type: 'NAVIGATE'; payload: NavigatePayload }
  | { type: 'APPLY_MYSTERY_GIFT_COUPON'; payload: CouponPayload }
  | { type: 'OPEN_PRODUCT'; payload: OpenProductPayload }
  | { type: 'SHARE'; payload: SharePayload }
  | { type: string; payload: Record<string, unknown> };
