import { useEffect, useRef } from 'react';
import styled from 'styled-components';

const AirflowWrapper = styled.div`
  position: absolute;
  inset: 0;
  z-index: 0;
  overflow: hidden;
  pointer-events: none;
  background: linear-gradient(180deg, #0b0e12 0%, #12161c 55%, #0d1015 100%);
`;

const AirflowCanvas = styled.canvas`
  width: 100%;
  height: 100%;
  display: block;
`;

interface WaveParticle {
  x: number;
  y: number;
  length: number;
  amplitude: number;
  phase: number;
  speed: number;
  alpha: number;
  tint: number;
}

/**
 * Quote-section background: plain canvas 2D particles, each one a short
 * wavy airflow streak ("ondinha de ar") drifting sideways — same visual
 * language as the hero plume, one stroke() per particle. Replaces the
 * old flow-field version (hundreds of particles, dozens of segments
 * each, DPR 2, never pausing), which was a major lag source.
 * Guards: ≤90 particles desktop / ≤50 mobile, DPR 1, ~30fps cap,
 * pauses off-screen and in hidden tabs, static frame under
 * prefers-reduced-motion.
 */
export function AirflowBackground({ mode: _mode = 'quote' }: { mode?: 'hero' | 'quote' }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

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

    const spawn = (anywhere: boolean): WaveParticle => ({
      x: anywhere ? Math.random() * width : -100,
      y: Math.random() * height,
      length: 46 + Math.random() * 52,
      amplitude: 2.5 + Math.random() * 3.5,
      phase: Math.random() * Math.PI * 2,
      speed: 14 + Math.random() * 26,
      alpha: 0.08 + Math.random() * 0.2,
      tint: Math.random(),
    });

    const targetParticleCount = () => {
      const byArea = Math.floor((width * height) / 26000);
      const cap = width <= 768 ? 50 : 90;
      return Math.max(28, Math.min(cap, byArea));
    };

    const resize = () => {
      const parent = canvas.parentElement;
      const rect = parent?.getBoundingClientRect();
      const nextWidth = Math.max(1, Math.floor(rect?.width ?? window.innerWidth));
      const nextHeight = Math.max(1, Math.floor(rect?.height ?? window.innerHeight));
      if (
        Math.abs(nextWidth - width) < 4 &&
        Math.abs(nextHeight - height) < 4 &&
        particles.length > 0
      ) {
        return;
      }
      width = nextWidth;
      height = nextHeight;
      canvas.width = width;
      canvas.height = height;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      const target = targetParticleCount();
      if (particles.length > target) {
        particles.length = target;
      } else {
        while (particles.length < target) particles.push(spawn(true));
      }
    };

    const drawParticle = (p: WaveParticle, time: number) => {
      const steps = 12;
      ctx.beginPath();
      for (let i = 0; i <= steps; i += 1) {
        const t = i / steps;
        const x = p.x + p.length * t;
        const y =
          p.y +
          Math.sin(t * Math.PI * 2 + p.phase + time * 0.0012) *
            p.amplitude *
            Math.sin(t * Math.PI);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      const r = Math.round(125 + p.tint * 100);
      const g = Math.round(211 + p.tint * 30);
      ctx.strokeStyle = `rgba(${r}, ${g}, 252, ${p.alpha.toFixed(3)})`;
      ctx.stroke();
    };

    const drawFrame = (time: number) => {
      ctx.fillStyle = '#0d1015';
      ctx.fillRect(0, 0, width, height);
      ctx.lineCap = 'round';
      ctx.lineWidth = 1.4;
      for (const p of particles) drawParticle(p, time);
    };

    const FRAME_INTERVAL_MS = 1000 / 30;
    const animate = (time: number) => {
      if (!running) return;
      rafId = window.requestAnimationFrame(animate);
      const elapsed = time - lastFrameTime;
      if (elapsed < FRAME_INTERVAL_MS) return;
      const delta = Math.min(elapsed / 1000, 0.1);
      lastFrameTime = time;
      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        p.x += p.speed * delta;
        p.y += Math.sin(time * 0.0004 + p.phase) * 3 * delta;
        if (p.x - p.length > width) particles[i] = spawn(false);
      }
      drawFrame(time);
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
        if (reducedMotionQuery?.matches) drawFrame(0);
      }
    };

    resize();
    if (reducedMotionQuery?.matches) drawFrame(0);

    let resizeTimer = 0;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        resize();
        if (reducedMotionQuery?.matches) drawFrame(0);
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

  return (
    <AirflowWrapper aria-hidden="true">
      <AirflowCanvas ref={canvasRef} />
    </AirflowWrapper>
  );
}
