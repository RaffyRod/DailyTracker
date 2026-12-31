import { useSession } from '@/store/session';
import { paletteFor, ThemePalette } from '@/theme/palettes';

/** Returns the glass palette for the active user theme. */
export function useColors(): ThemePalette {
  const theme = useSession((state) => state.user?.theme);
  return paletteFor(theme);
}
