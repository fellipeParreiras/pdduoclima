import { useEffect, useState } from 'react';

export interface TransparentCutoutOptions {
  /** Skip processing entirely (e.g. the portrait variant not on screen). */
  enabled?: boolean;
  /**
   * Longest side, in pixels, of the processed bitmap. The source photos are
   * 1024x1536; processing at full resolution made the flood fill walk ~1.6M
   * pixels on the main thread and produced a ~2.2MB base64 PNG in the DOM.
   * Capping the size keeps the visual result (the portrait is displayed at
   * most ~880px tall) at a fraction of the cost.
   */
  maxDimension?: number;
}

/** Processed cutouts, reused across mounts/resizes instead of recomputed. */
const cutoutCache = new Map<string, string>();

/**
 * Removes connected outer near-white background pixels via edge-seeded flood
 * fill so isolated studio portraits render with a clean transparent alpha
 * channel. Runs at capped resolution, during idle time, and exports a Blob
 * URL (no multi-megabyte data URL string in the DOM).
 */
export function useTransparentCutout(
  sourceUrl: string,
  { enabled = true, maxDimension = 1024 }: TransparentCutoutOptions = {}
): string {
  const cacheKey = `${sourceUrl}@${maxDimension}`;
  const [cutoutUrl, setCutoutUrl] = useState<string>(
    () => cutoutCache.get(cacheKey) ?? sourceUrl
  );

  useEffect(() => {
    if (!enabled) return undefined;

    const cached = cutoutCache.get(cacheKey);
    if (cached) {
      setCutoutUrl(cached);
      return undefined;
    }

    let cancelled = false;
    let idleId: number | null = null;
    let timeoutId: number | null = null;

    const process = () => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.decoding = 'async';
      img.src = sourceUrl;

      img.onload = () => {
        if (cancelled) return;

        const naturalWidth = img.naturalWidth;
        const naturalHeight = img.naturalHeight;
        if (!naturalWidth || !naturalHeight) return;

        const scale = Math.min(
          1,
          maxDimension / Math.max(naturalWidth, naturalHeight)
        );
        const width = Math.max(1, Math.round(naturalWidth * scale));
        const height = Math.max(1, Math.round(naturalHeight * scale));

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) return;

        ctx.drawImage(img, 0, 0, width, height);
        const imageData = ctx.getImageData(0, 0, width, height);
        const data = imageData.data;
        const totalPixels = width * height;
        const visited = new Uint8Array(totalPixels);
        const queue = new Int32Array(totalPixels);

        const isNearWhite = (idx: number): boolean => {
          const offset = idx * 4;
          const r = data[offset];
          const g = data[offset + 1];
          const b = data[offset + 2];
          const minChannel = Math.min(r, g, b);
          const maxChannel = Math.max(r, g, b);
          return minChannel >= 232 && maxChannel - minChannel <= 20;
        };

        let head = 0;
        let tail = 0;

        const enqueue = (idx: number) => {
          if (visited[idx]) return;
          if (!isNearWhite(idx)) return;
          visited[idx] = 1;
          queue[tail++] = idx;
        };

        for (let x = 0; x < width; x++) {
          enqueue(x);
          enqueue((height - 1) * width + x);
        }
        for (let y = 0; y < height; y++) {
          enqueue(y * width);
          enqueue(y * width + (width - 1));
        }

        while (head < tail) {
          const current = queue[head++];
          const offset = current * 4;
          data[offset + 3] = 0;

          const cx = current % width;
          const cy = (current - cx) / width;

          if (cx > 0) enqueue(current - 1);
          if (cx < width - 1) enqueue(current + 1);
          if (cy > 0) enqueue(current - width);
          if (cy < height - 1) enqueue(current + width);
        }

        // Soften 1px silhouette fringe against adjacent transparent pixels
        for (let y = 1; y < height - 1; y++) {
          for (let x = 1; x < width - 1; x++) {
            const idx = y * width + x;
            if (visited[idx]) continue;

            const hasTransparentNeighbor =
              visited[idx - 1] ||
              visited[idx + 1] ||
              visited[idx - width] ||
              visited[idx + width];

            if (!hasTransparentNeighbor) continue;

            const offset = idx * 4;
            const lum =
              (data[offset] + data[offset + 1] + data[offset + 2]) / 3;
            if (lum > 205) {
              const factor = Math.max(0, Math.min(1, (242 - lum) / 37));
              data[offset + 3] = Math.round(data[offset + 3] * factor);
            }
          }
        }

        ctx.putImageData(imageData, 0, 0);

        canvas.toBlob((blob) => {
          if (cancelled || !blob) return;
          const resultUrl = URL.createObjectURL(blob);
          cutoutCache.set(cacheKey, resultUrl);
          setCutoutUrl(resultUrl);
        }, 'image/png');
      };
    };

    // Defer the pixel work until the browser is idle so first paint and
    // scrolling are never blocked by it.
    if (typeof window.requestIdleCallback === 'function') {
      idleId = window.requestIdleCallback(process, { timeout: 1500 });
    } else {
      timeoutId = window.setTimeout(process, 200);
    }

    return () => {
      cancelled = true;
      if (idleId !== null && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleId);
      }
      if (timeoutId !== null) {
        window.clearTimeout(timeoutId);
      }
    };
  }, [sourceUrl, enabled, maxDimension, cacheKey]);

  return cutoutUrl;
}
