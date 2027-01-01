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

    const settle = () => {
      if (settling) return;
      const tops = ['hero', 'orcamento', 'servicos']
        .map((id) => document.getElementById(id))
        .filter((el): el is HTMLElement => el !== null)
        .map((el) => el.offsetTop);
      if (tops.length < 3) return;
      const areaTop = tops[2];
      const y = window.scrollY;
      // At/below Área top: free native scroll (FAQ/contact/footer).
      if (y >= areaTop - 2) return;
      const nearest = tops.reduce((best, top) =>
        Math.abs(top - y) < Math.abs(best - y) ? top : best
      );
      if (Math.abs(nearest - y) <= 8) return;
      settling = true;
      window.scrollTo({ top: nearest, behavior: 'smooth' });
      window.setTimeout(() => {
        settling = false;
      }, 700);
    };

    const onScroll = () => {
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
