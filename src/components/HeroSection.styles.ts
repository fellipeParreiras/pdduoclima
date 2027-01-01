import styled, { keyframes } from 'styled-components';

export const HeroWrapper = styled.section`
  position: relative;
  /* Exactly one viewport tall when content fits (marquee pinned to the
     bottom by flex); grows instead of clipping on very short screens. */
  min-height: 100vh;
  min-height: 100svh;
  min-height: 100dvh;
  width: 100%;
  max-width: 100%;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  align-items: stretch;
  padding: 0;
  overflow-x: clip;
  background:
    radial-gradient(circle at 76% 24%, rgba(56, 189, 248, 0.12), transparent 46%),
    radial-gradient(circle at 18% 78%, rgba(14, 165, 233, 0.07), transparent 42%),
    linear-gradient(180deg, #f7fbff 0%, #eef4f9 100%);

  /* Phones (DPR up to 3.5): one radial layer less to repaint under the
     animated canvases; at 7% alpha the dropped layer is invisible. */
  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
    background:
      radial-gradient(circle at 76% 24%, rgba(56, 189, 248, 0.12), transparent 46%),
      linear-gradient(180deg, #f7fbff 0%, #eef4f9 100%);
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

  /* feTurbulence tile repaints under every animated layer on phones. */
  @media (max-width: ${({ theme }) => theme.breakpoints.lg}) {
    display: none;
  }
`;

/**
 * Centered vertically relative to screen height (50%) and centered horizontally
 * at 1/4 from the left relative to screen width (25%), with 15% larger dimensions.
 */
export const LeftCutoutStage = styled.div`
  position: absolute;
  left: 25%;
  top: calc(50% - 28px);
  transform: translate(-50%, -50%);
  z-index: 2;
  pointer-events: none;
  display: flex;
  align-items: center;
  justify-content: center;

  @media (max-width: ${({ theme }) => theme.breakpoints.lg}) {
    display: none;
  }
`;

export const MobileAcManStage = styled.div`
  position: relative;
  width: 100%;
  max-width: 100%;
  min-width: 0;

  @media (max-width: ${({ theme }) => theme.breakpoints.lg}) {
    flex: 1 1 auto;
    min-height: 150px;
    max-height: 42dvh;
    margin-bottom: 8px;
    overflow: hidden;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
    min-height: 120px;
    max-height: 44dvh;
    margin-bottom: 6px;
  }

  @media (max-height: 520px) and (max-width: ${({ theme }) => theme.breakpoints.lg}) {
    min-height: 110px;
    max-height: 34dvh;
    margin-bottom: 6px;
  }
`;

export const MobileCutoutStage = styled.div`
  display: none;

  @media (max-width: ${({ theme }) => theme.breakpoints.lg}) {
    display: flex;
    align-items: flex-end;
    justify-content: center;
    position: absolute;
    left: 50%;
    bottom: 0;
    transform: translateX(-50%);
    z-index: 2;
    pointer-events: none;
    width: 100%;
    /* 80% (was 84%): head sits lower, clear of the AC above. */
    height: 80%;
  }
`;

export const MobileCutoutImage = styled.img`
  height: 100%;
  width: auto;
  max-width: 88%;
  object-fit: contain;
  object-position: bottom center;
  display: block;
  user-select: none;
  /* No drop-shadow filter: it forces a full-image alpha pass every
     composite on phones. */
`;

export const CutoutImage = styled.img`
  height: min(calc(100vh - 68px), 880px);
  height: min(calc(100dvh - 68px), 880px);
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
  flex: 1 0 auto;
  width: 100%;
  max-width: ${({ theme }) => theme.spacing.containerMax};
  min-width: 0;
  margin: 0 auto;
  padding: 126px 32px 14px;
  display: grid;
  grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
  align-items: center;
  gap: 32px;

  @media (max-width: ${({ theme }) => theme.breakpoints.lg}) {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    justify-content: center;
    max-width: 680px;
    min-height: 0;
    align-self: stretch;
    padding: 126px 20px 8px;
    gap: 0;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
    padding: 82px 12px 4px;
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
  min-width: 0;
  width: 100%;
  max-width: 100%;

  @media (max-width: ${({ theme }) => theme.breakpoints.lg}) {
    flex: 1 1 auto;
    min-height: 0;
  }
`;

export const FeaturePanel = styled.div`
  width: 100%;
  max-width: 100%;
  min-width: 0;
  display: flex;
  flex-direction: column;

  @media (max-width: ${({ theme }) => theme.breakpoints.lg}) {
    flex: 1 1 auto;
    min-height: 0;
  }
`;

export const FeatureIconGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  position: relative;
  z-index: 5;
  width: 100%;
  min-width: 0;

  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 6px;
  }

  @media (max-width: 480px) {
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 5px;
  }
`;

export const FeatureIconButton = styled.button<{ $active: boolean }>`
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 8px;
  min-height: 98px;
  padding: 14px 10px 12px;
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
  cursor: default;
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

  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
    gap: 4px;
    min-height: 52px;
    padding: 6px 4px;
    border-radius: ${({ theme }) => theme.radii.md};
    min-width: 0;
    /* Smaller shadow blur: large soft shadows repaint at DPR 3.5
       whenever anything above/below them animates. */
    box-shadow: ${({ $active }) =>
      $active
        ? '0 6px 12px -8px rgba(2, 132, 199, 0.32)'
        : '0 2px 6px -4px rgba(13, 27, 42, 0.08)'};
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

  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
    width: 24px;
    height: 24px;

    svg {
      width: 14px;
      height: 14px;
    }
  }
`;

export const FeatureTitle = styled.span`
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: 0.84375rem;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.inkPrimary};
  line-height: 1.25;
  overflow-wrap: break-word;

  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
    font-size: 0.75rem;
    line-height: 1.15;
  }
`;

export const FeatureIndex = styled.span`
  font-family: ${({ theme }) => theme.fonts.mono};
  font-variant-numeric: tabular-nums;
  font-size: 0.75rem;
  color: ${({ theme }) => theme.colors.inkMuted};

  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
    display: none;
  }
`;

export const FeatureDetailStrip = styled.div`
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid ${({ theme }) => theme.colors.borderHairline};
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 20px;
  min-height: 54px;

  @media (max-width: ${({ theme }) => theme.breakpoints.lg}) {
    margin-top: 10px;
    padding-top: 9px;
    min-height: 0;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
    margin-top: 7px;
    padding-top: 6px;
    gap: 10px;
  }
`;

export const FeatureDetailCopy = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
  max-width: 100%;
`;

export const FeatureDetailTitle = styled.h2`
  font-size: clamp(1.125rem, 1.8vw, 1.375rem);
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: -0.02em;
  color: ${({ theme }) => theme.colors.inkPrimary};
  overflow-wrap: break-word;

  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
    font-size: 1rem;
  }
`;

export const FeatureDetailSummary = styled.p`
  font-size: 0.90625rem;
  color: ${({ theme }) => theme.colors.inkSecondary};
  line-height: 1.5;
  max-width: 56ch;
  overflow-wrap: break-word;

  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
    font-size: 0.78rem;
    line-height: 1.35;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
`;

export const FeatureDetailMetric = styled.span`
  font-family: ${({ theme }) => theme.fonts.mono};
  font-variant-numeric: tabular-nums;
  font-size: 0.8125rem;
  font-weight: 500;
  color: ${({ theme }) => theme.colors.accent};
  white-space: nowrap;
  flex-shrink: 0;

  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
    display: none;
  }
`;

export const HeroActionRow = styled.div`
  margin-top: 16px;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 12px;

  @media (max-width: ${({ theme }) => theme.breakpoints.lg}) {
    margin-top: 10px;
    width: 100%;
    flex-direction: row;
    flex-wrap: nowrap;
    align-items: stretch;
    gap: 8px;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
    margin-top: 7px;
  }
`;

export const PrimaryCtaButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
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

  @media (max-width: ${({ theme }) => theme.breakpoints.lg}) {
    flex: 1 1 0;
    min-width: 0;
    padding: 12px 10px;
    white-space: normal;
    text-align: center;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
    padding: 10px 8px;
    font-size: 0.875rem;
    box-shadow: 0 6px 14px -8px rgba(2, 132, 199, 0.5);
  }
`;

export const WhatsAppCtaButton = styled.a`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 14px 28px;
  font-size: 0.96875rem;
  font-weight: 600;
  color: #ffffff;
  background-color: #1faa55;
  border-radius: ${({ theme }) => theme.radii.md};
  white-space: nowrap;
  flex-shrink: 0;
  text-decoration: none;
  box-shadow: 0 12px 26px -10px rgba(31, 170, 85, 0.55);
  transition:
    background-color ${({ theme }) => theme.transitions.fast},
    transform ${({ theme }) => theme.transitions.fast},
    box-shadow ${({ theme }) => theme.transitions.fast};

  &:hover {
    background-color: #178a44;
    transform: translateY(-1px);
    box-shadow: 0 16px 30px -10px rgba(31, 170, 85, 0.65);
  }

  &:active {
    transform: translateY(0);
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.lg}) {
    flex: 1 1 0;
    min-width: 0;
    padding: 12px 10px;
    white-space: normal;
    text-align: center;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
    /* Mobile: written WhatsApp button removed — the floating icon
       button covers it, and the blue quote button (flex: 1) expands
       to fill the whole row. */
    display: none;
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

export const HeroHeading = styled.h1`
  font-size: clamp(1.45rem, 2.6vw, 2.15rem);
  font-weight: 700;
  line-height: 1.12;
  letter-spacing: -0.025em;
  color: ${({ theme }) => theme.colors.inkPrimary};
  max-width: 22ch;

  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
    font-size: 1.14rem;
    line-height: 1.1;
  }
`;

export const HeroLead = styled.p`
  margin-top: 8px;
  margin-bottom: 14px;
  font-size: 0.96875rem;
  line-height: 1.5;
  color: ${({ theme }) => theme.colors.inkSecondary};
  max-width: 54ch;

  a {
    font-weight: 600;
    color: ${({ theme }) => theme.colors.accent};
    white-space: nowrap;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
    font-size: 0.8rem;
    line-height: 1.38;
    margin-top: 5px;
    margin-bottom: 7px;
  }

  @media (max-height: 700px) and (max-width: ${({ theme }) => theme.breakpoints.sm}) {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
`;

export const HeroBrandMarqueeBar = styled.div<{ $paused?: boolean }>`
  position: relative;
  z-index: 4;
  flex-shrink: 0;
  width: 100%;
  min-height: 54px;
  padding: 10px 0 calc(10px + env(safe-area-inset-bottom, 0px));
  display: flex;
  align-items: center;
  overflow: hidden;
  background-color: rgba(243, 246, 250, 0.9);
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

  ${({ $paused }) =>
    $paused &&
    `
    .marquee-track {
      animation-play-state: paused;
    }
  `}

  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
    min-height: 40px;
    padding: 6px 0 calc(6px + env(safe-area-inset-bottom, 0px));
    /* backdrop blur over a moving track is a per-frame GPU pass, and
       the edge mask forces an offscreen pass over the whole bar every
       frame the track moves. Both off on phones; logos simply clip
       at the screen edge instead of fading. */
    backdrop-filter: none;
    -webkit-mask-image: none;
    mask-image: none;
  }
`;

export const MarqueeTrack = styled.div`
  display: flex;
  align-items: center;
  flex-shrink: 0;
  width: max-content;
  will-change: transform;
  animation: ${heroBrandMarquee} 42s linear infinite;

  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
    /* Slower on phones: fewer distinct composite positions per second,
       same promoted translate3d layer, no mask/backdrop (see bar). */
    animation-duration: 64s;
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
    width: 100%;
    overflow-x: auto;
    justify-content: flex-start;
    padding: 0 16px;
    scrollbar-width: none;

    &::-webkit-scrollbar {
      display: none;
    }

    .marquee-clone {
      display: none;
    }
  }
`;

export const MarqueeGroup = styled.div`
  display: flex;
  align-items: center;
  flex-shrink: 0;
  gap: 56px;
  padding-right: 56px;

  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
    gap: 28px;
    padding-right: 28px;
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
