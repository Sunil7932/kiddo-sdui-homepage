import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import type { CampaignOverlay } from '../../types/schema';

import backToSchoolData from '../../../assets/lottie/back-to-school.json';
import summerPlayhouseData from '../../../assets/lottie/summer-playhouse.json';
import mysteryCarnivalData from '../../../assets/lottie/mystery-carnival.json';

const LOTTIE_DATA: Record<string, object> = {
  'back-to-school': backToSchoolData as object,
  'summer-playhouse': summerPlayhouseData as object,
  'mystery-carnival': mysteryCarnivalData as object,
};

interface FullScreenOverlayProps {
  overlay: CampaignOverlay;
  visible: boolean;
  onFinish?: () => void;
}

let LottiePlayer: React.ComponentType<{
  animationData: object;
  loop: boolean;
  autoplay: boolean;
  style: React.CSSProperties;
  onComplete?: () => void;
}> | null = null;

try {
  LottiePlayer = require('lottie-react').default;
} catch {
  LottiePlayer = null;
}

function FullScreenOverlayInner({
  overlay,
  visible,
  onFinish,
}: FullScreenOverlayProps) {
  if (!visible) return null;

  const animationData = LOTTIE_DATA[overlay.animation_url];
  if (!animationData) return null;

  if (!LottiePlayer) return null;

  return (
    <View style={styles.container}>
      <LottiePlayer
        animationData={animationData}
        loop={overlay.loop ?? false}
        autoplay
        style={{ width: '100%', height: '100%' }}
        onComplete={() => {
          if (!overlay.loop && onFinish) {
            onFinish();
          }
        }}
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
    // Modern, non-deprecated way to pass through touches on web so the
    // underlying app stays fully interactive beneath the overlay.
    pointerEvents: 'none',
  },
});
