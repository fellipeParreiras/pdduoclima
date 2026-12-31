import { useEffect, useState, type RefObject } from 'react';

/** Reactive `matchMedia` hook (SSR-safe: starts false, syncs on mount). */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState<boolean>(
    () =>
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia(query).matches
  );

  useEffect(() => {
    const media = window.matchMedia(query);
    const onChange = () => setMatches(media.matches);
    onChange();
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, [query]);

  return matches;
}

export function usePrefersReducedMotion(): boolean {
  return useMediaQuery('(prefers-reduced-motion: reduce)');
}

/**
 * True while the element intersects the viewport AND the tab is visible.
 * Used to pause render loops (WebGL/canvas/intervals) that would otherwise
 * keep burning CPU/GPU while scrolled away or in a background tab.
 */
export function useElementVisible(
  ref: RefObject<HTMLElement | null>,
  rootMargin = '0px'
): boolean {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(!document.hidden);
      const onVisibility = () => setVisible(!document.hidden);
      document.addEventListener('visibilitychange', onVisibility);
      return () =>
        document.removeEventListener('visibilitychange', onVisibility);
    }

    let intersecting = true;
    const update = () => setVisible(intersecting && !document.hidden);

    const observer = new IntersectionObserver(
      (entries) => {
        intersecting = entries.some((entry) => entry.isIntersecting);
        update();
      },
      { rootMargin, threshold: 0 }
    );
    observer.observe(el);
    document.addEventListener('visibilitychange', update);
    update();

    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', update);
    };
  }, [ref, rootMargin]);

  return visible;
}
