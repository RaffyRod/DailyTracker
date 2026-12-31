import { useEffect, useRef, useState } from 'react';

const testing = process.env.EXPO_PUBLIC_TEST === '1';

/** Eases a numeric UI value so rings can animate without Animated SVG nodes. */
export function useAnimatedNumber(value: number, duration = 600) {
  const [current, setCurrent] = useState(value);
  const currentRef = useRef(value);

  useEffect(() => {
    if (testing) return;
    const start = currentRef.current;
    const delta = value - start;
    if (delta === 0) return;
    const started = Date.now();
    let frame = 0;
    const tick = () => {
      const progress = Math.min(1, (Date.now() - started) / duration);
      const next = start + delta * progress;
      currentRef.current = next;
      setCurrent(next);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [duration, value]);

  return testing ? value : current;
}
