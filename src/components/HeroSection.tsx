import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import {
  ArrowDownRight,
  ShieldCheck,
  ThermometerSnowflake,
  User,
  Wind,
  Wrench,
} from 'lucide-react';
import {
  CLIMATE_FEATURES,
  CONTACT_PHONE_DISPLAY,
  CONTACT_PHONE_TEL_URL,
  PEDRO_FRONT_PORTRAIT_URL,
  PEDRO_PORTRAIT_URL,
  WHATSAPP_URL,
  scrollToSection,
  useElementVisible,
  useMediaQuery,
  usePrefersReducedMotion,
  useTransparentCutout,
} from '../scripts';
import type { ClimateFeature } from '../types/landing';
// Three.js is the heaviest dependency on the page; load it as its own
// chunk so it doesn't block the initial bundle.
const AirConditioner3D = lazy(() =>
  import('./AirConditioner3D').then((module) => ({
    default: module.AirConditioner3D,
  }))
);
import { BrandEmblem, HERO_MARQUEE_BRANDS } from './BrandLogos';
import {
  CutoutFallback,
  CutoutImage,
  FeatureDetailCopy,
  FeatureDetailMetric,
  FeatureDetailStrip,
  FeatureDetailSummary,
  FeatureDetailTitle,
  FeatureIconButton,
  FeatureIconGrid,
  FeatureIndex,
  FeaturePanel,
  FeatureTitle,
  HeroActionRow,
  HeroBrandMarqueeBar,
  HeroContainer,
  HeroHeading,
  HeroLead,
  HeroNoiseOverlay,
  HeroWrapper,
  IconBadge,
  LeftCutoutStage,
  LeftSpacer,
  MarqueeBrandItem,
  MarqueeGroup,
  MarqueeTrack,
  MobileAcManStage,
  MobileCutoutImage,
  MobileCutoutStage,
  PrimaryCtaButton,
  WhatsAppCtaButton,
  RightColumn,
} from './HeroSection.styles';

function renderFeatureIcon(iconName: ClimateFeature['iconName']) {
  switch (iconName) {
    case 'wrench':
      return <Wrench size={20} strokeWidth={1.9} />;
    case 'thermometer':
      return <ThermometerSnowflake size={20} strokeWidth={1.9} />;
    case 'shield':
      return <ShieldCheck size={20} strokeWidth={1.9} />;
    case 'wind':
      return <Wind size={20} strokeWidth={1.9} />;
  }
}

export function HeroSection() {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [cycleIndex, setCycleIndex] = useState<number>(0);
  const [portraitFailed, setPortraitFailed] = useState(false);
  const [frontPortraitFailed, setFrontPortraitFailed] = useState(false);
  const [showAc3d, setShowAc3d] = useState(false);

  // Mount the WebGL scene only once the browser is idle, so Three.js
  // download/parse never competes with first paint and scrolling.
  useEffect(() => {
    if (typeof window.requestIdleCallback === 'function') {
      const idleId = window.requestIdleCallback(() => setShowAc3d(true), {
        timeout: 1200,
      });
      return () => window.cancelIdleCallback(idleId);
    }
    const timeoutId = window.setTimeout(() => setShowAc3d(true), 350);
    return () => window.clearTimeout(timeoutId);
  }, []);

  const heroRef = useRef<HTMLElement | null>(null);
  const heroVisible = useElementVisible(heroRef);
  const prefersReducedMotion = usePrefersReducedMotion();
  const isDesktopLayout = useMediaQuery('(min-width: 1025px)');

  // Only process the portrait variant that is actually on screen; the
  // other one used to burn the same flood-fill cost for nothing.
  const transparentPortraitSrc = useTransparentCutout(PEDRO_PORTRAIT_URL, {
    enabled: isDesktopLayout,
    maxDimension: 1200,
  });
  const transparentFrontPortraitSrc = useTransparentCutout(
    PEDRO_FRONT_PORTRAIT_URL,
    { enabled: !isDesktopLayout, maxDimension: 640 }
  );

  // Cycle automatically across icons when none are hovered. Paused while
  // the hero is off-screen, the tab is hidden, or reduced motion is on —
  // it used to keep rotating (and re-rendering) forever.
  useEffect(() => {
    if (hoveredId !== null || !heroVisible || prefersReducedMotion) {
      return undefined;
    }

    // Slower cycle on phones: each switch re-renders the hero and eases
    // the AirWaves landing point; 4s keeps it lively for less work.
    const intervalMs =
      typeof window !== 'undefined' && window.innerWidth <= 640
        ? 4000
        : 2500;
    const timer = window.setInterval(() => {
      setCycleIndex((prev) => (prev + 1) % CLIMATE_FEATURES.length);
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [hoveredId, heroVisible, prefersReducedMotion]);

  const hoveredFeature =
    CLIMATE_FEATURES.find((feature) => feature.id === hoveredId) ?? null;
  const activeFeature = hoveredFeature ?? CLIMATE_FEATURES[cycleIndex];

  return (
    <HeroWrapper id="hero" ref={heroRef} aria-label="Apresentação PD DuoClima">
      <HeroNoiseOverlay aria-hidden="true" />

      <LeftCutoutStage>
        {portraitFailed ? (
          <CutoutFallback role="img" aria-label="Técnico PD DuoClima">
            <User size={64} strokeWidth={1.25} />
          </CutoutFallback>
        ) : (
          <CutoutImage
            src={transparentPortraitSrc}
            alt="Técnico de climatização PD DuoClima voltado para a direita"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setPortraitFailed(true)}
          />
        )}
      </LeftCutoutStage>

      <HeroContainer>
        <LeftSpacer aria-hidden="true" />

        <RightColumn>
          <FeaturePanel>
            <HeroHeading>
              Instalação e manutenção de ar-condicionado em BH e Contagem
            </HeroHeading>
            <HeroLead>
              Instalação, reparo, manutenção preventiva e higienização de
              ar-condicionado split e inverter em Belo Horizonte,
              Contagem e região metropolitana. Peça um orçamento pelo
              WhatsApp{' '}
              <a href={CONTACT_PHONE_TEL_URL}>{CONTACT_PHONE_DISPLAY}</a>.
            </HeroLead>

            <MobileAcManStage>
              <MobileCutoutStage>
                {frontPortraitFailed ? (
                  <CutoutFallback role="img" aria-label="Técnico PD DuoClima">
                    <User size={56} strokeWidth={1.25} />
                  </CutoutFallback>
                ) : (
                  <MobileCutoutImage
                    src={transparentFrontPortraitSrc}
                    alt="Técnico de climatização PD DuoClima de frente"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={() => setFrontPortraitFailed(true)}
                  />
                )}
              </MobileCutoutStage>

              {showAc3d && (
                <Suspense fallback={null}>
                  <AirConditioner3D
                    activeFeature={activeFeature}
                    isManuallyHovered={hoveredFeature !== null}
                  />
                </Suspense>
              )}
            </MobileAcManStage>

            <FeatureIconGrid
              role="list"
              aria-label="Serviços PD DuoClima"
              onMouseLeave={() => setHoveredId(null)}
            >
              {CLIMATE_FEATURES.map((feature) => {
                const isActive = activeFeature.id === feature.id;

                return (
                  <FeatureIconButton
                    key={feature.id}
                    type="button"
                    $active={isActive}
                    aria-pressed={isActive}
                    onMouseEnter={() => setHoveredId(feature.id)}
                    onFocus={() => setHoveredId(feature.id)}
                    onBlur={() => setHoveredId(null)}
                    onClick={() => setHoveredId(feature.id)}
                  >
                    <IconBadge $active={isActive}>
                      {renderFeatureIcon(feature.iconName)}
                    </IconBadge>
                    <FeatureTitle>{feature.title}</FeatureTitle>
                    <FeatureIndex>{feature.indexLabel}</FeatureIndex>
                  </FeatureIconButton>
                );
              })}
            </FeatureIconGrid>

            <FeatureDetailStrip>
              <FeatureDetailCopy>
                <FeatureDetailTitle>
                  {activeFeature.indexLabel}. {activeFeature.title}
                </FeatureDetailTitle>
                <FeatureDetailSummary>
                  {activeFeature.summary}
                </FeatureDetailSummary>
              </FeatureDetailCopy>

              <FeatureDetailMetric>{activeFeature.metric}</FeatureDetailMetric>
            </FeatureDetailStrip>

            <HeroActionRow>
              <PrimaryCtaButton
                type="button"
                onClick={() => scrollToSection('orcamento')}
              >
                <span>Quero um orçamento!</span>
                <ArrowDownRight size={18} strokeWidth={2} />
              </PrimaryCtaButton>
              {/* Written twin of the floating WhatsApp icon button:
                  intentional redundancy — some visitors spot the icon,
                  others only the written button. Same URL builder. */}
              <WhatsAppCtaButton
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chamar a PD DuoClima no WhatsApp"
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.766.469 3.484 1.344 5l-1.406 5.156 5.281-1.375c1.469.797 3.109 1.219 4.75 1.219 5.516 0 9.969-4.453 9.969-9.969S17.547 2 12.031 2zm5.813 14.125c-.25.703-1.453 1.344-2.016 1.422-.531.078-1.203.109-1.938-.125-.453-.141-1.047-.344-1.781-.656-3.109-1.344-5.141-4.484-5.297-4.688-.156-.203-1.266-1.688-1.266-3.219s.797-2.281 1.078-2.594c.281-.313.609-.391.813-.391.203 0 .406 0 .594.016.188.016.438-.078.688.531.25.609.859 2.094.938 2.25.078.156.125.344.031.547-.109.203-.156.344-.313.516-.156.172-.328.391-.469.516-.156.156-.313.328-.141.641.188.313.813 1.344 1.75 2.172 1.203 1.078 2.219 1.406 2.531 1.563.313.156.5.125.688-.078.188-.203.781-.906.984-1.219.203-.313.422-.266.703-.156.281.109 1.797.844 2.109 1s.516.234.594.359c.078.125.078.734-.172 1.438z" />
                </svg>
                <span>Chamar no WhatsApp</span>
              </WhatsAppCtaButton>
            </HeroActionRow>
          </FeaturePanel>
        </RightColumn>
      </HeroContainer>

      <HeroBrandMarqueeBar
        $paused={!heroVisible}
        aria-label="Marcas de ar-condicionado atendidas"
      >
        <MarqueeTrack className="marquee-track">
          <MarqueeGroup>
            {[...HERO_MARQUEE_BRANDS, ...HERO_MARQUEE_BRANDS].map(
              (brand, idx) => (
              <MarqueeBrandItem
                key={`brand-a-${brand}-${idx}`}
                title={brand}
              >
                  <BrandEmblem brand={brand} />
                </MarqueeBrandItem>
              )
            )}
          </MarqueeGroup>
          <MarqueeGroup aria-hidden="true" className="marquee-clone">
            {[...HERO_MARQUEE_BRANDS, ...HERO_MARQUEE_BRANDS].map(
              (brand, idx) => (
              <MarqueeBrandItem key={`brand-b-${brand}-${idx}`}>
                  <BrandEmblem brand={brand} />
                </MarqueeBrandItem>
              )
            )}
          </MarqueeGroup>
        </MarqueeTrack>
      </HeroBrandMarqueeBar>
    </HeroWrapper>
  );
}
