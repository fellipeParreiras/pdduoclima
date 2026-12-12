import styled from 'styled-components';
import type { AirflowPresetMode } from '../types/landing';

export const BackgroundWrapper = styled.div<{ $mode: AirflowPresetMode }>`
  position: absolute;
  inset: 0;
  z-index: 0;
  overflow: hidden;
  pointer-events: none;

  background: ${({ $mode, theme }) =>
    $mode === 'hero'
      ? `
        radial-gradient(circle at 78% 24%, rgba(56, 189, 248, 0.14) 0%, transparent 48%),
        radial-gradient(circle at 18% 82%, rgba(2, 132, 199, 0.08) 0%, transparent 44%),
        linear-gradient(165deg, ${theme.colors.canvasLight} 0%, #EBF2F8 100%)
      `
      : `
        radial-gradient(circle at 18% 18%, rgba(56, 189, 248, 0.22) 0%, transparent 46%),
        radial-gradient(circle at 82% 76%, rgba(2, 132, 199, 0.18) 0%, transparent 52%),
        linear-gradient(155deg, #06101A 0%, ${theme.colors.canvasDark} 52%, #0E2236 100%)
      `};
`;

export const ParticlesHost = styled.div`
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
