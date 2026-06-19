import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { Image } from 'expo-image';
import { useTheme } from '../../context/ThemeContext';
import { shadow } from '../../utils/shadow';
import { create } from 'zustand';

interface NavigationTarget {
  url: string;
  title?: string;
  image?: string;
}

interface NavigationState {
  target: NavigationTarget | null;
  navigate: (target: NavigationTarget) => void;
  goBack: () => void;
}

export const useNavigationStore = create<NavigationState>((set) => ({
  target: null,
  navigate: (target) => set({ target }),
  goBack: () => set({ target: null }),
}));

function formatPath(url: string): string {
  return url
    .replace(/^\//, '')
    .replace(/[-/]/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function DetailOverlayInner() {
  const theme = useTheme();
  const target = useNavigationStore((s) => s.target);
  const goBack = useNavigationStore((s) => s.goBack);
  const { width: windowWidth } = useWindowDimensions();

  if (!target) return null;

  const displayTitle = target.title ?? formatPath(target.url);
  const modalWidth = Platform.OS === 'web' ? Math.min(480, windowWidth) : windowWidth;

  return (
    <View style={styles.overlay}>
      <TouchableOpacity style={styles.backdrop} onPress={goBack} activeOpacity={1} />
      <View style={[styles.modal, { backgroundColor: theme.background, width: modalWidth }]}>
        <View style={[styles.header, { borderBottomColor: theme.border }]}>
          <TouchableOpacity onPress={goBack} style={styles.backButton}>
            <Text style={[styles.backArrow, { color: theme.primary }]}>←</Text>
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: theme.text }]} numberOfLines={1}>
            {displayTitle}
          </Text>
          <TouchableOpacity onPress={goBack} style={styles.closeBtn}>
            <Text style={[styles.closeBtnText, { color: theme.textSecondary }]}>✕</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} contentContainerStyle={styles.contentInner}>
          {target.image ? (
            <Image
              source={{ uri: target.image }}
              style={styles.heroImage}
              contentFit="cover"
              transition={300}
            />
          ) : (
            <View style={[styles.heroPlaceholder, { backgroundColor: theme.primary + '15' }]}>
              <Text style={styles.heroEmoji}>📦</Text>
              <Text style={[styles.heroPlaceholderText, { color: theme.primary }]}>
                {displayTitle}
              </Text>
            </View>
          )}

          <View style={styles.detailSection}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              {displayTitle}
            </Text>
            <Text style={[styles.pathLabel, { color: theme.textSecondary }]}>
              {target.url}
            </Text>

            <View style={[styles.infoCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              <Text style={[styles.infoText, { color: theme.textSecondary }]}>
                This page is part of the Kiddo app experience. In the full production app, this would navigate to the dedicated section.
              </Text>
            </View>

            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: theme.primary }]}
              activeOpacity={0.8}
              onPress={goBack}
            >
              <Text style={styles.actionButtonText}>Continue Shopping</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    </View>
  );
}

export const DetailOverlay = React.memo(DetailOverlayInner);

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 900,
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
    top: Platform.OS === 'web' ? 40 : 0,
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
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  backButton: {
    padding: 4,
    marginRight: 8,
  },
  backArrow: {
    fontSize: 22,
    fontWeight: '700',
  },
  headerTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
  },
  closeBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtnText: {
    fontSize: 14,
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
  contentInner: {
    paddingBottom: 40,
  },
  heroImage: {
    width: '100%',
    aspectRatio: 1.8,
  },
  heroPlaceholder: {
    width: '100%',
    aspectRatio: 1.8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroEmoji: {
    fontSize: 48,
    marginBottom: 12,
  },
  heroPlaceholderText: {
    fontSize: 20,
    fontWeight: '700',
  },
  detailSection: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 4,
  },
  pathLabel: {
    fontSize: 13,
    marginBottom: 20,
    fontFamily: Platform.OS === 'web' ? 'monospace' : undefined,
  },
  infoCard: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 24,
  },
  infoText: {
    fontSize: 14,
    lineHeight: 20,
  },
  actionButton: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
