import { Platform } from 'react-native';
import type { ViewStyle } from 'react-native';

/**
 * Cross-platform elevation helper.
 *
 * `react-native-web` (>= 0.20) deprecates the legacy `shadow*` style props in
 * favour of the CSS `boxShadow` string, while native iOS/Android still rely on
 * `shadow*` + `elevation`. Centralising the branch here keeps a single visual
 * definition that renders correctly — and warning-free — on every platform.
 *
 * All shadows in the app use a black base colour, so only the geometry and
 * opacity need to vary per call site.
 */
export function shadow(
  offsetX: number,
  offsetY: number,
  blur: number,
  opacity: number,
  elevation: number = Math.max(1, Math.round(blur / 2)),
): ViewStyle {
  if (Platform.OS === 'web') {
    return {
      boxShadow: `${offsetX}px ${offsetY}px ${blur}px rgba(0, 0, 0, ${opacity})`,
    } as ViewStyle;
  }
  return {
    shadowColor: '#000',
    shadowOffset: { width: offsetX, height: offsetY },
    shadowOpacity: opacity,
    shadowRadius: blur,
    elevation,
  };
}
