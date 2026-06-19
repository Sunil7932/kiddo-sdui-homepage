import React, { useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import type { ProductGrid2x2Data, BlockComponentProps } from '../../types/schema';
import { ProductCard } from '../common/ProductCard';
import { useTheme } from '../../context/ThemeContext';
import { useNavigationStore } from '../common/DetailOverlay';
import { useResponsive, gridColumnsFor } from '../../hooks/useResponsive';

const GRID_PADDING = 12;
const GRID_GAP = 8;

function ProductGrid2x2Inner({ data }: BlockComponentProps<ProductGrid2x2Data>) {
  const theme = useTheme();
  const { contentWidth } = useResponsive();

  const onSeeAll = useCallback(() => {
    useNavigationStore.getState().navigate({
      url: `/grid/${data.id}`,
      title: data.title ?? 'Products',
    });
  }, [data.id, data.title]);

  const products = data.products?.slice(0, 4) ?? [];
  if (products.length === 0) return null;

  const columns = gridColumnsFor(contentWidth);
  const cardWidth =
    (contentWidth - GRID_PADDING * 2 - GRID_GAP * (columns - 1)) / columns;

  return (
    <View style={styles.container}>
      {data.title ? (
        <View style={styles.header}>
          <View style={styles.titleRow}>
            <View style={[styles.titleAccent, { backgroundColor: theme.primary }]} />
            <Text style={[styles.title, { color: theme.text }]}>{data.title}</Text>
          </View>
          <TouchableOpacity onPress={onSeeAll} activeOpacity={0.7}>
            <Text style={[styles.seeAll, { color: theme.primary }]}>See All →</Text>
          </TouchableOpacity>
        </View>
      ) : null}
      <View style={styles.grid}>
        {products.map((product) => (
          <ProductCard key={product.id} product={product} width={cardWidth} />
        ))}
      </View>
    </View>
  );
}

export const ProductGrid2x2 = React.memo(ProductGrid2x2Inner);

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: GRID_PADDING,
    marginBottom: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  titleAccent: {
    width: 3,
    height: 18,
    borderRadius: 2,
    marginRight: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
  },
  seeAll: {
    fontSize: 13,
    fontWeight: '600',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: GRID_GAP,
  },
});
