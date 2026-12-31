import type { DefaultTheme } from 'styled-components';

export const climateTheme: DefaultTheme = {
  colors: {
    canvasLight: '#F3F6FA',
    canvasSurface: '#FFFFFF',
    canvasSubtle: '#E6EDF5',
    canvasDark: '#091420',
    canvasDarkSurface: '#112234',
    inkPrimary: '#0D1B2A',
    inkSecondary: '#33475B',
    inkMuted: '#5C7084',
    inkInverse: '#F4F8FC',
    inkInverseMuted: '#9FB4C8',
    accent: '#0284C7',
    accentHover: '#0369A1',
    accentSoft: 'rgba(2, 132, 199, 0.1)',
    accentCyan: '#38BDF8',
    borderHairline: 'rgba(13, 27, 42, 0.09)',
    borderDarkHairline: 'rgba(244, 248, 252, 0.12)',
    success: '#0D9488',
    error: '#DC2626',
  },
  fonts: {
    display: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif",
    body: "'Public Sans', -apple-system, BlinkMacSystemFont, sans-serif",
    mono: "'JetBrains Mono', monospace",
  },
  radii: {
    sm: '6px',
    md: '10px',
    lg: '14px',
    xl: '20px',
  },
  spacing: {
    headerHeight: '108px',
    containerMax: '1320px',
  },
  transitions: {
    fast: '160ms cubic-bezier(0.16, 1, 0.3, 1)',
    smooth: '320ms cubic-bezier(0.16, 1, 0.3, 1)',
    louver: '360ms cubic-bezier(0.22, 1, 0.36, 1)',
  },
  breakpoints: {
    sm: '640px',
    md: '768px',
    lg: '1024px',
    xl: '1280px',
  },
};
