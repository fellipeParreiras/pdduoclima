import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { ThemeProvider } from 'styled-components';
import { BrandLogo } from './components/BrandLogo';
import { HeroSection } from './components/HeroSection';
import { LocalContent, SiteFooter } from './components/LocalContent';
import { WhatsAppButton } from './components/WhatsAppButton';
import { useSingleScrollNavigation } from './scripts';
import { GlobalStyles } from './styles/GlobalStyles';
import { climateTheme } from './themes/climateTheme';
import type { SectionId } from './types/landing';

// The quote form pulls in the Google Maps library and the particle
// background; load it as a separate chunk after the hero.
const QuoteSection = lazy(() =>
  import('./components/QuoteSection').then((module) => ({
    default: module.QuoteSection,
  }))
);

const SECTION_IDS: SectionId[] = ['hero', 'orcamento', 'servicos', 'faq'];

function QuoteFallback({
  sectionRef,
}: {
  sectionRef?: React.RefObject<HTMLElement | null>;
}) {
  return (
    <section
      ref={sectionRef}
      id="orcamento"
      aria-label="Solicitação de orçamento PD DuoClima"
      style={{
        minHeight: '100dvh',
        backgroundColor: '#0d1015',
        color: '#f4f8fc',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
        textAlign: 'center',
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        fontSize: '1.25rem',
        fontWeight: 600,
      }}
    >
      Solicite seu orçamento sob medida
    </section>
  );
}

export default function App() {
  useSingleScrollNavigation(SECTION_IDS);

  // Only download/render the quote form chunk when it approaches the
  // viewport; the fallback keeps the section height and anchor stable.
  const [quoteNear, setQuoteNear] = useState(false);
  const quoteFallbackRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (quoteNear) return undefined;
    const el = quoteFallbackRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setQuoteNear(true);
      return undefined;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setQuoteNear(true);
          observer.disconnect();
        }
      },
      { rootMargin: '800px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [quoteNear]);

  return (
    <ThemeProvider theme={climateTheme}>
      <GlobalStyles />
      <BrandLogo />
      <main>
        <HeroSection />
        {quoteNear ? (
          <Suspense fallback={<QuoteFallback />}>
            <QuoteSection />
          </Suspense>
        ) : (
          <QuoteFallback sectionRef={quoteFallbackRef} />
        )}
        <LocalContent />
      </main>
      <SiteFooter />
      <WhatsAppButton />
    </ThemeProvider>
  );
}
