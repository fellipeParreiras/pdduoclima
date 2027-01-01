import { useEffect, useState } from 'react';
import type { SectionId } from '../types/landing';

type ScrollDirection = 'up' | 'down';

interface ActiveScrollState {
  isAnimating: boolean;
  direction: ScrollDirection | null;
  targetId: SectionId | null;
  rafId: number | null;
  lockUntil: number;
}

const scrollState: ActiveScrollState = {
  isAnimating: false,
  direction: null,
  targetId: null,
  rafId: null,
  lockUntil: 0,
};

function cancelOngoingScroll(): void {
  if (scrollState.rafId !== null) {
    window.cancelAnimationFrame(scrollState.rafId);
    scrollState.rafId = null;
  }
  scrollState.isAnimating = false;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

export function scrollToSection(sectionId: SectionId): void {
  const target = document.getElementById(sectionId);
  if (!target) return;

  const targetY = Math.max(
    0,
    target.getBoundingClientRect().top + window.scrollY
  );
  const startY = window.scrollY;
  const distance = targetY - startY;

  if (Math.abs(distance) < 2) {
    cancelOngoingScroll();
    scrollState.direction = null;
    scrollState.targetId = sectionId;
    scrollState.lockUntil = performance.now() + 250;
    return;
  }

  const direction: ScrollDirection = distance > 0 ? 'down' : 'up';
  const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  cancelOngoingScroll();
  scrollState.direction = direction;
  scrollState.targetId = sectionId;

  if (prefersReducedMotion) {
    window.scrollTo(0, targetY);
    scrollState.lockUntil = performance.now() + 300;
    return;
  }

  scrollState.isAnimating = true;
  // Cover animation + touchpad inertia tail so one scroll triggers one jump
  scrollState.lockUntil = performance.now() + 920;

  const duration = 680;
  const startTime = performance.now();

  const step = (now: number) => {
    const elapsed = now - startTime;
    const progress = Math.min(1, elapsed / duration);
    const nextY = startY + distance * easeOutCubic(progress);

    window.scrollTo(0, nextY);

    if (progress < 1) {
      scrollState.rafId = window.requestAnimationFrame(step);
    } else {
      scrollState.rafId = null;
      scrollState.isAnimating = false;
      scrollState.lockUntil = performance.now() + 280;
    }
  };

  scrollState.rafId = window.requestAnimationFrame(step);
}

function isScrollableChildTarget(
  target: EventTarget | null,
  direction: ScrollDirection
): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.closest('.gm-style, textarea, select, [data-allow-native-scroll]')) {
    return true;
  }

  let el: HTMLElement | null = target;
  while (el && el !== document.body && el !== document.documentElement) {
    const style = window.getComputedStyle(el);
    const overflowY = style.overflowY;
    if (
      (overflowY === 'auto' || overflowY === 'scroll') &&
      el.scrollHeight > el.clientHeight + 2
    ) {
      if (direction === 'down' && el.scrollTop + el.clientHeight < el.scrollHeight - 2) {
        return true;
      }
      if (direction === 'up' && el.scrollTop > 2) {
        return true;
      }
    }
    el = el.parentElement;
  }

  return false;
}

function getCurrentSectionIndex(sectionIds: SectionId[]): number {
  const scrollMid = window.scrollY + window.innerHeight * 0.35;
  let currentIndex = 0;

  for (let i = 0; i < sectionIds.length; i++) {
    const el = document.getElementById(sectionIds[i]);
    if (!el) continue;
    if (scrollMid >= el.offsetTop) {
      currentIndex = i;
    }
  }

  return currentIndex;
}

function shouldSnapInDirection(
  sectionId: SectionId,
  direction: ScrollDirection
): boolean {
  const el = document.getElementById(sectionId);
  if (!el) return false;

  const top = el.offsetTop;
  const bottom = top + el.offsetHeight;
  const tolerance = 28;

  if (direction === 'down') {
    // Allow normal scrolling inside tall sections before snapping out the bottom
    return window.scrollY + window.innerHeight >= bottom - tolerance;
  }

  // Only snap up to previous section when near the top edge of the current section
  return window.scrollY <= top + tolerance;
}

export function useSingleScrollNavigation(sectionIds: SectionId[]): void {
  useEffect(() => {
    if (sectionIds.length < 2) return undefined;

    // Snap/hijack only between hero and quote (first two sections).
    // From the quote section downward — services, FAQ, footer — scroll
    // is fully native: no preventDefault, no animated jump, and the
    // quote section never traps the user scrolling past it downward.
    // Scrolling up from below is native too, until the quote section
    // is current again, where up-snap back to hero re-engages.
    const SNAP_LAST_INDEX = 1;

    const triggerDirectionalStep = (
      direction: ScrollDirection,
      preventDefault?: () => void
    ) => {
      const now = performance.now();

      // While a scroll animation or its inertial tail is active:
      // ignore same-direction events, but allow immediate reversal on opposite direction
      if (scrollState.isAnimating || now < scrollState.lockUntil) {
        if (scrollState.direction === direction) {
          preventDefault?.();
          return;
        }

        if (scrollState.direction && scrollState.direction !== direction) {
          preventDefault?.();
          const currentTargetIdx = scrollState.targetId
            ? sectionIds.indexOf(scrollState.targetId)
            : getCurrentSectionIndex(sectionIds);
          const oppositeIdx =
            direction === 'down'
              ? Math.min(SNAP_LAST_INDEX, currentTargetIdx + 1)
              : Math.max(0, currentTargetIdx - 1);

          if (oppositeIdx !== currentTargetIdx) {
            scrollToSection(sectionIds[oppositeIdx]);
          } else if (direction === 'up') {
            scrollToSection(sectionIds[0]);
          }
          return;
        }
      }

      const currentIdx = getCurrentSectionIndex(sectionIds);
      const currentId = sectionIds[currentIdx];

      // Below the quote section, or leaving it downward: native scroll.
      if (currentIdx > SNAP_LAST_INDEX) return;
      if (direction === 'down' && currentIdx >= SNAP_LAST_INDEX) return;

      if (!shouldSnapInDirection(currentId, direction)) {
        return;
      }

      const nextIdx =
        direction === 'down'
          ? Math.min(SNAP_LAST_INDEX, currentIdx + 1)
          : Math.max(0, currentIdx - 1);

      if (nextIdx === currentIdx) return;

      preventDefault?.();
      scrollToSection(sectionIds[nextIdx]);
    };

    const handleWheel = (event: WheelEvent) => {
      if (event.ctrlKey || Math.abs(event.deltaY) < 4) return;

      const direction: ScrollDirection = event.deltaY > 0 ? 'down' : 'up';
      if (isScrollableChildTarget(event.target, direction)) return;

      triggerDirectionalStep(direction, () => event.preventDefault());
    };

    let touchStartY: number | null = null;
    let touchTarget: EventTarget | null = null;

    const handleTouchStart = (event: TouchEvent) => {
      if (event.touches.length !== 1) {
        touchStartY = null;
        return;
      }
      touchStartY = event.touches[0].clientY;
      touchTarget = event.target;
    };

    const handleTouchMove = (event: TouchEvent) => {
      if (touchStartY === null || event.touches.length !== 1) return;

      const deltaY = touchStartY - event.touches[0].clientY;
      if (Math.abs(deltaY) < 28) return;

      const direction: ScrollDirection = deltaY > 0 ? 'down' : 'up';
      if (isScrollableChildTarget(touchTarget, direction)) return;

      touchStartY = null;
      triggerDirectionalStep(direction, () => event.preventDefault());
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (event.key === 'PageDown' || event.key === 'ArrowDown') {
        triggerDirectionalStep('down', () => event.preventDefault());
      } else if (event.key === 'PageUp' || event.key === 'ArrowUp') {
        triggerDirectionalStep('up', () => event.preventDefault());
      }
    };

    window.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: false });
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('keydown', handleKeyDown);
      cancelOngoingScroll();
    };
  }, [sectionIds]);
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
