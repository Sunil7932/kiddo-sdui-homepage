import type { SDUIAction } from './actions';

export interface ProductItem {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  discount?: string;
  badge?: string;
  action: SDUIAction;
}

export interface ThemePalette {
  primary: string;
  secondary: string;
  background: string;
  surface: string;
  text: string;
  textSecondary: string;
  accent: string;
  border: string;
}

export interface BannerHeroData {
  id: string;
  type: 'BANNER_HERO';
  image: string;
  title?: string;
  subtitle?: string;
  aspectRatio?: number;
  action?: SDUIAction;
}

export interface ProductGrid2x2Data {
  id: string;
  type: 'PRODUCT_GRID_2X2';
  title?: string;
  products: ProductItem[];
}

export interface DynamicCollectionData {
  id: string;
  type: 'DYNAMIC_COLLECTION';
  title: string;
  subtitle?: string;
  themeTag?: string;
  items: ProductItem[];
  action?: SDUIAction;
}

export interface FullScreenOverlayData {
  id: string;
  type: 'FULL_SCREEN_OVERLAY';
  animation_url: string;
  loop?: boolean;
  autoPlay?: boolean;
}

export interface UnknownBlockData {
  id: string;
  type: string;
  [key: string]: unknown;
}

export type SDUIBlock =
  | BannerHeroData
  | ProductGrid2x2Data
  | DynamicCollectionData
  | FullScreenOverlayData
  | UnknownBlockData;

export interface CampaignOverlay {
  type: 'FULL_SCREEN_OVERLAY';
  animation_url: string;
  loop?: boolean;
}

export interface CampaignConfig {
  id: string;
  name: string;
  theme: ThemePalette;
  overlay: CampaignOverlay;
  blocks: SDUIBlock[];
}

export interface HomepagePayload {
  version: string;
  theme: ThemePalette;
  blocks: SDUIBlock[];
  campaign?: CampaignConfig;
}

export interface BlockComponentProps<T extends SDUIBlock = SDUIBlock> {
  data: T;
}
