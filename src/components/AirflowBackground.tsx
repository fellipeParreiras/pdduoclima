import { useEffect, useRef } from 'react';
import styled from 'styled-components';

const RasterCanvasWrapper = styled.div`
  position: absolute;
  inset: 0;
  z-index: 0;
  overflow: hidden;
  pointer-events: none;
  background: linear-gradient(180deg, #0b0e12 0%, #12161c 55%, #0d1015 100%);
`;

const RasterCanvas = styled.canvas`
  width: 100%;
  height: 100%;
  display: block;
`;

interface VectorSample {
  u: number;
  v: number;
}

interface TrailPoint {
  x: number;
  y: number;
}

interface FlowParticle {
  x: number;
  y: number;
  age: number;
  maxAge: number;
  speedScale: number;
  shade: number;
  trail: TrailPoint[];
  maxTrail: number;
}

/**
 * Grayscale raster-particle velocity-field layer inspired by Mapbox GL's
 * raster-particle-layer example. Each frame clears the canvas cleanly and draws
 * finite fading particle trails so no permanent ghost streaks remain.
 */
export function AirflowBackground({ mode: _mode = 'quote' }: { mode?: 'hero' | 'quote' }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const prefersReducedMotion = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let width = 1;
    let height = 1;
    let rafId = 0;

    // Random raster vector field grid
    const gridCols = 18;
    const gridRows = 12;
    const rawGrid: VectorSample[] = [];
    for (let r = 0; r < gridRows; r += 1) {
      for (let c = 0; c < gridCols; c += 1) {
        const angle =
          Math.sin(c * 0.62 + r * 0.37) * 0.85 +
          Math.cos(c * 0.28 - r * 0.71) * 0.65 +
          (Math.random() - 0.5) * 0.9;
        const magnitude = 0.55 + Math.random() * 0.9;
        rawGrid.push({
          u: Math.cos(angle) * magnitude,
          v: Math.sin(angle) * magnitude,
        });
      }
    }

    // Light smoothing pass over the random data points for cohesive flow
    const grid: VectorSample[] = rawGrid.map((_, idx) => {
      const r = Math.floor(idx / gridCols);
      const c = idx % gridCols;
      let sumU = 0;
      let sumV = 0;
      let count = 0;
      for (let dr = -1; dr <= 1; dr += 1) {
        for (let dc = -1; dc <= 1; dc += 1) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < gridRows && nc >= 0 && nc < gridCols) {
            const sample = rawGrid[nr * gridCols + nc];
            const weight = dr === 0 && dc === 0 ? 2 : 1;
            sumU += sample.u * weight;
            sumV += sample.v * weight;
            count += weight;
          }
        }
      }
      return { u: sumU / count, v: sumV / count };
    });

    const sampleVelocity = (px: number, py: number, time: number): VectorSample => {
      const gx = (px / width) * (gridCols - 1);
      const gy = (py / height) * (gridRows - 1);
      const c0 = Math.max(0, Math.min(gridCols - 2, Math.floor(gx)));
      const r0 = Math.max(0, Math.min(gridRows - 2, Math.floor(gy)));
      const tx = Math.max(0, Math.min(1, gx - c0));
      const ty = Math.max(0, Math.min(1, gy - r0));

      const s00 = grid[r0 * gridCols + c0];
      const s10 = grid[r0 * gridCols + c0 + 1];
      const s01 = grid[(r0 + 1) * gridCols + c0];
      const s11 = grid[(r0 + 1) * gridCols + c0 + 1];

      const topU = s00.u + (s10.u - s00.u) * tx;
      const botU = s01.u + (s11.u - s01.u) * tx;
      const topV = s00.v + (s10.v - s00.v) * tx;
      const botV = s01.v + (s11.v - s01.v) * tx;

      const u = topU + (botU - topU) * ty;
      const v = topV + (botV - topV) * ty;

      // Gentle, slow temporal drift
      const swirl = Math.sin(time * 0.00009 + gx * 0.4 + gy * 0.35) * 0.09;
      return {
        u: u * Math.cos(swirl) - v * Math.sin(swirl),
        v: u * Math.sin(swirl) + v * Math.cos(swirl),
      };
    };

    const spawnParticle = (): FlowParticle => {
      const x = Math.random() * width;
      const y = Math.random() * height;
      return {
        x,
        y,
        age: 0,
        maxAge: 130 + Math.floor(Math.random() * 180),
        speedScale: 0.6 + Math.random() * 0.55,
        shade: 135 + Math.floor(Math.random() * 95),
        trail: [{ x, y }],
        maxTrail: 28 + Math.floor(Math.random() * 24),
      };
    };

    let particles: FlowParticle[] = [];

    const resize = () => {
      const parent = canvas.parentElement;
      const rect = parent?.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect?.width ?? window.innerWidth));
      height = Math.max(1, Math.floor(rect?.height ?? window.innerHeight));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = Math.max(320, Math.min(680, Math.floor((width * height) / 2400)));
      particles = Array.from({ length: targetCount }, spawnParticle);
    };

    resize();
    window.addEventListener('resize', resize);

    const drawStaticField = () => {
      ctx.fillStyle = '#0d1015';
      ctx.fillRect(0, 0, width, height);
      ctx.lineWidth = 1;
      for (const p of particles) {
        let px = p.x;
        let py = p.y;
        ctx.beginPath();
        ctx.moveTo(px, py);
        for (let step = 0; step < 18; step += 1) {
          const vel = sampleVelocity(px, py, 0);
          px += vel.u * 2.2 * p.speedScale;
          py += vel.v * 2.2 * p.speedScale;
          ctx.lineTo(px, py);
        }
        ctx.strokeStyle = `rgba(${p.shade}, ${p.shade}, ${p.shade}, 0.2)`;
        ctx.stroke();
      }
    };

    if (prefersReducedMotion) {
      drawStaticField();
      return () => {
        window.removeEventListener('resize', resize);
      };
    }

    const animate = (time: number) => {
      // Clear fully each frame so trails cleanly disappear with zero ghosting
      ctx.fillStyle = '#0d1015';
      ctx.fillRect(0, 0, width, height);

      ctx.lineCap = 'round';
      ctx.lineWidth = 1.1;

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        const vel = sampleVelocity(p.x, p.y, time);

        p.x += vel.u * 0.55 * p.speedScale;
        p.y += vel.v * 0.55 * p.speedScale;
        p.age += 1;

        p.trail.push({ x: p.x, y: p.y });
        if (p.trail.length > p.maxTrail) {
          p.trail.shift();
        }

        const outOfBounds =
          p.x < -20 || p.x > width + 20 || p.y < -20 || p.y > height + 20;

        if (outOfBounds || p.age >= p.maxAge) {
          particles[i] = spawnParticle();
          continue;
        }

        const speed = Math.hypot(vel.u, vel.v);
        const lifeRatio = p.age / p.maxAge;
        const baseAlpha =
          Math.sin(lifeRatio * Math.PI) * Math.min(0.32, 0.1 + speed * 0.16);

        const len = p.trail.length;
        if (len < 2) continue;

        for (let t = 1; t < len; t += 1) {
          const prev = p.trail[t - 1];
          const curr = p.trail[t];
          const segRatio = t / (len - 1);
          const segAlpha = baseAlpha * segRatio * segRatio;

          if (segAlpha < 0.008) continue;

          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(curr.x, curr.y);
          ctx.strokeStyle = `rgba(${p.shade}, ${p.shade}, ${p.shade}, ${segAlpha.toFixed(3)})`;
          ctx.stroke();
        }
      }

      rafId = window.requestAnimationFrame(animate);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <RasterCanvasWrapper aria-hidden="true">
      <RasterCanvas ref={canvasRef} />
    </RasterCanvasWrapper>
  );
}
