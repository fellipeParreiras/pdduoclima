import styled, { keyframes } from 'styled-components';

export const HeroWrapper = styled.section`
  position: relative;
  min-height: 100vh;
  display: flex;
  align-items: center;
  padding: 36px 32px 86px;
  overflow: hidden;

  @media (max-width: ${({ theme }) => theme.breakpoints.lg}) {
    padding: 72px 24px 86px;
    min-height: auto;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
    padding: 68px 16px 76px;
  }
`;

export const HeroNoiseOverlay = styled.div`
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;
  opacity: 0.036;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  background-repeat: repeat;
  background-size: 180px 180px;
`;

/**
 * Centered vertically relative to screen height (50%) and centered horizontally
 * at 1/4 from the left relative to screen width (25%), with 15% larger dimensions.
 */
export const LeftCutoutStage = styled.div`
  position: absolute;
  left: 25%;
  top: 50%;
  transform: translate(-50%, -50%);
  z-index: 2;
  pointer-events: none;
  display: flex;
  align-items: center;
  justify-content: center;

  @media (max-width: ${({ theme }) => theme.breakpoints.lg}) {
    position: relative;
    left: auto;
    top: auto;
    transform: none;
    width: 100%;
    margin-bottom: 12px;
  }
`;

export const CutoutImage = styled.img`
  height: min(98vh, 920px);
  width: auto;
  max-width: 644px;
  object-fit: contain;
  object-position: center;
  display: block;
  user-select: none;
  filter: drop-shadow(0 20px 32px rgba(9, 20, 32, 0.14));

  @media (max-width: ${({ theme }) => theme.breakpoints.lg}) {
    height: 506px;
    max-width: 437px;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
    height: 403px;
    max-width: 345px;
  }
`;

export const CutoutFallback = styled.div`
  width: 345px;
  height: 460px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${({ theme }) => theme.colors.inkMuted};
`;

export const HeroContainer = styled.div`
  position: relative;
  z-index: 3;
  width: 100%;
  max-width: ${({ theme }) => theme.spacing.containerMax};
  margin: 0 auto;
  display: grid;
  grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
  align-items: center;
  gap: 32px;

  @media (max-width: ${({ theme }) => theme.breakpoints.lg}) {
    grid-template-columns: 1fr;
    gap: 24px;
  }
`;

export const LeftSpacer = styled.div`
  min-height: 1px;

  @media (max-width: ${({ theme }) => theme.breakpoints.lg}) {
    display: none;
  }
`;

export const RightColumn = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: center;
`;

export const FeaturePanel = styled.div`
  width: 100%;
  display: flex;
  flex-direction: column;
`;

export const FeatureIconGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;

  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
`;

export const FeatureIconButton = styled.button<{ $active: boolean }>`
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 10px;
  min-height: 108px;
  padding: 16px 10px 14px;
  background-color: ${({ $active, theme }) =>
    $active ? theme.colors.canvasSurface : 'rgba(255, 255, 255, 0.8)'};
  border: 1px solid
    ${({ $active, theme }) =>
      $active ? theme.colors.accent : theme.colors.borderHairline};
  border-radius: ${({ theme }) => theme.radii.lg};
  box-shadow: ${({ $active }) =>
    $active
      ? '0 14px 26px -14px rgba(2, 132, 199, 0.32)'
      : '0 4px 12px -8px rgba(13, 27, 42, 0.08)'};
  cursor: pointer;
  transform: translateY(${({ $active }) => ($active ? '-2px' : '0')});
  transition:
    transform ${({ theme }) => theme.transitions.fast},
    border-color ${({ theme }) => theme.transitions.fast},
    background-color ${({ theme }) => theme.transitions.fast},
    box-shadow ${({ theme }) => theme.transitions.fast};

  &:hover {
    border-color: ${({ theme }) => theme.colors.accent};
    background-color: ${({ theme }) => theme.colors.canvasSurface};
    transform: translateY(-2px);
  }
`;

export const IconBadge = styled.span<{ $active: boolean }>`
  width: 42px;
  height: 42px;
  border-radius: ${({ theme }) => theme.radii.md};
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background-color: ${({ $active, theme }) =>
    $active ? theme.colors.accent : theme.colors.canvasSubtle};
  color: ${({ $active, theme }) =>
    $active ? theme.colors.inkInverse : theme.colors.inkPrimary};
  transition:
    background-color ${({ theme }) => theme.transitions.fast},
    color ${({ theme }) => theme.transitions.fast};
`;

export const FeatureTitle = styled.span`
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: 0.84375rem;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.inkPrimary};
  line-height: 1.25;
`;

export const FeatureIndex = styled.span`
  font-family: ${({ theme }) => theme.fonts.mono};
  font-variant-numeric: tabular-nums;
  font-size: 0.75rem;
  color: ${({ theme }) => theme.colors.inkMuted};
`;

export const FeatureDetailStrip = styled.div`
  margin-top: 18px;
  padding-top: 16px;
  border-top: 1px solid ${({ theme }) => theme.colors.borderHairline};
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 20px;
  min-height: 60px;

  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
    flex-direction: column;
    gap: 8px;
  }
`;

export const FeatureDetailCopy = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

export const FeatureDetailTitle = styled.h2`
  font-size: 1rem;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.inkPrimary};
`;

export const FeatureDetailSummary = styled.p`
  font-size: 0.90625rem;
  color: ${({ theme }) => theme.colors.inkSecondary};
  line-height: 1.5;
  max-width: 56ch;
`;

export const FeatureDetailMetric = styled.span`
  font-family: ${({ theme }) => theme.fonts.mono};
  font-variant-numeric: tabular-nums;
  font-size: 0.8125rem;
  font-weight: 500;
  color: ${({ theme }) => theme.colors.accent};
  white-space: nowrap;
  flex-shrink: 0;
`;

export const HeroActionRow = styled.div`
  margin-top: 20px;
  display: flex;
  align-items: center;
  justify-content: flex-end;

  @media (max-width: ${({ theme }) => theme.breakpoints.lg}) {
    justify-content: flex-start;
  }
`;

export const PrimaryCtaButton = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 14px 28px;
  font-size: 0.96875rem;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.inkInverse};
  background-color: ${({ theme }) => theme.colors.accent};
  border: none;
  border-radius: ${({ theme }) => theme.radii.md};
  white-space: nowrap;
  flex-shrink: 0;
  cursor: pointer;
  box-shadow: 0 12px 26px -10px rgba(2, 132, 199, 0.58);
  transition:
    background-color ${({ theme }) => theme.transitions.fast},
    transform ${({ theme }) => theme.transitions.fast},
    box-shadow ${({ theme }) => theme.transitions.fast};

  &:hover {
    background-color: ${({ theme }) => theme.colors.accentHover};
    transform: translateY(-1px);
    box-shadow: 0 16px 30px -10px rgba(2, 132, 199, 0.68);
  }

  &:active {
    transform: translateY(0);
  }
`;

const heroBrandMarquee = keyframes`
  0% {
    transform: translate3d(0, 0, 0);
  }
  100% {
    transform: translate3d(-50%, 0, 0);
  }
`;

export const HeroBrandMarqueeBar = styled.div`
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 4;
  height: 58px;
  display: flex;
  align-items: center;
  overflow: hidden;
  background-color: rgba(243, 246, 250, 0.84);
  backdrop-filter: blur(8px);
  border-top: 1px solid ${({ theme }) => theme.colors.borderHairline};
  -webkit-mask-image: linear-gradient(
    90deg,
    transparent 0%,
    #000 7%,
    #000 93%,
    transparent 100%
  );
  mask-image: linear-gradient(
    90deg,
    transparent 0%,
    #000 7%,
    #000 93%,
    transparent 100%
  );

  &:hover .marquee-track {
    animation-play-state: paused;
  }
`;

export const MarqueeTrack = styled.div`
  display: flex;
  align-items: center;
  flex-shrink: 0;
  width: max-content;
  will-change: transform;
  animation: ${heroBrandMarquee} 42s linear infinite;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
    flex-wrap: wrap;
    width: 100%;
    justify-content: center;
  }
`;

export const MarqueeGroup = styled.div`
  display: flex;
  align-items: center;
  flex-shrink: 0;
  gap: 56px;
  padding-right: 56px;

  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
    gap: 36px;
    padding-right: 36px;
  }
`;

export const MarqueeBrandItem = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 9px;
  white-space: nowrap;
  flex-shrink: 0;
  color: ${({ theme }) => theme.colors.inkSecondary};
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: 0.90625rem;
  font-weight: 600;
  letter-spacing: -0.01em;
  opacity: 0.88;
  transition: opacity ${({ theme }) => theme.transitions.fast};

  &:hover {
    opacity: 1;
  }
`;
