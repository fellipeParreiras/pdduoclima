import { useEffect, useState } from 'react';
import type { SectionId } from '../types/landing';

/**
 * Snap boundary is "Área de atendimento" (#servicos):
 * - hero / quote / Área: CSS scroll-snap proximity points at each top
 *   (GlobalStyles) plus the settle assist below, so the page never
 *   rests between those sections and a fling cannot skip the quote.
 * - Below Área (FAQ/contact/footer): no snap points, no hijack —
 *   fully native free scroll in both directions.
 * - Scrolling back up from FAQ into Área: once scrollY crosses above
 *   the Área top, the settle assist re-engages and lands the page on
 *   Área / quote / hero tops.
 */
let programmaticScrollUntil = 0;

export function scrollToSection(sectionId: SectionId): void {
  const target = document.getElementById(sectionId);
  if (!target) return;
  programmaticScrollUntil = Date.now() + 1200;

  const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  target.scrollIntoView({
    behavior: prefersReducedMotion ? 'auto' : 'smooth',
    block: 'start',
  });
}

/**
 * Settle assist: CSS proximity snap alone can rest between sections.
 * After scrolling stops (scrollend, debounced fallback), if the page
 * rests above the Área top but not on a hero/quote/Área top, glide to
 * the nearest of those tops. Below Área top nothing is touched, so
 * FAQ/contact/footer scroll stays 100% native.
 */
export function useSingleScrollNavigation(_sectionIds: SectionId[]): void {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return undefined;
    }
    let timer: number | undefined;
    let settling = false;
    let gestureStartY: number | null = null;
    let restingY = window.scrollY;

    const settle = () => {
      const startY = gestureStartY;
      gestureStartY = null;
      if (settling || Date.now() < programmaticScrollUntil) return;
      const tops = ['hero', 'orcamento', 'servicos']
        .map((id) => document.getElementById(id))
        .filter((el): el is HTMLElement => el !== null)
        .map((el) => el.offsetTop);
      if (tops.length < 3) return;
      const areaTop = tops[2];
      const y = window.scrollY;
      // At/below Área top: free native scroll (FAQ/contact/footer).
      if (y >= areaTop - 2) {
        restingY = y;
        return;
      }

      let target: number;
      const isDesktop = window.matchMedia('(min-width: 641px)').matches;
      if (isDesktop && startY !== null) {
        // Direction-aware landing: nearest-top logic fought the wheel
        // (a ~100px notch never reaches the halfway point of a
        // 100dvh section, so every notch got pulled back). On
        // desktop, moving >90px from the section you started on
        // advances to the adjacent section — 1-2 wheel notches per
        // section change, never resting in between.
        const startIndex = tops.reduce(
          (best, top, idx) =>
            Math.abs(top - startY) < Math.abs(tops[best] - startY)
              ? idx
              : best,
          0
        );
        const delta = y - startY;
        if (Math.abs(delta) > 90) {
          const nextIndex = Math.min(
            tops.length - 1,
            Math.max(0, startIndex + (delta > 0 ? 1 : -1))
          );
          target = tops[nextIndex];
        } else {
          target = tops[startIndex];
        }
      } else {
        target = tops.reduce((best, top) =>
          Math.abs(top - y) < Math.abs(best - y) ? top : best
        );
      }
      if (Math.abs(target - y) <= 8) {
        restingY = y;
        return;
      }
      settling = true;
      window.scrollTo({ top: target, behavior: 'smooth' });
      window.setTimeout(() => {
        settling = false;
        restingY = window.scrollY;
      }, 700);
    };

    const onScroll = () => {
      if (Date.now() < programmaticScrollUntil) {
        restingY = window.scrollY;
        gestureStartY = null;
        return;
      }
      if (gestureStartY === null) gestureStartY = restingY;
      window.clearTimeout(timer);
      timer = window.setTimeout(settle, 140);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('scrollend', settle);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('scrollend', settle);
    };
  }, []);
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
