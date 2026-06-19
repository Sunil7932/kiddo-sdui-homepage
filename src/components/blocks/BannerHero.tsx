import React, { useCallback, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import type { BannerHeroData, BlockComponentProps } from '../../types/schema';
import { handleAction } from '../../engine/ActionDispatcher';
import { useTheme } from '../../context/ThemeContext';
import { useNavigationStore } from '../common/DetailOverlay';
import { useResponsive, BREAKPOINTS } from '../../hooks/useResponsive';
import { shadow } from '../../utils/shadow';

function BannerHeroInner({ data }: BlockComponentProps<BannerHeroData>) {
  const theme = useTheme();
  const { contentWidth } = useResponsive();
  const baseAspectRatio = data.aspectRatio ?? 1.8;

  // Keep the hero short and wide on larger canvases so it never dominates the
  // viewport — phones honor the server-supplied ratio, desktop widens it out.
  const aspectRatio =
    contentWidth >= BREAKPOINTS.desktop
      ? Math.max(baseAspectRatio, 3)
      : contentWidth >= BREAKPOINTS.tablet
        ? Math.max(baseAspectRatio, 2.4)
        : baseAspectRatio;

  const onPress = useCallback(() => {
    if (data.action) {
      if (data.action.type === 'DEEP_LINK') {
        useNavigationStore.getState().navigate({
          url: (data.action.payload as { url: string }).url,
          title: data.title,
          image: data.image,
        });
      } else {
        handleAction(data.action);
      }
    }
  }, [data.action, data.title, data.image]);

  // If the hero asset is missing or fails, fall back to a themed colour block
  // so the banner still reads cleanly with its title/CTA instead of going blank.
  const [imageFailed, setImageFailed] = useState(false);
  const showFallback = !data.image || imageFailed;

  const content = (
    <View style={styles.container}>
      {showFallback ? (
        <View style={[styles.image, { aspectRatio, backgroundColor: theme.primary }]} />
      ) : (
        <Image
          source={{ uri: data.image }}
          style={[styles.image, { aspectRatio }]}
          contentFit="cover"
          recyclingKey={data.id}
          transition={300}
          onError={() => setImageFailed(true)}
        />
      )}
      <View style={styles.overlay} />
      {(data.title || data.subtitle) ? (
        <View style={styles.textContent}>
          {data.title ? (
            <Text style={styles.title}>{data.title}</Text>
          ) : null}
          {data.subtitle ? (
            <Text style={styles.subtitle}>{data.subtitle}</Text>
          ) : null}
          <View style={[styles.ctaPill, { backgroundColor: '#FFFFFF' }]}>
            <Text style={[styles.ctaText, { color: theme.primary }]}>Shop Now →</Text>
          </View>
        </View>
      ) : null}
    </View>
  );

  if (data.action) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.9}>
        {content}
      </TouchableOpacity>
    );
  }

  return content;
}

export const BannerHero = React.memo(BannerHeroInner);

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 12,
    marginBottom: 12,
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
    ...shadow(0, 2, 8, 0.1, 4),
  },
  image: {
    width: '100%',
  },
  overlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '65%',
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  textContent: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 2,
    letterSpacing: -0.3,
  },
  subtitle: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '500',
    opacity: 0.9,
    marginBottom: 10,
  },
  ctaPill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 18,
  },
  ctaText: {
    fontSize: 12,
    fontWeight: '700',
  },
});
