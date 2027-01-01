import styled from 'styled-components';

export const QuoteWrapper = styled.section`
  position: relative;
  height: 100vh;
  height: 100svh;
  height: 100dvh;
  padding: 126px 24px 18px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  color: ${({ theme }) => theme.colors.inkInverse};
  border-top: 1px solid ${({ theme }) => theme.colors.borderDarkHairline};

  @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
    padding: 126px 14px 14px;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
    /* Exactly one viewport tall on phones too (owner request);
       svh/dvh track the URL bar so the snap landing stays exact. */
    height: 100vh;
    height: 100svh;
    height: 100dvh;
    padding: 82px 10px 10px;
  }
`;

export const QuoteContainer = styled.div`
  position: relative;
  z-index: 2;
  width: 100%;
  max-width: 980px;
  min-width: 0;
  max-height: 100%;
  min-height: 0;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 12px;

  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
    /* Fill the section so the card can stretch and the question
       block centers in the leftover space; intro + progress stay
       pinned at the top. */
    flex: 1;
    min-height: 0;
    width: 100%;
  }
`;

export const SectionIntro = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex-shrink: 0;
`;

export const SectionKicker = styled.p`
  font-size: 0.78125rem;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.accentCyan};
  letter-spacing: 0.02em;
`;

export const SectionHeading = styled.h2`
  font-size: clamp(1.5rem, 2.7vw, 2.2rem);
  font-weight: 700;
  line-height: 1.08;
  letter-spacing: -0.03em;
  color: ${({ theme }) => theme.colors.inkInverse};
`;

export const SectionLead = styled.p`
  font-size: 0.90625rem;
  line-height: 1.4;
  color: ${({ theme }) => theme.colors.inkInverseMuted};
  max-width: 66ch;

  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
    display: none;
  }
`;

export const StepperBar = styled.div`
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 8px;
  flex-shrink: 0;

  @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 6px;
  }
`;

export const StepTabButton = styled.button<{
  $active: boolean;
  $completed: boolean;
}>`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 8px 10px;
  border-radius: ${({ theme }) => theme.radii.md};
  border: 1px solid
    ${({ $active, $completed, theme }) =>
      $active
        ? theme.colors.accentCyan
        : $completed
          ? 'rgba(56, 189, 248, 0.32)'
          : theme.colors.borderDarkHairline};
  background-color: ${({ $active }) =>
    $active ? 'rgba(56, 189, 248, 0.16)' : 'rgba(13, 27, 42, 0.72)'};
  color: ${({ $active, $completed, theme }) =>
    $active || $completed
      ? theme.colors.inkInverse
      : theme.colors.inkInverseMuted};
  font-size: 0.8125rem;
  font-weight: ${({ $active }) => ($active ? 600 : 500)};
  cursor: pointer;
  white-space: nowrap;
  min-width: 0;
  overflow: hidden;
  transition:
    border-color ${({ theme }) => theme.transitions.fast},
    background-color ${({ theme }) => theme.transitions.fast},
    color ${({ theme }) => theme.transitions.fast};

  span.step-label {
    overflow: hidden;
    text-overflow: ellipsis;
  }

  &:hover {
    border-color: ${({ theme }) => theme.colors.accentCyan};
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
    padding: 8px 6px;
    gap: 5px;
    font-size: 0.75rem;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
    padding: 8px 4px;
    font-size: 0.75rem;
    span.step-label {
      display: none;
    }
  }
`;

export const StepNumber = styled.span<{ $active: boolean }>`
  font-family: ${({ theme }) => theme.fonts.mono};
  font-variant-numeric: tabular-nums;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
  font-weight: 600;
  background-color: ${({ $active, theme }) =>
    $active ? theme.colors.accentCyan : 'rgba(244, 248, 252, 0.12)'};
  color: ${({ $active, theme }) =>
    $active ? theme.colors.inkPrimary : theme.colors.inkInverse};
  flex-shrink: 0;
`;

export const QuoteFormCard = styled.div`
  background-color: rgba(12, 26, 40, 0.88);
  border: 1px solid ${({ theme }) => theme.colors.borderDarkHairline};
  border-radius: ${({ theme }) => theme.radii.md};
  padding: 20px 24px;
  box-shadow: 0 28px 60px -24px rgba(0, 0, 0, 0.55);
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-height: 0;
  min-width: 0;
  overflow-y: auto;
  overflow-x: hidden;
  scrollbar-width: thin;
  scrollbar-color: rgba(56, 189, 248, 0.35) transparent;

  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
    padding: 14px 12px;
    gap: 12px;
    border-radius: ${({ theme }) => theme.radii.lg};
    flex: 1;
    min-height: 0;
  }
`;

/* Mobile wizard: the question block hugs its content (fit-content,
   not flex:1) and centers vertically in the space between the
   progress bar (top) and the nav buttons (bottom) via auto margins.
   Tall blocks cap at the available height and scroll inside instead
   of clipping; auto margins collapse when it overflows. */
export const MobileQuestionBlock = styled.div`
  flex: 0 1 auto;
  height: fit-content;
  max-height: 100%;
  min-height: 0;
  margin-top: auto;
  margin-bottom: auto;
  overflow-y: auto;
  overflow-x: hidden;
  display: flex;
  flex-direction: column;
  scrollbar-width: thin;
  scrollbar-color: rgba(56, 189, 248, 0.35) transparent;
`;

export const MobileQuestionInner = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

export const StepSectionBlock = styled.div`
  display: flex;
  flex-direction: column;
  gap: 9px;
`;

export const QuestionTitle = styled.h3`
  font-size: 1rem;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.inkInverse};
`;

export const QuestionHint = styled.p`
  font-size: 0.84375rem;
  color: ${({ theme }) => theme.colors.inkInverseMuted};
  line-height: 1.45;
`;

export const SliderTrack = styled.div`
  position: relative;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  padding: 5px;
  border-radius: ${({ theme }) => theme.radii.lg};
  background-color: rgba(9, 20, 32, 0.86);
  border: 1px solid ${({ theme }) => theme.colors.borderDarkHairline};

  @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
    grid-template-columns: 1fr;
    gap: 6px;
  }
`;

export const SliderThumb = styled.div<{ $index: number }>`
  position: absolute;
  top: 5px;
  bottom: 5px;
  left: 5px;
  width: calc((100% - 10px) / 3);
  border-radius: ${({ theme }) => theme.radii.md};
  background-color: ${({ theme }) => theme.colors.accentCyan};
  transform: translateX(${({ $index }) => `${$index * 100}%`});
  transition: transform 280ms cubic-bezier(0.16, 1, 0.3, 1);
  pointer-events: none;

  @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
    display: none;
  }
`;

export const SliderOptionButton = styled.button<{ $active: boolean }>`
  position: relative;
  z-index: 1;
  min-height: 42px;
  padding: 8px 12px;
  border: none;
  border-radius: ${({ theme }) => theme.radii.md};
  background-color: transparent;
  color: ${({ $active, theme }) =>
    $active ? theme.colors.inkPrimary : theme.colors.inkInverseMuted};
  font-size: 0.875rem;
  font-weight: 600;
  line-height: 1.3;
  text-align: center;
  cursor: pointer;
  transition:
    color 200ms ease,
    background-color 200ms ease;

  &:hover {
    color: ${({ $active, theme }) =>
      $active ? theme.colors.inkPrimary : theme.colors.inkInverse};
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
    background-color: ${({ $active, theme }) =>
      $active ? theme.colors.accentCyan : 'transparent'};
    text-align: left;
  }
`;

export const ServiceGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;

  @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
    grid-template-columns: 1fr;
  }
`;

export const OptionCardButton = styled.button<{ $selected: boolean }>`
  padding: 9px 12px;
  min-height: 40px;
  border-radius: ${({ theme }) => theme.radii.md};
  border: 1px solid
    ${({ $selected, theme }) =>
      $selected ? theme.colors.accentCyan : theme.colors.borderDarkHairline};
  background-color: ${({ $selected }) =>
    $selected ? 'rgba(56, 189, 248, 0.16)' : 'rgba(9, 20, 32, 0.65)'};
  color: ${({ $selected, theme }) =>
    $selected ? theme.colors.inkInverse : theme.colors.inkInverseMuted};
  font-size: 0.875rem;
  font-weight: ${({ $selected }) => ($selected ? 600 : 500)};
  text-align: left;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  cursor: pointer;
  transition:
    border-color ${({ theme }) => theme.transitions.fast},
    background-color ${({ theme }) => theme.transitions.fast},
    color ${({ theme }) => theme.transitions.fast};

  &:hover {
    border-color: ${({ theme }) => theme.colors.accentCyan};
    color: ${({ theme }) => theme.colors.inkInverse};
  }
`;

export const TwoColFields = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;

  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
    grid-template-columns: 1fr;
  }
`;

export const FieldLabel = styled.label`
  display: flex;
  flex-direction: column;
  gap: 7px;
  font-size: 0.84375rem;
  font-weight: 500;
  color: ${({ theme }) => theme.colors.inkInverseMuted};
`;

export const DarkInput = styled.input`
  width: 100%;
  padding: 12px 14px;
  font-size: 0.9375rem;
  color: ${({ theme }) => theme.colors.inkInverse};
  background-color: rgba(9, 20, 32, 0.72);
  border: 1px solid ${({ theme }) => theme.colors.borderDarkHairline};
  border-radius: ${({ theme }) => theme.radii.md};

  &::placeholder {
    color: rgba(159, 180, 200, 0.55);
  }

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.accentCyan};
  }
`;

export const DarkSelect = styled.select`
  width: 100%;
  padding: 12px 14px;
  font-size: 0.9375rem;
  color: ${({ theme }) => theme.colors.inkInverse};
  background-color: rgba(9, 20, 32, 0.9);
  border: 1px solid ${({ theme }) => theme.colors.borderDarkHairline};
  border-radius: ${({ theme }) => theme.radii.md};

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.accentCyan};
  }
`;

export const DarkTextArea = styled.textarea`
  width: 100%;
  min-height: 92px;
  padding: 12px 14px;
  font-size: 0.9375rem;
  color: ${({ theme }) => theme.colors.inkInverse};
  background-color: rgba(9, 20, 32, 0.72);
  border: 1px solid ${({ theme }) => theme.colors.borderDarkHairline};
  border-radius: ${({ theme }) => theme.radii.md};
  resize: vertical;

  &::placeholder {
    color: rgba(159, 180, 200, 0.55);
  }

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.accentCyan};
  }
`;

export const ChoiceRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

export const ChoiceButton = styled.button<{ $selected: boolean }>`
  padding: 9px 14px;
  min-height: 40px;
  border-radius: ${({ theme }) => theme.radii.md};
  border: 1px solid
    ${({ $selected, theme }) =>
      $selected ? theme.colors.accentCyan : theme.colors.borderDarkHairline};
  background-color: ${({ $selected }) =>
    $selected ? 'rgba(56, 189, 248, 0.2)' : 'rgba(9, 20, 32, 0.65)'};
  color: ${({ $selected, theme }) =>
    $selected ? theme.colors.inkInverse : theme.colors.inkInverseMuted};
  font-size: 0.84375rem;
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
  transition:
    border-color ${({ theme }) => theme.transitions.fast},
    background-color ${({ theme }) => theme.transitions.fast},
    color ${({ theme }) => theme.transitions.fast};

  &:hover {
    border-color: ${({ theme }) => theme.colors.accentCyan};
    color: ${({ theme }) => theme.colors.inkInverse};
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
    white-space: normal;
    text-align: center;
    padding: 8px 10px;
    font-size: 0.8125rem;
  }
`;

export const BrandQuickRow = styled.div`
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 6px;
  width: 100%;

  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
    /* Mobile shows every brand with an image (9 logos): 3x3 grid. */
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 6px;
  }
`;

export const BrandQuickButton = styled.button<{ $selected: boolean }>`
  width: 100%;
  min-width: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 8px 6px;
  min-height: 40px;
  border-radius: ${({ theme }) => theme.radii.md};
  border: 1px solid
    ${({ $selected, theme }) =>
      $selected ? theme.colors.accentCyan : theme.colors.borderDarkHairline};
  background-color: ${({ $selected }) =>
    $selected ? 'rgba(56, 189, 248, 0.2)' : 'rgba(9, 20, 32, 0.72)'};
  color: ${({ $selected, theme }) =>
    $selected ? theme.colors.inkInverse : theme.colors.inkInverseMuted};
  font-size: 0.8125rem;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  overflow: hidden;
  transition:
    border-color ${({ theme }) => theme.transitions.fast},
    background-color ${({ theme }) => theme.transitions.fast},
    color ${({ theme }) => theme.transitions.fast};

  &:hover {
    border-color: ${({ theme }) => theme.colors.accentCyan};
    color: ${({ theme }) => theme.colors.inkInverse};
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
    padding: 6px 3px;
    min-height: 38px;
  }
`;

export const AutocompleteWrapper = styled.div`
  position: relative;
  width: 100%;
`;

export const AutocompleteList = styled.ul`
  position: absolute;
  left: 0;
  right: 0;
  top: calc(100% + 6px);
  z-index: 25;
  margin: 0;
  padding: 6px;
  list-style: none;
  max-height: 220px;
  overflow-y: auto;
  border-radius: ${({ theme }) => theme.radii.md};
  border: 1px solid ${({ theme }) => theme.colors.borderDarkHairline};
  background-color: #0b1929;
  box-shadow: 0 18px 36px -12px rgba(0, 0, 0, 0.7);
`;

export const AutocompleteOptionButton = styled.button<{ $highlighted: boolean }>`
  width: 100%;
  text-align: left;
  padding: 9px 12px;
  border: none;
  border-radius: ${({ theme }) => theme.radii.sm};
  background-color: ${({ $highlighted }) =>
    $highlighted ? 'rgba(56, 189, 248, 0.18)' : 'transparent'};
  color: ${({ $highlighted, theme }) =>
    $highlighted ? theme.colors.inkInverse : theme.colors.inkInverseMuted};
  font-size: 0.875rem;
  cursor: pointer;
  transition: background-color 140ms ease, color 140ms ease;

  &:hover {
    background-color: rgba(56, 189, 248, 0.18);
    color: ${({ theme }) => theme.colors.inkInverse};
  }
`;

export const ConditionalGroupDivider = styled.div`
  padding-top: 12px;
  border-top: 1px solid ${({ theme }) => theme.colors.borderDarkHairline};
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

export const SummaryGrid = styled.div`
  display: flex;
  flex-direction: column;
  gap: 14px;
`;

export const SummaryBlock = styled.div`
  padding: 16px;
  border-radius: ${({ theme }) => theme.radii.md};
  border: 1px solid ${({ theme }) => theme.colors.borderDarkHairline};
  background-color: rgba(9, 20, 32, 0.56);
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

export const SummaryBlockHeader = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
`;

export const SummaryBlockTitle = styled.h4`
  font-size: 0.9375rem;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.accentCyan};
`;

export const EditStepButton = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 10px;
  border-radius: ${({ theme }) => theme.radii.sm};
  border: 1px solid ${({ theme }) => theme.colors.borderDarkHairline};
  background-color: transparent;
  color: ${({ theme }) => theme.colors.inkInverseMuted};
  font-size: 0.75rem;
  font-weight: 600;
  cursor: pointer;

  &:hover {
    border-color: ${({ theme }) => theme.colors.accentCyan};
    color: ${({ theme }) => theme.colors.inkInverse};
  }
`;

export const SummaryLine = styled.p`
  font-size: 0.875rem;
  color: ${({ theme }) => theme.colors.inkInverse};
  line-height: 1.5;

  span {
    color: ${({ theme }) => theme.colors.inkInverseMuted};
  }
`;

export const FormErrorBanner = styled.p`
  padding: 10px 14px;
  border-radius: ${({ theme }) => theme.radii.sm};
  background-color: rgba(220, 38, 38, 0.16);
  border: 1px solid rgba(248, 113, 113, 0.4);
  color: #fecaca;
  font-size: 0.875rem;
`;

export const FormFooterNav = styled.div`
  padding-top: 12px;
  border-top: 1px solid ${({ theme }) => theme.colors.borderDarkHairline};
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-shrink: 0;

  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
    flex-direction: column-reverse;
    align-items: stretch;
  }
`;

export const SecondaryActionButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 20px;
  min-height: 46px;
  border-radius: ${({ theme }) => theme.radii.md};
  border: 1px solid ${({ theme }) => theme.colors.borderDarkHairline};
  background-color: transparent;
  color: ${({ theme }) => theme.colors.inkInverse};
  font-size: 0.90625rem;
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;

  &:hover {
    border-color: ${({ theme }) => theme.colors.accentCyan};
  }
`;

export const PrimaryActionButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 13px 26px;
  min-height: 48px;
  border-radius: ${({ theme }) => theme.radii.md};
  border: none;
  background-color: ${({ theme }) => theme.colors.accentCyan};
  color: ${({ theme }) => theme.colors.inkPrimary};
  font-size: 0.9375rem;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
  transition:
    background-color ${({ theme }) => theme.transitions.fast},
    transform ${({ theme }) => theme.transitions.fast};

  &:hover:not(:disabled) {
    background-color: #7dd3fc;
    transform: translateY(-1px);
  }

  &:disabled {
    opacity: 0.65;
    cursor: not-allowed;
  }
`;

export const PrimaryActionAnchor = styled.a`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 13px 26px;
  min-height: 48px;
  border-radius: ${({ theme }) => theme.radii.md};
  border: none;
  background-color: ${({ theme }) => theme.colors.accentCyan};
  color: ${({ theme }) => theme.colors.inkPrimary};
  font-size: 0.9375rem;
  font-weight: 700;
  text-decoration: none;
  cursor: pointer;
  white-space: nowrap;
  transition:
    background-color ${({ theme }) => theme.transitions.fast},
    transform ${({ theme }) => theme.transitions.fast};

  &:hover {
    background-color: #7dd3fc;
    transform: translateY(-1px);
  }
`;

export const ConfirmationPanel = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 16px;
  padding: 12px 4px;
`;

export const ConfirmationHeaderRow = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
`;

export const ConfirmationActionRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 6px;

  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
    width: 100%;
    flex-direction: column;
    align-items: stretch;

    a,
    button {
      width: 100%;
      justify-content: center;
    }
  }
`;

export const WhatsAppConfirmAnchor = styled.a`
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 13px 22px;
  border-radius: ${({ theme }) => theme.radii.md};
  background-color: #25d366;
  color: #ffffff;
  font-size: 0.9375rem;
  font-weight: 600;
  text-decoration: none;
  transition: background-color ${({ theme }) => theme.transitions.fast};

  &:hover {
    background-color: #1ebe5d;
  }
`;

export const PastelHelperText = styled.p<{ $visible: boolean }>`
  font-size: 0.84375rem;
  line-height: 1.45;
  color: #fde68a;
  overflow: hidden;
  max-height: ${({ $visible }) => ($visible ? '64px' : '0')};
  opacity: ${({ $visible }) => ($visible ? 0.92 : 0)};
  transform: translateY(${({ $visible }) => ($visible ? '0' : '-4px')});
  margin-top: ${({ $visible }) => ($visible ? '2px' : '-4px')};
  transition:
    opacity 260ms ease,
    transform 260ms ease,
    max-height 260ms ease,
    margin-top 260ms ease;
`;

export const UnitInputGroup = styled.div<{ $compact?: boolean }>`
  display: flex;
  align-items: stretch;
  width: 100%;
  max-width: ${({ $compact }) => ($compact ? '280px' : 'none')};
  border-radius: ${({ theme }) => theme.radii.md};
  border: 1px solid ${({ theme }) => theme.colors.borderDarkHairline};
  background-color: rgba(9, 20, 32, 0.72);
  overflow: hidden;
  transition: border-color ${({ theme }) => theme.transitions.fast};

  &:focus-within {
    border-color: ${({ theme }) => theme.colors.accentCyan};
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
    max-width: none;
  }

  input {
    border: none;
    background: transparent;
    border-radius: 0;
    flex: 1;
    min-width: 0;

    &:focus {
      outline: none;
    }
  }
`;

export const UnitSuffix = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0 14px;
  font-size: 0.875rem;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.inkInverseMuted};
  background-color: rgba(244, 248, 252, 0.06);
  border-left: 1px solid ${({ theme }) => theme.colors.borderDarkHairline};
  white-space: nowrap;
  user-select: none;
`;

export const InlineCheckboxLabel = styled.label`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-top: 2px;
  font-size: 0.84375rem;
  font-weight: 500;
  color: ${({ theme }) => theme.colors.inkInverseMuted};
  cursor: pointer;
  user-select: none;

  input[type='checkbox'] {
    width: 16px;
    height: 16px;
    accent-color: ${({ theme }) => theme.colors.accentCyan};
    cursor: pointer;
  }

  &:hover {
    color: ${({ theme }) => theme.colors.inkInverse};
  }
`;

export const WhatsappToggleRow = styled.label`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-top: 2px;
  font-size: 0.84375rem;
  font-weight: 500;
  color: ${({ theme }) => theme.colors.inkInverseMuted};
  cursor: pointer;
  user-select: none;

  input[type='checkbox'] {
    width: 16px;
    height: 16px;
    accent-color: #25d366;
    cursor: pointer;
  }

  svg {
    color: #25d366;
    flex-shrink: 0;
  }

  &:hover {
    color: ${({ theme }) => theme.colors.inkInverse};
  }
`;


/* Mobile wizard progress (replaces the 1-5 stepper at <=640px) */
export const MobileProgressWrap = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex-shrink: 0;
`;

export const MobileProgressLabel = styled.span`
  font-size: 0.8125rem;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.inkInverse};
`;

export const MobileProgressTrack = styled.div`
  height: 6px;
  border-radius: 999px;
  background-color: rgba(244, 248, 252, 0.14);
  overflow: hidden;
`;

export const MobileProgressFill = styled.div<{ $percent: number }>`
  height: 100%;
  width: ${({ $percent }) => `${$percent}%`};
  border-radius: 999px;
  background-color: ${({ theme }) => theme.colors.accentCyan};
  transition: width ${({ theme }) => theme.transitions.smooth};
`;
