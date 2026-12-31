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
      if (!el) return;

      const logoRect = el.getBoundingClientRect();
      const logoHeight = Math.max(logoRect.height, 32);

      // Dark sections the fixed logo passes over: quote form and footer.
      // Crossfade by how much of the logo's height overlaps them, so the
      // light-background variant returns over the services/FAQ sections.
      let overlap = 0;
      for (const id of ['orcamento', 'rodape']) {
        const section = document.getElementById(id);
        if (!section) continue;
        const rect = section.getBoundingClientRect();
        const covered =
          Math.min(logoRect.bottom, rect.bottom) -
          Math.max(logoRect.top, rect.top);
        overlap = Math.max(overlap, covered);
      }
      const progress = clamp01(overlap / logoHeight);

      const next = progress.toFixed(3);
      if (el.dataset.logoProgress !== next) {
        el.dataset.logoProgress = next;
        el.style.setProperty('--logo-dark-progress', next);
      }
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
