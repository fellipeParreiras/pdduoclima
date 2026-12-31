import { useEffect, useRef, useState, type MouseEvent } from 'react';
import {
  LOGO_DARK_BG_URL,
  LOGO_LIGHT_BG_URL,
  scrollToSection,
} from '../scripts';
import {
  FloatingLogoLink,
  LogoCrossfadeStack,
  LogoFallbackLayer,
  LogoImageLayer,
} from './BrandLogo.styles';

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

export function BrandLogo() {
  const linkRef = useRef<HTMLAnchorElement | null>(null);
  const [lightMissing, setLightMissing] = useState(false);
  const [darkMissing, setDarkMissing] = useState(false);

  useEffect(() => {
    let rafId = 0;

    const updateProgress = () => {
      rafId = 0;
      const el = linkRef.current;
      const quoteEl = document.getElementById('orcamento');
      if (!el) return;

      if (!quoteEl) {
        el.style.setProperty('--logo-dark-progress', '0');
        return;
      }

      const logoRect = el.getBoundingClientRect();
      const logoHeight = Math.max(logoRect.height, 32);
      const quoteTop = quoteEl.getBoundingClientRect().top;

      // Crossfade smoothly as the top edge of the quotation section sweeps
      // across the logo's vertical bounds (with a small soft lead/trail margin).
      const transitionStart = logoRect.bottom + logoHeight * 0.4;
      const transitionEnd = logoRect.top - logoHeight * 0.4;
      const progress = clamp01(
        (transitionStart - quoteTop) / (transitionStart - transitionEnd)
      );

      el.style.setProperty('--logo-dark-progress', progress.toFixed(4));
    };

    const scheduleUpdate = () => {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(updateProgress);
    };

    updateProgress();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });

    return () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, []);

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    scrollToSection('hero');
  };

  return (
    <FloatingLogoLink
      ref={linkRef}
      href="#hero"
      aria-label="PD DuoClima — Voltar ao topo"
      onClick={handleClick}
    >
      <LogoCrossfadeStack>
        {lightMissing ? (
          <LogoFallbackLayer $variant="light">
            PD <strong>DuoClima</strong>
          </LogoFallbackLayer>
        ) : (
          <LogoImageLayer
            $variant="light"
            src={LOGO_LIGHT_BG_URL}
            alt="Logo PD DuoClima"
            referrerPolicy="no-referrer"
            onError={() => setLightMissing(true)}
          />
        )}

        {darkMissing ? (
          <LogoFallbackLayer $variant="dark" aria-hidden="true">
            PD <strong>DuoClima</strong>
          </LogoFallbackLayer>
        ) : (
          <LogoImageLayer
            $variant="dark"
            src={LOGO_DARK_BG_URL}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            onError={() => setDarkMissing(true)}
          />
        )}
      </LogoCrossfadeStack>
    </FloatingLogoLink>
  );
}
