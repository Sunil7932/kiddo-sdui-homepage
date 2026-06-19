import React, { Component } from 'react';
import type { ReactNode, ErrorInfo } from 'react';

interface Props {
  blockId: string;
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class BlockErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    if (__DEV__) {
      console.warn(
        `[BlockErrorBoundary] Block "${this.props.blockId}" crashed:`,
        error,
        info.componentStack,
      );
    }
  }

  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}
