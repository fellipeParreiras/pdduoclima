import { createGlobalStyle } from 'styled-components';

export const GlobalStyles = createGlobalStyle`
  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }

  html {
    /* Native snap only down to "Área de atendimento" (#servicos):
       points at hero/quote/Área tops. Below Área (FAQ/contact/footer)
       there are no snap points and scrolling is fully native; the JS
       settle assist in navigation.ts guarantees no resting between
       hero/quote/Área and re-engages when scrolling back up into Área.
       Proximity (not mandatory) so leaving Área downward is never
       trapped. No scroll-padding-top: it offset snap landings.
       Mobile only: on desktop CSS proximity snap fought wheel
       scrolling (each notch got pulled back), so desktop relies on
       the direction-aware settle assist alone. */
    font-size: 16px;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
    html {
      scroll-snap-type: y proximity;
    }
  }

  #hero,
  #orcamento,
  #servicos {
    scroll-snap-align: start;
    scroll-snap-stop: always;
  }

  body {
    margin: 0;
    padding: 0;
    font-family: ${({ theme }) => theme.fonts.body};
    color: ${({ theme }) => theme.colors.inkPrimary};
    background-color: ${({ theme }) => theme.colors.canvasLight};
    line-height: 1.55;
    overflow-x: hidden;
  }

  h1, h2, h3, h4 {
    font-family: ${({ theme }) => theme.fonts.display};
    margin: 0;
    text-wrap: balance;
  }

  p {
    margin: 0;
  }

  button,
  input,
  select,
  textarea {
    font-family: inherit;
  }

  a {
    color: inherit;
    text-decoration: none;
  }

  :focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.accent};
    outline-offset: 2px;
  }

  @media (prefers-reduced-motion: reduce) {
    html {
      scroll-behavior: auto;
      scroll-snap-type: none;
    }

    *,
    *::before,
    *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
    }
  }
`;
