import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import LottieView from 'lottie-react-native';
import type { CampaignOverlay } from '../../types/schema';

const SCREEN_WIDTH = Dimensions.get('window').width;
const SCREEN_HEIGHT = Dimensions.get('window').height;

/* eslint-disable @typescript-eslint/no-require-imports */
const LOTTIE_ASSETS: Record<string, object> = {
  'back-to-school': require('../../../assets/lottie/back-to-school.json') as object,
  'summer-playhouse': require('../../../assets/lottie/summer-playhouse.json') as object,
  'mystery-carnival': require('../../../assets/lottie/mystery-carnival.json') as object,
};

interface FullScreenOverlayProps {
  overlay: CampaignOverlay;
  visible: boolean;
  onFinish?: () => void;
}

function FullScreenOverlayInner({
  overlay,
  visible,
  onFinish,
}: FullScreenOverlayProps) {
  const lottieRef = useRef<LottieView>(null);

  useEffect(() => {
    if (visible && lottieRef.current) {
      lottieRef.current.play();
    }
  }, [visible]);

  if (!visible) return null;

  const source = LOTTIE_ASSETS[overlay.animation_url];
  if (!source) return null;

  return (
    <View style={styles.container} pointerEvents="none">
      <LottieView
        ref={lottieRef}
        source={source as React.ComponentProps<typeof LottieView>['source']}
        style={styles.animation}
        autoPlay
        loop={overlay.loop ?? false}
        onAnimationFinish={() => {
          if (!overlay.loop && onFinish) {
            onFinish();
          }
        }}
        resizeMode="cover"
      />
    </View>
  );
}

export const FullScreenOverlay = React.memo(FullScreenOverlayInner);

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 999,
  },
  animation: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
  },
});
