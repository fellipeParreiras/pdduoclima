import styled from 'styled-components';

export const WhatsAppAnchor = styled.a`
  position: fixed;
  right: calc(24px + env(safe-area-inset-right, 0px));
  /* Sit above the hero brand marquee bar instead of overlapping it. */
  bottom: calc(76px + env(safe-area-inset-bottom, 0px));
  z-index: 70;
  width: 58px;
  height: 58px;
  border-radius: 50%;
  background-color: #25d366;
  color: #ffffff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-shadow:
    0 14px 28px -8px rgba(18, 140, 126, 0.5),
    0 4px 10px -2px rgba(9, 20, 32, 0.2);
  border: 2px solid rgba(255, 255, 255, 0.85);
  transition:
    transform ${({ theme }) => theme.transitions.fast},
    background-color ${({ theme }) => theme.transitions.fast},
    box-shadow ${({ theme }) => theme.transitions.fast};

  &:hover {
    background-color: #1ebe5d;
    transform: translateY(-3px) scale(1.04);
    box-shadow:
      0 18px 34px -8px rgba(18, 140, 126, 0.62),
      0 6px 14px -2px rgba(9, 20, 32, 0.24);
  }

  &:active {
    transform: translateY(-1px) scale(0.98);
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
    right: calc(16px + env(safe-area-inset-right, 0px));
    bottom: calc(64px + env(safe-area-inset-bottom, 0px));
    width: 54px;
    height: 54px;
    /* Fixed element over scrolling content: promote to its own layer
       and shrink the shadow blur so scroll compositing stays cheap
       at phone DPRs. */
    will-change: transform;
    box-shadow:
      0 8px 16px -6px rgba(18, 140, 126, 0.5),
      0 2px 6px -2px rgba(9, 20, 32, 0.2);
  }
`;
