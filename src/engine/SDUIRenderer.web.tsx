import React, { useMemo } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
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

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
      {validBlocks.map((block) => (
        <RenderItem key={block.id} item={block} />
      ))}
    </ScrollView>
  );
}

export const SDUIRenderer = React.memo(SDUIRendererInner);

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  content: {
    paddingTop: 8,
    paddingBottom: 40,
  },
});
