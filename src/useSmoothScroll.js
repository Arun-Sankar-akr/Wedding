import { useEffect } from 'react';
import Lenis from 'lenis';

// Eased scrolling for mouse wheel and trackpad. Phones keep their native momentum.
export default function useSmoothScroll(enabled) {
  useEffect(() => {
    if (!enabled) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const lenis = new Lenis({
      lerp: 0.09, // lower = longer glide, higher = snappier
      autoRaf: true,
      allowNestedScroll: true, // message boxes and menus still scroll
    });

    return () => lenis.destroy();
  }, [enabled]);
}
