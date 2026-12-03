import { useEffect, useRef } from 'react';

export default function CustomCursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);

  useEffect(() => {
    if (!window.matchMedia('(min-width: 769px)').matches) return;

    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;

    let mx = -100;
    let my = -100;
    let rx = -100;
    let ry = -100;
    let rafId = null;
    let shown = false;

    const tick = () => {
      rx += (mx - rx) * 0.24;
      ry += (my - ry) * 0.24;

      dot.style.transform = `translate3d(${mx}px, ${my}px, 0) translate(-50%, -50%)`;
      ring.style.transform = `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0) translate(-50%, -50%)`;

      if (Math.abs(mx - rx) > 0.25 || Math.abs(my - ry) > 0.25) {
        rafId = requestAnimationFrame(tick);
      } else {
        ring.style.transform = `translate3d(${mx}px, ${my}px, 0) translate(-50%, -50%)`;
        rafId = null;
      }
    };

    const handleMove = (e) => {
      mx = e.clientX;
      my = e.clientY;
      if (!shown) {
        shown = true;
        rx = mx;
        ry = my;
        dot.style.opacity = '1';
        ring.style.opacity = '1';
      }
      if (!rafId) {
        rafId = requestAnimationFrame(tick);
      }

      const interactive = Boolean(
        e.target?.closest?.(
          'a, button, [role="button"], input, textarea, select, .music-box, .media-grid-card, .logo.docked'
        )
      );
      dot.classList.toggle('hover', interactive);
      ring.classList.toggle('hover', interactive);
    };

    const handleLeave = () => {
      shown = false;
      dot.style.opacity = '0';
      ring.style.opacity = '0';
    };

    window.addEventListener('mousemove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <>
      <div ref={dotRef} className="custom-cursor-dot" style={{ opacity: 0 }} aria-hidden="true" />
      <div ref={ringRef} className="custom-cursor-ring" style={{ opacity: 0 }} aria-hidden="true" />
    </>
  );
}
