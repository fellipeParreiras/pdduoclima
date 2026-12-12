import { useEffect, useId, useRef } from 'react';
import { tsParticles, type Container, type ISourceOptions } from '@tsparticles/engine';
import {
  createHeroAirflowOptions,
  createTesteAirflowOptions,
  ensureAirflowEngine,
} from '../scripts/airflowPresets';
import type { AirflowPresetMode, TesteAirflowIntensity } from '../types/landing';
import { BackgroundWrapper, ParticlesHost } from './AirflowBackground.styles';

interface AirflowBackgroundProps {
  mode: AirflowPresetMode;
  intensity?: TesteAirflowIntensity;
}

export function AirflowBackground({
  mode,
  intensity = 'cooling',
}: AirflowBackgroundProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const rawId = useId();
  const containerId = `airflow-bg-${mode}-${rawId.replace(/:/g, '')}`;

  useEffect(() => {
    let active = true;
    let particleContainer: Container | undefined;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReducedMotion || !hostRef.current) {
      return undefined;
    }

    const options: ISourceOptions =
      mode === 'hero'
        ? createHeroAirflowOptions()
        : createTesteAirflowOptions(intensity);

    ensureAirflowEngine()
      .then(() => {
        if (!active || !hostRef.current) return undefined;
        return tsParticles.load({
          id: containerId,
          element: hostRef.current,
          options,
        });
      })
      .then((container) => {
        if (!active) {
          container?.destroy();
          return;
        }
        particleContainer = container;
      })
      .catch(() => {
        // Fallback gradient surface remains visible if WebGL/Canvas initialization is interrupted
      });

    return () => {
      active = false;
      particleContainer?.destroy();
    };
  }, [containerId, mode, intensity]);

  return (
    <BackgroundWrapper $mode={mode} aria-hidden="true">
      <ParticlesHost ref={hostRef} />
    </BackgroundWrapper>
  );
}
