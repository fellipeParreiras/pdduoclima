import styled from 'styled-components';

export const FloatingLogoLink = styled.a`
  --logo-dark-progress: 0;
  position: fixed;
  top: 16px;
  left: 24px;
  z-index: 40;
  display: inline-flex;
  align-items: center;
  text-decoration: none;
  cursor: pointer;
  /* Desktop: no pill background — logotype sits directly on the page.
     Padding kept so geometry (and section top padding math) is
     unchanged. The intense blur pill exists only on mobile, where
     busy backgrounds muddle the lettering. */
  padding: 6px 18px;
  border-radius: 999px;
  transition: transform ${({ theme }) => theme.transitions.fast};

  &:hover {
    transform: translateY(-1px);
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
    top: 12px;
    left: 50%;
    transform: translateX(-50%);
    padding: 4px 14px;
    background-color: rgba(244, 248, 252, 0.28);
    border: 1px solid rgba(244, 248, 252, 0.35);
    backdrop-filter: blur(18px) saturate(1.4);
    -webkit-backdrop-filter: blur(18px) saturate(1.4);

    &:hover {
      transform: translateX(-50%) translateY(-1px);
    }
  }
`;

export const LogoCrossfadeStack = styled.span`
  display: inline-grid;
  align-items: center;
`;

export const LogoImageLayer = styled.img<{ $variant: 'light' | 'dark' }>`
  grid-area: 1 / 1;
  height: 80px;
  width: auto;
  max-width: 392px;
  object-fit: contain;
  object-position: left center;
  display: block;
  user-select: none;
  will-change: opacity;
  opacity: ${({ $variant }) =>
    $variant === 'light'
      ? 'calc(1 - var(--logo-dark-progress, 0))'
      : 'var(--logo-dark-progress, 0)'};

  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
    height: 48px;
    max-width: 246px;
  }
`;

export const LogoFallbackLayer = styled.span<{ $variant: 'light' | 'dark' }>`
  grid-area: 1 / 1;
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: 2.3rem;
  font-weight: 700;
  letter-spacing: -0.025em;
  padding: 10px 22px;
  border-radius: ${({ theme }) => theme.radii.md};
  white-space: nowrap;
  will-change: opacity;
  opacity: ${({ $variant }) =>
    $variant === 'light'
      ? 'calc(1 - var(--logo-dark-progress, 0))'
      : 'var(--logo-dark-progress, 0)'};

  color: ${({ $variant, theme }) =>
    $variant === 'light' ? theme.colors.inkPrimary : theme.colors.inkInverse};
  background-color: ${({ $variant }) =>
    $variant === 'light'
      ? 'rgba(255, 255, 255, 0.88)'
      : 'rgba(9, 20, 32, 0.82)'};
  backdrop-filter: blur(8px);
  border: 1px solid
    ${({ $variant, theme }) =>
      $variant === 'light'
        ? theme.colors.borderHairline
        : theme.colors.borderDarkHairline};

  strong {
    color: ${({ $variant, theme }) =>
      $variant === 'light' ? theme.colors.accent : theme.colors.accentCyan};
    font-weight: 700;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
    font-size: 1.5rem;
    padding: 6px 15px;
  }
`;
