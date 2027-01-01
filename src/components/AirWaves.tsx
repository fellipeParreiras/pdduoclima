import { useEffect, useRef } from 'react';
import styled from 'styled-components';

const WavesCanvas = styled.canvas`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
  pointer-events: none;
  z-index: 2;
`;

interface WaveParticle {
  /** Horizontal offset from the vent centre, -1..1. */
  seedX: number;
  /** Horizontal jitter at the landing point, -1..1. */
  seedEndX: number;
  progress: number;
  speed: number;
  phase: number;
  amplitude: number;
  alpha: number;
}

interface AirWavesProps {
  /** Where the airflow lands, as % of the stage width (service cards). */
  targetPercentX: number;
  active: boolean;
}

/**
 * Cold-air plume under the split unit: plain canvas 2D particles, each
 * drawn as one short wavy streak ("ondinha de ar") flowing from the vent
 * down toward the active service card. Replaces the old Three.js Points
 * dots. Guards: ~30fps cap, DPR capped (1.5 desktop / 1 mobile), fewer
 * particles on small screens, pauses off-screen and in hidden tabs, and
 * a static frame under prefers-reduced-motion.
 */
export function AirWaves({ targetPercentX, active }: AirWavesProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const targetRef = useRef(targetPercentX);
  const activeRef = useRef(active);
  targetRef.current = targetPercentX;
  activeRef.current = active;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const reducedMotionQuery = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    );

    let width = 1;
    let height = 1;
    let particles: WaveParticle[] = [];
    let rafId = 0;
    let running = false;
    let intersecting = true;
    let lastFrameTime = 0;
    let currentTargetX = targetRef.current;
    let currentAlpha = 0;

    const spawn = (randomProgress: boolean): WaveParticle => ({
      seedX: Math.random() * 2 - 1,
      seedEndX: Math.random() * 2 - 1,
      progress: randomProgress ? Math.random() : 0,
      speed: 0.32 + Math.random() * 0.3,
      phase: Math.random() * Math.PI * 2,
      amplitude: 4 + Math.random() * 6,
      alpha: 0.35 + Math.random() * 0.4,
    });

    const resize = () => {
      const parent = canvas.parentElement;
      const rect = parent?.getBoundingClientRect();
      const nextWidth = Math.max(1, Math.floor(rect?.width ?? window.innerWidth));
      const nextHeight = Math.max(1, Math.floor(rect?.height ?? 240));
      if (
        Math.abs(nextWidth - width) < 4 &&
        Math.abs(nextHeight - height) < 4 &&
        particles.length > 0
      ) {
        return;
      }
      width = nextWidth;
      height = nextHeight;
      const dpr = Math.min(
        window.devicePixelRatio || 1,
        width <= 1024 ? 1 : 1.5
      );
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const target = width <= 640 ? 14 : width <= 1024 ? 20 : 34;
      if (particles.length > target) {
        particles.length = target;
      } else {
        while (particles.length < target) particles.push(spawn(true));
      }
    };

    const drawParticle = (p: WaveParticle, globalAlpha: number) => {
      const tail = Math.max(0, p.progress - 0.16);
      const fade = Math.sin(Math.min(1, p.progress) * Math.PI);
      const alpha = p.alpha * fade * globalAlpha;
      if (alpha < 0.01) return;
      // Inlined path math: no per-point object allocations per frame.
      // Desktop: particle area top lowered (+64px from the original
      // origin); floorY below stays at 0.99 — span compresses from the
      // top, bottom limit unchanged, per owner feedback.
      const ventY =
        width <= 1024 ? height * 0.34 : height * 0.42 + 64;
      const startX = width / 2 + p.seedX * width * 0.27;
      const endX =
        (currentTargetX / 100) * width + p.seedEndX * width * 0.06;
      const floorY = height * 0.99;
      ctx.beginPath();
      const steps = 10;
      for (let i = 0; i <= steps; i += 1) {
        const t = tail + ((p.progress - tail) * i) / steps;
        const sway = Math.sin(t * Math.PI * 3 + p.phase) * p.amplitude * t;
        const x = startX + (endX - startX) * t + sway;
        const y = ventY + (floorY - ventY) * t;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = `rgba(56, 189, 248, ${alpha.toFixed(3)})`;
      ctx.stroke();
    };

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.lineCap = 'round';
      ctx.lineWidth = 2;
      for (const p of particles) drawParticle(p, currentAlpha);
    };

    const drawStatic = () => {
      currentTargetX = targetRef.current;
      currentAlpha = activeRef.current ? 0.8 : 0.35;
      drawFrame();
    };

    const animate = (time: number) => {
      if (!running) return;
      rafId = window.requestAnimationFrame(animate);
      const elapsed = time - lastFrameTime;
      // Phones: 15fps (measured hero budget, see AirConditioner3D).
      const frameIntervalMs = width <= 640 ? 1000 / 15 : 1000 / 30;
      if (elapsed < frameIntervalMs) return;
      const delta = Math.min(elapsed / 1000, 0.1);
      lastFrameTime = time;

      // Ease the landing point and plume opacity toward the active card.
      const ease = 1 - Math.exp(-delta * 6);
      currentTargetX += (targetRef.current - currentTargetX) * ease;
      currentAlpha += ((activeRef.current ? 1 : 0.45) - currentAlpha) * ease;

      for (let i = 0; i < particles.length; i += 1) {
        particles[i].progress += particles[i].speed * delta;
        if (particles[i].progress > 1) particles[i] = spawn(false);
      }
      drawFrame();
    };

    const shouldRun = () =>
      intersecting && !document.hidden && !reducedMotionQuery?.matches;

    const syncRunning = () => {
      if (shouldRun() && !running) {
        running = true;
        lastFrameTime = performance.now();
        rafId = window.requestAnimationFrame(animate);
      } else if (!shouldRun() && running) {
        running = false;
        window.cancelAnimationFrame(rafId);
        if (reducedMotionQuery?.matches) drawStatic();
      }
    };

    resize();
    if (reducedMotionQuery?.matches) drawStatic();

    let resizeTimer = 0;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        resize();
        if (reducedMotionQuery?.matches) drawStatic();
      }, 150);
    };
    window.addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', syncRunning);
    reducedMotionQuery?.addEventListener?.('change', syncRunning);

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined' && canvas.parentElement) {
      observer = new IntersectionObserver(
        (entries) => {
          intersecting = entries.some((entry) => entry.isIntersecting);
          syncRunning();
        },
        { threshold: 0 }
      );
      observer.observe(canvas.parentElement);
    }

    syncRunning();

    return () => {
      running = false;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(resizeTimer);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', syncRunning);
      reducedMotionQuery?.removeEventListener?.('change', syncRunning);
      observer?.disconnect();
    };
  }, []);

  return <WavesCanvas ref={canvasRef} aria-hidden="true" />;
}
