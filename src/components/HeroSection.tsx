import { useEffect, useState } from 'react';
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
  PEDRO_PORTRAIT_URL,
  scrollToSection,
  useTransparentCutout,
} from '../scripts';
import type { ClimateFeature } from '../types/landing';
import { AirConditioner3D } from './AirConditioner3D';
import { AirflowBackground } from './AirflowBackground';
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
  HeroNoiseOverlay,
  HeroWrapper,
  IconBadge,
  LeftCutoutStage,
  LeftSpacer,
  MarqueeBrandItem,
  MarqueeGroup,
  MarqueeTrack,
  PrimaryCtaButton,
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

  const transparentPortraitSrc = useTransparentCutout(PEDRO_PORTRAIT_URL);

  // Cycle automatically across icons when none are hovered
  useEffect(() => {
    if (hoveredId !== null) return undefined;

    const timer = window.setInterval(() => {
      setCycleIndex((prev) => (prev + 1) % CLIMATE_FEATURES.length);
    }, 2500);

    return () => window.clearInterval(timer);
  }, [hoveredId]);

  const hoveredFeature =
    CLIMATE_FEATURES.find((feature) => feature.id === hoveredId) ?? null;
  const activeFeature = hoveredFeature ?? CLIMATE_FEATURES[cycleIndex];

  return (
    <HeroWrapper id="hero" aria-label="PDDuoClima hero overview">
      <AirflowBackground mode="hero" />
      <HeroNoiseOverlay aria-hidden="true" />

      <LeftCutoutStage>
        {portraitFailed ? (
          <CutoutFallback role="img" aria-label="Técnico PDDuoClima">
            <User size={64} strokeWidth={1.25} />
          </CutoutFallback>
        ) : (
          <CutoutImage
            src={transparentPortraitSrc}
            alt="Técnico de climatização PDDuoClima voltado para a direita"
            referrerPolicy="no-referrer"
            onError={() => setPortraitFailed(true)}
          />
        )}
      </LeftCutoutStage>

      <HeroContainer>
        <LeftSpacer aria-hidden="true" />

        <RightColumn>
          <FeaturePanel>
            <AirConditioner3D
              activeFeature={activeFeature}
              isManuallyHovered={hoveredFeature !== null}
            />

            <FeatureIconGrid
              role="list"
              aria-label="Serviços PDDuoClima"
              onMouseLeave={() => setHoveredId(null)}
            >
              {CLIMATE_FEATURES.map((feature) => {
                const isActive = activeFeature.id === feature.id;

                return (
                  <FeatureIconButton
                    key={feature.id}
                    type="button"
                    $active={isActive}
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
            </HeroActionRow>
          </FeaturePanel>
        </RightColumn>
      </HeroContainer>

      <HeroBrandMarqueeBar aria-label="Marcas de ar-condicionado atendidas">
        <MarqueeTrack className="marquee-track">
          <MarqueeGroup>
            {[
              ...HERO_MARQUEE_BRANDS,
              ...HERO_MARQUEE_BRANDS,
              ...HERO_MARQUEE_BRANDS,
            ].map((brand, idx) => (
              <MarqueeBrandItem
                key={`brand-a-${brand}-${idx}`}
                title={brand}
              >
                <BrandEmblem brand={brand} />
              </MarqueeBrandItem>
            ))}
          </MarqueeGroup>
          <MarqueeGroup aria-hidden="true">
            {[
              ...HERO_MARQUEE_BRANDS,
              ...HERO_MARQUEE_BRANDS,
              ...HERO_MARQUEE_BRANDS,
            ].map((brand, idx) => (
              <MarqueeBrandItem key={`brand-b-${brand}-${idx}`}>
                <BrandEmblem brand={brand} />
              </MarqueeBrandItem>
            ))}
          </MarqueeGroup>
        </MarqueeTrack>
      </HeroBrandMarqueeBar>
    </HeroWrapper>
  );
}
