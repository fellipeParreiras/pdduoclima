import styled from 'styled-components';

export const LocationWrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
  max-width: 100%;
`;

export const LocationInputRow = styled.div`
  display: flex;
  gap: 10px;
  align-items: stretch;
  min-width: 0;
  max-width: 100%;

  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
    flex-direction: column;
  }
`;

export const SearchInputWrapper = styled.div`
  position: relative;
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
`;

export const InputIconSlot = styled.span`
  position: absolute;
  left: 14px;
  color: ${({ theme }) => theme.colors.accentCyan};
  display: inline-flex;
  align-items: center;
  pointer-events: none;
`;

export const LocationInput = styled.input`
  width: 100%;
  padding: 10px 14px 10px 42px;
  font-size: 0.90625rem;
  color: ${({ theme }) => theme.colors.inkInverse};
  background-color: rgba(9, 20, 32, 0.72);
  border: 1px solid ${({ theme }) => theme.colors.borderDarkHairline};
  border-radius: ${({ theme }) => theme.radii.md};
  transition: border-color ${({ theme }) => theme.transitions.fast};

  &::placeholder {
    color: ${({ theme }) => theme.colors.inkInverseMuted};
    opacity: 0.75;
  }

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.accentCyan};
  }
`;

export const SearchAddressButton = styled.button`
  padding: 0 18px;
  min-height: 46px;
  font-size: 0.875rem;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.inkPrimary};
  background-color: ${({ theme }) => theme.colors.accentCyan};
  border: none;
  border-radius: ${({ theme }) => theme.radii.md};
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  white-space: nowrap;
  flex-shrink: 0;
  cursor: pointer;
  transition:
    background-color ${({ theme }) => theme.transitions.fast},
    transform ${({ theme }) => theme.transitions.fast};

  &:hover:not(:disabled) {
    background-color: #7dd3fc;
    transform: translateY(-1px);
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
    width: 100%;
    min-height: 44px;
  }
`;

export const StatusMetaLine = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  font-size: 0.8125rem;
  color: ${({ theme }) => theme.colors.inkInverseMuted};
`;

export const MapCardShell = styled.div`
  border-radius: ${({ theme }) => theme.radii.lg};
  border: 1px solid ${({ theme }) => theme.colors.borderDarkHairline};
  background-color: rgba(9, 20, 32, 0.78);
  overflow: hidden;
`;

export const MapMinimizeOverlayButton = styled.button`
  position: absolute;
  top: 10px;
  left: 10px;
  z-index: 6;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  font-size: 0.8125rem;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.inkInverse};
  background-color: rgba(9, 20, 32, 0.86);
  border: 1px solid rgba(56, 189, 248, 0.45);
  border-radius: ${({ theme }) => theme.radii.sm};
  backdrop-filter: blur(6px);
  white-space: nowrap;
  cursor: pointer;
  box-shadow: 0 6px 16px -6px rgba(0, 0, 0, 0.55);
  transition:
    background-color ${({ theme }) => theme.transitions.fast},
    border-color ${({ theme }) => theme.transitions.fast};

  &:hover {
    background-color: rgba(9, 20, 32, 0.96);
    border-color: ${({ theme }) => theme.colors.accentCyan};
  }
`;

export const MapViewportContainer = styled.div<{ $expanded: boolean }>`
  position: relative;
  width: 100%;
  height: ${({ $expanded }) => ($expanded ? '250px' : '96px')};
  transition: height 360ms cubic-bezier(0.16, 1, 0.3, 1);

  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
    height: ${({ $expanded }) => ($expanded ? '210px' : '92px')};
  }
`;

export const MinimizedClickShield = styled.button`
  position: absolute;
  inset: 0;
  z-index: 4;
  background: linear-gradient(
    180deg,
    rgba(9, 20, 32, 0.08) 0%,
    rgba(9, 20, 32, 0.45) 100%
  );
  border: none;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding-bottom: 14px;
  color: #f4f8fc;
  font-size: 0.8125rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 180ms ease;

  &:hover {
    background: linear-gradient(
      180deg,
      rgba(9, 20, 32, 0.12) 0%,
      rgba(9, 20, 32, 0.62) 100%
    );
  }
`;

export const MapUnavailableFallback = styled.div`
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 16px;
  text-align: center;
  font-size: 0.84375rem;
  color: ${({ theme }) => theme.colors.inkInverseMuted};
`;

export const MapNoticeBanner = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 14px;
  border-radius: ${({ theme }) => theme.radii.md};
  border: 1px solid ${({ theme }) => theme.colors.borderDarkHairline};
  background-color: rgba(9, 20, 32, 0.52);
  color: ${({ theme }) => theme.colors.inkInverseMuted};
  font-size: 0.8125rem;
  line-height: 1.4;

  svg {
    color: ${({ theme }) => theme.colors.accentCyan};
    flex-shrink: 0;
  }
`;
