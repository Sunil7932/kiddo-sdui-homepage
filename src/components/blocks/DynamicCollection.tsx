import React, { useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  type ListRenderItemInfo,
} from 'react-native';
import type {
  DynamicCollectionData,
  BlockComponentProps,
  ProductItem,
} from '../../types/schema';
import { ProductCard } from '../common/ProductCard';
import { useTheme } from '../../context/ThemeContext';
import { useNavigationStore } from '../common/DetailOverlay';

const ITEM_WIDTH = 150;
const SEPARATOR_WIDTH = 10;

function DynamicCollectionInner({
  data,
}: BlockComponentProps<DynamicCollectionData>) {
  const theme = useTheme();
  const items = data.items ?? [];
  if (items.length === 0) return null;

  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<ProductItem>) => (
      <ProductCard product={item} width={ITEM_WIDTH} />
    ),
    [],
  );

  const keyExtractor = useCallback((item: ProductItem) => item.id, []);

  const getItemLayout = useCallback(
    (_data: ArrayLike<ProductItem> | null | undefined, index: number) => ({
      length: ITEM_WIDTH + SEPARATOR_WIDTH,
      offset: (ITEM_WIDTH + SEPARATOR_WIDTH) * index,
      index,
    }),
    [],
  );

  const ItemSeparator = useCallback(
    () => <View style={styles.separator} />,
    [],
  );

  const onSeeAll = useCallback(() => {
    useNavigationStore.getState().navigate({
      url: `/collection/${data.themeTag ?? data.id}`,
      title: data.title,
    });
  }, [data.themeTag, data.id, data.title]);

  return (
    <View style={[styles.container, { backgroundColor: theme.surface }]}>
      <View style={styles.header}>
        <View style={styles.headerTextGroup}>
          <View style={styles.titleRow}>
            <View style={[styles.titleAccent, { backgroundColor: theme.primary }]} />
            <Text style={[styles.title, { color: theme.text }]}>{data.title}</Text>
          </View>
          {data.subtitle ? (
            <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
              {data.subtitle}
            </Text>
          ) : null}
        </View>
        <TouchableOpacity onPress={onSeeAll} activeOpacity={0.7}>
          <Text style={[styles.seeAll, { color: theme.primary }]}>See All →</Text>
        </TouchableOpacity>
      </View>

      <FlatList<ProductItem>
        data={items}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        horizontal
        showsHorizontalScrollIndicator={false}
        nestedScrollEnabled
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={ItemSeparator}
        getItemLayout={getItemLayout}
        initialNumToRender={4}
        maxToRenderPerBatch={4}
        windowSize={5}
        removeClippedSubviews
        decelerationRate="fast"
        snapToInterval={ITEM_WIDTH + SEPARATOR_WIDTH}
        snapToAlignment="start"
      />
    </View>
  );
}

export const DynamicCollection = React.memo(DynamicCollectionInner);

const styles = StyleSheet.create({
  container: {
    marginBottom: 4,
    paddingVertical: 14,
  },
  header: {
    paddingHorizontal: 12,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  headerTextGroup: {
    flex: 1,
    marginRight: 12,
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
  subtitle: {
    fontSize: 12,
    marginTop: 2,
    marginLeft: 11,
    opacity: 0.7,
  },
  seeAll: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 2,
  },
  listContent: {
    paddingHorizontal: 12,
  },
  separator: {
    width: SEPARATOR_WIDTH,
  },
});
