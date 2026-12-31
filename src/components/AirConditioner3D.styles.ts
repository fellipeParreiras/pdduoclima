import styled from 'styled-components';

export const AcStageWrapper = styled.div`
  position: relative;
  width: 100%;
  max-width: 100%;
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  margin-bottom: 10px;

  @media (max-width: ${({ theme }) => theme.breakpoints.lg}) {
    position: absolute;
    inset: 0;
    height: 100%;
    z-index: 4;
    margin-bottom: 0;
    pointer-events: none;
  }
`;

export const CanvasViewport = styled.div`
  position: relative;
  width: 100%;
  max-width: 100%;
  height: clamp(230px, 38dvh, 350px);
  overflow: hidden;
  border-radius: ${({ theme }) => theme.radii.lg};
  background: transparent;

  @media (max-width: ${({ theme }) => theme.breakpoints.lg}) {
    height: 100%;
    background: transparent;
    border-radius: 0;
    overflow: hidden;
  }
`;

export const WebGlMount = styled.div`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;

  @media (max-width: ${({ theme }) => theme.breakpoints.lg}) {
    pointer-events: none;
  }

  canvas {
    display: block;
    width: 100% !important;
    height: 100% !important;
    max-width: 100%;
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
