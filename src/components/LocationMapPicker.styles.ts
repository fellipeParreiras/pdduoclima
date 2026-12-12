import styled from 'styled-components';

export const LocationWrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

export const LocationInputRow = styled.div`
  display: flex;
  gap: 10px;
  align-items: stretch;

  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
    flex-direction: column;
  }
`;

export const SearchInputWrapper = styled.div`
  position: relative;
  flex: 1;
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

export const MapToolbar = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 14px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.borderDarkHairline};
`;

export const MapToolbarText = styled.span`
  font-size: 0.8125rem;
  color: ${({ theme }) => theme.colors.inkInverseMuted};
`;

export const MapExpandButton = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  font-size: 0.8125rem;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.accentCyan};
  background-color: rgba(56, 189, 248, 0.12);
  border: 1px solid rgba(56, 189, 248, 0.3);
  border-radius: ${({ theme }) => theme.radii.sm};
  white-space: nowrap;
  flex-shrink: 0;
  cursor: pointer;
  transition:
    background-color ${({ theme }) => theme.transitions.fast},
    border-color ${({ theme }) => theme.transitions.fast};

  &:hover {
    background-color: rgba(56, 189, 248, 0.22);
    border-color: ${({ theme }) => theme.colors.accentCyan};
  }
`;

export const MapViewportContainer = styled.div<{ $expanded: boolean }>`
  position: relative;
  width: 100%;
  height: ${({ $expanded }) => ($expanded ? '250px' : '96px')};
  transition: height 360ms cubic-bezier(0.16, 1, 0.3, 1);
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
