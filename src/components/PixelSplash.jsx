import { useEffect, useRef } from 'react';

// Sample pixel coordinates from the exact MZ monogram geometry
function sampleMonogramPixels(size, step) {
  const off = document.createElement('canvas');
  off.width = size;
  off.height = size;
  const ctx = off.getContext('2d');
  if (!ctx) return [];

  const s = size / 120;
  ctx.scale(s, s);
  ctx.fillStyle = '#FFFFFF';

  // M path
  ctx.beginPath();
  ctx.moveTo(16, 92);
  ctx.lineTo(16, 28);
  ctx.lineTo(28.5, 28);
  ctx.lineTo(51, 62.5);
  ctx.lineTo(73.5, 28);
  ctx.lineTo(86, 28);
  ctx.lineTo(86, 54.5);
  ctx.lineTo(74.5, 54.5);
  ctx.lineTo(74.5, 46.2);
  ctx.lineTo(54.8, 76.2);
  ctx.lineTo(47.2, 76.2);
  ctx.lineTo(27.5, 46.2);
  ctx.lineTo(27.5, 92);
  ctx.closePath();
  ctx.fill();

  // Z bar + body
  ctx.fillRect(64, 53, 40, 3.2);
  ctx.beginPath();
  ctx.moveTo(64, 60);
  ctx.lineTo(104, 60);
  ctx.lineTo(104, 70.2);
  ctx.lineTo(79.8, 81.8);
  ctx.lineTo(104, 81.8);
  ctx.lineTo(104, 92);
  ctx.lineTo(62, 92);
  ctx.lineTo(62, 81.8);
  ctx.lineTo(86.2, 70.2);
  ctx.lineTo(64, 70.2);
  ctx.closePath();
  ctx.fill();

  const img = ctx.getImageData(0, 0, size, size).data;
  const pixels = [];
  const half = size / 2;

  for (let y = 0; y < size; y += step) {
    for (let x = 0; x < size; x += step) {
      const idx = (y * size + x) * 4 + 3;
      if (img[idx] > 120) {
        const angle = Math.atan2(y - half, x - half) + (Math.random() - 0.5) * 1.4;
        const dist = 42 + Math.random() * 115;
        pixels.push({
          tx: x,
          ty: y,
          sx: x + Math.cos(angle) * dist,
          sy: y + Math.sin(angle) * dist,
          delay: Math.random() * 0.24,
        });
      }
    }
  }
  return pixels;
}

export default function PixelSplash({ onAssembled }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const cssSize = 190;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = cssSize * dpr;
    canvas.height = cssSize * dpr;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const step = 5;
    const pixels = sampleMonogramPixels(cssSize, step);
    const assembleDuration = 950;
    const holdDuration = 220;
    const startTime = performance.now();
    let rafId = null;
    let finished = false;

    const easeOutExpo = (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -9 * t));

    const render = (now) => {
      const elapsed = now - startTime;
      const globalT = Math.min(1, elapsed / assembleDuration);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssSize, cssSize);

      const pixelSize = step - 1;

      for (let i = 0; i < pixels.length; i++) {
        const p = pixels[i];
        const localT = Math.max(0, Math.min(1, (globalT - p.delay) / (1 - p.delay)));
        const eased = easeOutExpo(localT);

        const x = p.sx + (p.tx - p.sx) * eased;
        const y = p.sy + (p.ty - p.sy) * eased;
        const alpha = Math.min(1, localT * 1.6);

        ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
        ctx.fillRect(x, y, pixelSize, pixelSize);
      }

      if (elapsed < assembleDuration + holdDuration) {
        rafId = requestAnimationFrame(render);
      } else if (!finished) {
        finished = true;
        onAssembled?.();
      }
    };

    rafId = requestAnimationFrame(render);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [onAssembled]);

  return (
    <canvas
      ref={canvasRef}
      className="pixel-splash-canvas"
      style={{ width: '190px', height: '190px' }}
      aria-hidden="true"
    />
  );
}
