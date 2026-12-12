import { useEffect, useState } from 'react';

/**
 * Removes connected outer near-white background pixels via edge-seeded flood fill
 * so isolated studio portraits render with a clean transparent alpha channel.
 */
export function useTransparentCutout(sourceUrl: string): string {
  const [cutoutUrl, setCutoutUrl] = useState<string>(sourceUrl);

  useEffect(() => {
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = sourceUrl;

    img.onload = () => {
      if (cancelled) return;

      const width = img.naturalWidth;
      const height = img.naturalHeight;
      if (!width || !height) return;

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.drawImage(img, 0, 0);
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
          const lum = (data[offset] + data[offset + 1] + data[offset + 2]) / 3;
          if (lum > 205) {
            const factor = Math.max(0, Math.min(1, (242 - lum) / 37));
            data[offset + 3] = Math.round(data[offset + 3] * factor);
          }
        }
      }

      ctx.putImageData(imageData, 0, 0);

      try {
        const resultUrl = canvas.toDataURL('image/png');
        if (!cancelled) {
          setCutoutUrl(resultUrl);
        }
      } catch {
        // Retain original sourceUrl if canvas export is unavailable
      }
    };

    return () => {
      cancelled = true;
    };
  }, [sourceUrl]);

  return cutoutUrl;
}
