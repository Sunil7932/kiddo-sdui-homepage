import type { ComponentType } from 'react';
import type { SDUIBlock, BlockComponentProps } from '../types/schema';

type BlockComponent = ComponentType<BlockComponentProps<SDUIBlock>>;

const registry = new Map<string, BlockComponent>();

export const ComponentRegistry = {
  register(type: string, component: BlockComponent): void {
    registry.set(type, component);
  },

  resolve(type: string): BlockComponent | null {
    return registry.get(type) ?? null;
  },

  has(type: string): boolean {
    return registry.has(type);
  },
} as const;
