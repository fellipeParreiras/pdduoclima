import { useEffect, useState } from 'react';
import { ThemeProvider } from 'styled-components';
import {
  BrandLogo,
  HeroSection,
  QuoteSection,
  WhatsAppButton,
} from './components';
import { useSingleScrollNavigation } from './scripts';
import { GlobalStyles } from './styles/GlobalStyles';
import { climateTheme } from './themes/climateTheme';
import type { SectionId } from './types/landing';

const SECTION_IDS: SectionId[] = ['hero', 'orcamento'];

export default function App() {
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);
  useSingleScrollNavigation(SECTION_IDS);

  useEffect(() => {
    const handleQuota = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuota);
  }, []);

  return (
    <ThemeProvider theme={climateTheme}>
      <GlobalStyles />
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}
      <BrandLogo />
      <main>
        <HeroSection />
        <QuoteSection />
      </main>
      <WhatsAppButton />
    </ThemeProvider>
  );
}
