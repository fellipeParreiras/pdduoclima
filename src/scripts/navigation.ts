import { useEffect, useState } from 'react';
import type { SectionId } from '../types/landing';

/**
 * Section snapping is native CSS scroll-snap (see GlobalStyles):
 * `scroll-snap-type: y mandatory` on <html>, snap points at the top
 * of hero/quote/services/FAQ (`scroll-snap-align: start` +
 * `scroll-snap-stop: always`) and at the footer end. The page never
 * rests between sections; FAQ + footer together are taller than the
 * viewport, forming a free-scroll range inside that area, with snap
 * engaging only when entering/leaving it.
 *
 * This replaced a JS scroll hijack (touchmove/wheel preventDefault +
 * rAF-animated window.scrollTo) that fought touch momentum and stale
 * targets when the mobile URL bar changed dvh mid-gesture, causing
 * overshoot, undershoot and occasional skips past the quote section.
 * The browser's own snap runs on the compositor with live geometry,
 * so it lands exactly on the section top.
 */
export function scrollToSection(sectionId: SectionId): void {
  const target = document.getElementById(sectionId);
  if (!target) return;

  const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  target.scrollIntoView({
    behavior: prefersReducedMotion ? 'auto' : 'smooth',
    block: 'start',
  });
}

/**
 * Kept for API compatibility with App: snapping is declarative CSS
 * now, so there are no listeners to install.
 */
export function useSingleScrollNavigation(_sectionIds: SectionId[]): void {
  // Intentionally empty — see GlobalStyles scroll-snap rules.
}

export function useActiveSection(sectionIds: SectionId[]): SectionId {
  const [activeSection, setActiveSection] = useState<SectionId>(
    sectionIds[0] ?? 'hero'
  );

  useEffect(() => {
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible.length > 0) {
          setActiveSection(visible[0].target.id as SectionId);
        }
      },
      {
        rootMargin: '-25% 0px -35% 0px',
        threshold: [0.15, 0.4, 0.7],
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [sectionIds]);

  return activeSection;
}
