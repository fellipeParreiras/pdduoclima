import 'styled-components';

declare module 'styled-components' {
  export interface DefaultTheme {
    colors: {
      canvasLight: string;
      canvasSurface: string;
      canvasSubtle: string;
      canvasDark: string;
      canvasDarkSurface: string;
      inkPrimary: string;
      inkSecondary: string;
      inkMuted: string;
      inkInverse: string;
      inkInverseMuted: string;
      accent: string;
      accentHover: string;
      accentSoft: string;
      accentCyan: string;
      borderHairline: string;
      borderDarkHairline: string;
      success: string;
      error: string;
    };
    fonts: {
      display: string;
      body: string;
      mono: string;
    };
    radii: {
      sm: string;
      md: string;
      lg: string;
      xl: string;
    };
    spacing: {
      headerHeight: string;
      containerMax: string;
    };
    transitions: {
      fast: string;
      smooth: string;
      louver: string;
    };
    breakpoints: {
      sm: string;
      md: string;
      lg: string;
      xl: string;
    };
  }
}
