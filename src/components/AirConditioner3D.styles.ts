import styled from 'styled-components';

export const AcStageWrapper = styled.div`
  position: relative;
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  margin-bottom: 10px;
`;

export const CanvasViewport = styled.div`
  position: relative;
  width: 100%;
  height: 350px;
  overflow: hidden;
  border-radius: ${({ theme }) => theme.radii.lg};
  background: linear-gradient(
    135deg,
    rgba(255, 0, 170, 0.22) 0%,
    rgba(0, 0, 0, 0.34) 100%
  );

  @media (max-width: ${({ theme }) => theme.breakpoints.lg}) {
    height: 300px;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
    height: 235px;
  }
`;

export const WebGlMount = styled.div`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;

  canvas {
    display: block;
    width: 100% !important;
    height: 100% !important;
  }
`;

export const AudioToggleButton = styled.button`
  position: absolute;
  top: 6px;
  right: 6px;
  z-index: 4;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: 1px solid ${({ theme }) => theme.colors.borderHairline};
  background-color: rgba(255, 255, 255, 0.78);
  color: ${({ theme }) => theme.colors.inkSecondary};
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition:
    background-color ${({ theme }) => theme.transitions.fast},
    color ${({ theme }) => theme.transitions.fast},
    border-color ${({ theme }) => theme.transitions.fast};

  &:hover {
    background-color: ${({ theme }) => theme.colors.canvasSurface};
    color: ${({ theme }) => theme.colors.accent};
    border-color: ${({ theme }) => theme.colors.accent};
  }
`;

export const WebGlFallback = styled.div`
  position: absolute;
  inset: 16px 0;
  border-radius: ${({ theme }) => theme.radii.lg};
  border: 1px solid ${({ theme }) => theme.colors.borderHairline};
  background: linear-gradient(145deg, #ffffff 0%, #e6eef7 100%);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: ${({ theme }) => theme.colors.inkSecondary};
  font-size: 0.875rem;
`;
