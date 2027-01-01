import { createGlobalStyle } from 'styled-components';

export const GlobalStyles = createGlobalStyle`
  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }

  html {
    /* Native snap between hero and quote only (snap points below);
       proximity + no snap points under the quote section keeps
       services/FAQ/footer fully native. No scroll-padding-top: it
       offset every snap landing by the header height (undershoot). */
    scroll-snap-type: y proximity;
    font-size: 16px;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }

  #hero,
  #orcamento {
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
