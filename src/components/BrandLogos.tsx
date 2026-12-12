import { useState } from 'react';
import styled from 'styled-components';

export type HeroBrandKey =
  | 'LG'
  | 'Samsung'
  | 'Midea'
  | 'Daikin'
  | 'Gree'
  | 'Elgin'
  | 'Fujitsu'
  | 'Philco'
  | 'TCL';

export const HERO_MARQUEE_BRANDS: HeroBrandKey[] = [
  'LG',
  'Samsung',
  'Midea',
  'Daikin',
  'Gree',
  'Elgin',
  'Fujitsu',
  'Philco',
  'TCL',
];

export const QUICK_SELECT_BRANDS: Array<{
  brand: Extract<HeroBrandKey, 'LG' | 'Samsung' | 'Elgin' | 'Midea'>;
  label: string;
}> = [
  { brand: 'LG', label: 'LG' },
  { brand: 'Samsung', label: 'Samsung' },
  { brand: 'Elgin', label: 'Elgin' },
  { brand: 'Midea', label: 'Midea' },
];

const BRAND_FILE_SLUGS: Record<HeroBrandKey, string> = {
  LG: 'lg',
  Samsung: 'samsung',
  Midea: 'midea',
  Daikin: 'daikin',
  Gree: 'gree',
  Elgin: 'elgin',
  Fujitsu: 'fujitsu',
  Philco: 'philco',
  TCL: 'tcl',
};

const LogoImg = styled.img<{ $compact?: boolean }>`
  height: ${({ $compact }) => ($compact ? '24px' : '28px')};
  width: auto;
  max-width: 100%;
  object-fit: contain;
  flex-shrink: 0;
  display: block;
`;

const FallbackBrandText = styled.span`
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: 0.875rem;
  font-weight: 700;
  letter-spacing: -0.01em;
  line-height: 1;
  white-space: nowrap;
`;

export function BrandEmblem({
  brand,
  compact = false,
}: {
  brand: HeroBrandKey;
  compact?: boolean;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  if (imgFailed) {
    return <FallbackBrandText>{brand}</FallbackBrandText>;
  }

  const slug = BRAND_FILE_SLUGS[brand];
  return (
    <LogoImg
      $compact={compact}
      src={`/companies/${slug}.svg`}
      alt={brand}
      referrerPolicy="no-referrer"
      onError={() => setImgFailed(true)}
    />
  );
}
