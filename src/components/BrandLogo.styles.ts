import styled from 'styled-components';

export const FloatingLogoLink = styled.a`
  position: fixed;
  top: 22px;
  left: 28px;
  z-index: 60;
  display: inline-flex;
  align-items: center;
  text-decoration: none;
  cursor: pointer;
  transition: transform ${({ theme }) => theme.transitions.fast};

  &:hover {
    transform: translateY(-1px);
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
    top: 16px;
    left: 16px;
  }
`;

export const LogoImage = styled.img`
  height: 44px;
  width: auto;
  max-width: 200px;
  object-fit: contain;
  display: block;

  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
    height: 36px;
  }
`;

export const LogoFallbackText = styled.span`
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: 1.375rem;
  font-weight: 700;
  letter-spacing: -0.025em;
  color: ${({ theme }) => theme.colors.inkPrimary};
  padding: 6px 12px;
  border-radius: ${({ theme }) => theme.radii.md};
  background-color: rgba(255, 255, 255, 0.72);
  backdrop-filter: blur(8px);
  border: 1px solid ${({ theme }) => theme.colors.borderHairline};
  white-space: nowrap;

  strong {
    color: ${({ theme }) => theme.colors.accent};
    font-weight: 700;
  }
`;
