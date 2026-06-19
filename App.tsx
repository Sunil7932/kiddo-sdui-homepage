import React, { useMemo } from 'react';
import { SafeAreaView, View, Text, TouchableOpacity, StyleSheet, StatusBar, Platform } from 'react-native';
import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import { SDUIRenderer } from './src/engine/SDUIRenderer';
import { ComponentRegistry } from './src/registry/ComponentRegistry';
import { BannerHero } from './src/components/blocks/BannerHero';
import { ProductGrid2x2 } from './src/components/blocks/ProductGrid2x2';
import { DynamicCollection } from './src/components/blocks/DynamicCollection';
import { FullScreenOverlay } from './src/components/blocks/FullScreenOverlay';
import { CartBadge } from './src/components/common/CartBadge';
import { CartDrawer } from './src/components/common/CartDrawer';
import { DetailOverlay } from './src/components/common/DetailOverlay';
import { CheckoutOverlay } from './src/components/common/CheckoutOverlay';
import { OrdersOverlay } from './src/components/common/OrdersOverlay';
import { CampaignSwitcher } from './src/components/campaigns/CampaignSwitcher';
import { useActiveCampaign, useShowOverlay, useCampaignOverlayConfig, useDismissOverlay } from './src/hooks/useCampaign';
import { useOrderStore, useOrderCount } from './src/store/orderStore';
import { useResponsive, APP_MAX_WIDTH } from './src/hooks/useResponsive';
import type { SDUIBlock, ThemePalette } from './src/types/schema';

import homepageData from './src/data/homepage.json';

ComponentRegistry.register('BANNER_HERO', BannerHero as React.ComponentType<{ data: SDUIBlock }>);
ComponentRegistry.register('PRODUCT_GRID_2X2', ProductGrid2x2 as React.ComponentType<{ data: SDUIBlock }>);
ComponentRegistry.register('DYNAMIC_COLLECTION', DynamicCollection as React.ComponentType<{ data: SDUIBlock }>);

function Header() {
  const theme = useTheme();
  const orderCount = useOrderCount();
  const openOrders = useOrderStore((s) => s.openOrders);

  return (
    <View style={[styles.header, { backgroundColor: theme.primary }]}>
      <View style={styles.headerContent}>
        <View style={styles.headerLeft}>
          <View style={styles.headerTitleRow}>
            <Text style={styles.headerTitle}>Kiddo</Text>
            <View style={styles.deliveryPill}>
              <Text style={styles.deliveryPillText}>⚡ 10 min</Text>
            </View>
          </View>
          <Text style={styles.headerSubtitle}>baby & kids essentials</Text>
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity onPress={openOrders} activeOpacity={0.7}>
            <View style={styles.headerBtn}>
              <Text style={styles.headerBtnIcon}>📋</Text>
              {orderCount > 0 ? (
                <View style={[styles.headerBtnBadge, { backgroundColor: theme.accent }]}>
                  <Text style={styles.headerBtnBadgeText}>{orderCount}</Text>
                </View>
              ) : null}
            </View>
          </TouchableOpacity>
          <CartBadge />
        </View>
      </View>
    </View>
  );
}

function HomepageContent() {
  const campaign = useActiveCampaign();
  const showOverlay = useShowOverlay();
  const overlay = useCampaignOverlayConfig();
  const dismiss = useDismissOverlay();
  const { isWide } = useResponsive();

  const blocks = useMemo<SDUIBlock[]>(() => {
    if (campaign?.blocks && campaign.blocks.length > 0) {
      return campaign.blocks as SDUIBlock[];
    }
    return homepageData.blocks as SDUIBlock[];
  }, [campaign]);

  const activeTheme = useMemo<ThemePalette>(
    () => campaign?.theme ?? (homepageData.theme as ThemePalette),
    [campaign],
  );

  return (
    <ThemeProvider theme={activeTheme}>
      <StatusBar barStyle="light-content" backgroundColor={activeTheme.primary} />
      <View style={[styles.outerContainer, { backgroundColor: activeTheme.background }]}>
        <SafeAreaView style={[
          styles.appContainer,
          { backgroundColor: activeTheme.background },
          isWide && styles.appContainerWide,
        ]}>
          <Header />
          <CampaignSwitcher />
          <SDUIRenderer blocks={blocks} />
          {overlay && showOverlay ? (
            <FullScreenOverlay
              overlay={overlay}
              visible={showOverlay}
              onFinish={dismiss}
            />
          ) : null}
          <CartDrawer />
          <CheckoutOverlay />
          <OrdersOverlay />
          <DetailOverlay />
        </SafeAreaView>
      </View>
    </ThemeProvider>
  );
}

export default function App() {
  return <HomepageContent />;
}

const styles = StyleSheet.create({
  outerContainer: {
    flex: 1,
    alignItems: 'center',
  },
  appContainer: {
    flex: 1,
    width: '100%',
  },
  appContainerWide: {
    maxWidth: APP_MAX_WIDTH,
  },
  header: {
    paddingTop: Platform.OS === 'web' ? 16 : 8,
    paddingBottom: 14,
    paddingHorizontal: 16,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    maxWidth: APP_MAX_WIDTH,
    alignSelf: 'center',
  },
  headerLeft: {
    flex: 1,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -0.5,
  },
  deliveryPill: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  deliveryPillText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#FFFFFF',
    opacity: 0.8,
    fontWeight: '500',
    marginTop: 2,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  headerBtnIcon: {
    fontSize: 18,
  },
  headerBtnBadge: {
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
  headerBtnBadgeText: {
    color: '#1A1A2E',
    fontSize: 10,
    fontWeight: '800',
  },
});
