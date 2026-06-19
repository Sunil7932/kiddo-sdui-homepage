import React, { useCallback, useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import { FlashList, type ListRenderItemInfo } from '@shopify/flash-list';
import type { SDUIBlock } from '../types/schema';
import { ComponentRegistry } from '../registry/ComponentRegistry';
import { BlockErrorBoundary } from '../components/common/BlockErrorBoundary';

interface SDUIRendererProps {
  blocks: SDUIBlock[];
}

const RenderItem = React.memo(
  function RenderItem({ item }: { item: SDUIBlock }) {
    const Component = ComponentRegistry.resolve(item.type);
    if (!Component) return null;
    return (
      <BlockErrorBoundary blockId={item.id}>
        <Component data={item} />
      </BlockErrorBoundary>
    );
  },
  (prev, next) => prev.item.id === next.item.id && prev.item.type === next.item.type,
);

function SDUIRendererInner({ blocks }: SDUIRendererProps) {
  const validBlocks = useMemo(
    () => blocks.filter((b) => b.id && b.type),
    [blocks],
  );

  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<SDUIBlock>) => <RenderItem item={item} />,
    [],
  );

  const keyExtractor = useCallback((item: SDUIBlock) => item.id, []);

  return (
    <View style={styles.container}>
      <FlashList<SDUIBlock>
        data={validBlocks}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        drawDistance={250}
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
}

export const SDUIRenderer = React.memo(SDUIRendererInner);

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    paddingTop: 8,
    paddingBottom: 40,
  },
});
