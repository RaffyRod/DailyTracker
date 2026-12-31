import { useWindowDimensions } from 'react-native';

export type LayoutSize = 'phone' | 'tablet';

/** Returns layout helpers for phone and tablet widths. */
export function useResponsive() {
  const { width, height } = useWindowDimensions();
  const size: LayoutSize = width >= 768 ? 'tablet' : 'phone';
  return {
    width,
    height,
    size,
    isTablet: size === 'tablet',
    contentWidth: size === 'tablet' ? Math.min(width - 48, 920) : width,
    columns: size === 'tablet' ? 2 : 1,
    pagePadding: size === 'tablet' ? 28 : 16
  };
}
