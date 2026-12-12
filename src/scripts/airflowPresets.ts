import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import { loadSlim } from '@tsparticles/slim';
import type { TesteAirflowIntensity } from '../types/landing';

let engineReadyPromise: Promise<void> | null = null;

export function ensureAirflowEngine(): Promise<void> {
  if (!engineReadyPromise) {
    engineReadyPromise = loadSlim(tsParticles);
  }
  return engineReadyPromise;
}

export function createHeroAirflowOptions(): ISourceOptions {
  return {
    fullScreen: { enable: false },
    fpsLimit: 60,
    detectRetina: true,
    background: {
      color: 'transparent',
    },
    interactivity: {
      detectsOn: 'window',
      events: {
        onHover: {
          enable: true,
          mode: 'repulse',
        },
        resize: {
          enable: true,
        },
      },
      modes: {
        repulse: {
          distance: 110,
          duration: 0.45,
          speed: 0.6,
        },
      },
    },
    particles: {
      number: {
        value: 46,
        density: {
          enable: true,
          width: 1200,
          height: 800,
        },
      },
      color: {
        value: ['#0284C7', '#38BDF8', '#7DD3FC', '#94A3B8'],
      },
      shape: {
        type: 'circle',
      },
      opacity: {
        value: { min: 0.14, max: 0.42 },
        animation: {
          enable: true,
          speed: 0.6,
          sync: false,
        },
      },
      size: {
        value: { min: 1.5, max: 4.5 },
      },
      links: {
        enable: true,
        distance: 150,
        color: '#0284C7',
        opacity: 0.1,
        width: 1,
      },
      move: {
        enable: true,
        direction: 'right',
        speed: { min: 0.7, max: 1.8 },
        straight: false,
        angle: {
          offset: 0,
          value: 18,
        },
        outModes: {
          default: 'out',
        },
      },
    },
  };
}

const INTENSITY_CONFIG: Record<
  TesteAirflowIntensity,
  { count: number; minSpeed: number; maxSpeed: number; linkOpacity: number }
> = {
  gentle: { count: 70, minSpeed: 1.4, maxSpeed: 3.0, linkOpacity: 0.14 },
  cooling: { count: 110, minSpeed: 2.6, maxSpeed: 5.4, linkOpacity: 0.2 },
  turbo: { count: 155, minSpeed: 4.2, maxSpeed: 8.2, linkOpacity: 0.26 },
};

export function createTesteAirflowOptions(
  intensity: TesteAirflowIntensity = 'cooling'
): ISourceOptions {
  const cfg = INTENSITY_CONFIG[intensity];

  return {
    fullScreen: { enable: false },
    fpsLimit: 60,
    detectRetina: true,
    background: {
      color: 'transparent',
    },
    interactivity: {
      detectsOn: 'window',
      events: {
        onHover: {
          enable: true,
          mode: ['grab', 'repulse'],
        },
        onClick: {
          enable: true,
          mode: 'push',
        },
        resize: {
          enable: true,
        },
      },
      modes: {
        grab: {
          distance: 170,
          links: {
            opacity: 0.45,
            color: '#7DD3FC',
          },
        },
        repulse: {
          distance: 120,
          duration: 0.4,
          speed: 1.1,
        },
        push: {
          quantity: 4,
        },
      },
    },
    particles: {
      number: {
        value: cfg.count,
        density: {
          enable: true,
          width: 1280,
          height: 800,
        },
      },
      color: {
        value: ['#E0F2FE', '#7DD3FC', '#38BDF8', '#0EA5E9', '#BAE6FD'],
      },
      shape: {
        type: 'circle',
      },
      opacity: {
        value: { min: 0.22, max: 0.78 },
        animation: {
          enable: true,
          speed: 1.1,
          sync: false,
        },
      },
      size: {
        value: { min: 1.5, max: 4.5 },
      },
      links: {
        enable: true,
        distance: 135,
        color: '#38BDF8',
        opacity: cfg.linkOpacity,
        width: 1,
      },
      move: {
        enable: true,
        direction: 'bottom-right',
        speed: { min: cfg.minSpeed, max: cfg.maxSpeed },
        straight: false,
        angle: {
          offset: 0,
          value: 14,
        },
        outModes: {
          default: 'out',
        },
      },
    },
  };
}
