import { Platform, useWindowDimensions } from 'react-native';

/**
 * Maximum width the app canvas occupies on the web. On phones and small
 * tablets the renderer goes edge-to-edge; on larger screens the operational
 * feed is centered inside a fixed-width canvas so the layout never stretches
 * into unreadable line lengths.
 */
export const APP_MAX_WIDTH = 1200;

/** Breakpoints used to derive responsive layout decisions. */
export const BREAKPOINTS = {
  /** Below this the UI is a single-column phone layout. */
  tablet: 560,
  /** At/above this the product grid expands to four columns. */
  desktop: 700,
} as const;

export interface ResponsiveInfo {
  /** Raw viewport width. */
  windowWidth: number;
  /** Width of the centered app canvas (window width clamped to APP_MAX_WIDTH). */
  contentWidth: number;
  /** True on web once the viewport is wider than the canvas (desktop framing). */
  isWide: boolean;
  /** True on web tablet-and-up viewports. */
  isTablet: boolean;
}

/**
 * Single source of truth for responsive sizing. Native always renders a
 * full-width phone layout; the web build adapts across phone / tablet /
 * desktop while keeping the q-commerce feed comfortably centered.
 */
export function useResponsive(): ResponsiveInfo {
  const { width: windowWidth } = useWindowDimensions();
  const isWeb = Platform.OS === 'web';

  const contentWidth = isWeb ? Math.min(windowWidth, APP_MAX_WIDTH) : windowWidth;
  const isWide = isWeb && windowWidth > APP_MAX_WIDTH;
  const isTablet = isWeb && windowWidth >= BREAKPOINTS.tablet;

  return { windowWidth, contentWidth, isWide, isTablet };
}

/**
 * Number of columns the PRODUCT_GRID_2X2 block should render for a given
 * content width. Stays a balanced 2-up grid on phones and expands to a clean
 * 4-up row on wide screens so the four catalog items never blow up in size.
 */
export function gridColumnsFor(contentWidth: number): number {
  return contentWidth >= BREAKPOINTS.desktop ? 4 : 2;
}
