import { useState, type MouseEvent } from 'react';
import { LOGO_IMAGE_URL, scrollToSection } from '../scripts';
import {
  FloatingLogoLink,
  LogoFallbackText,
  LogoImage,
} from './BrandLogo.styles';

export function BrandLogo() {
  const [imageMissing, setImageMissing] = useState(false);

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    scrollToSection('hero');
  };

  return (
    <FloatingLogoLink
      href="#hero"
      aria-label="PDDuoClima — Back to top"
      onClick={handleClick}
    >
      {imageMissing ? (
        <LogoFallbackText>
          PD<strong>DuoClima</strong>
        </LogoFallbackText>
      ) : (
        <LogoImage
          src={LOGO_IMAGE_URL}
          alt="PDDuoClima logo"
          referrerPolicy="no-referrer"
          onError={() => setImageMissing(true)}
        />
      )}
    </FloatingLogoLink>
  );
}
