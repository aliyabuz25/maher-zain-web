import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { LANGUAGES } from '../data/translations';

// Razor-sharp geometric circular flags optimized for 28–34px medallions
function FlagSvg({ code }) {
  if (code === 'ar') {
    // Crisp geometric Pan-Arab / UAE flag (clean flat bars at any small size)
    return (
      <svg viewBox="0 0 36 36" className="lang-flag-svg" aria-hidden="true">
        <rect x="0" y="0" width="36" height="12" fill="#00732F" />
        <rect x="0" y="12" width="36" height="12" fill="#FFFFFF" />
        <rect x="0" y="24" width="36" height="12" fill="#18181B" />
        <rect x="0" y="0" width="11" height="36" fill="#CE1126" />
      </svg>
    );
  }

  if (code === 'tr') {
    return (
      <svg viewBox="0 0 36 36" className="lang-flag-svg" aria-hidden="true">
        <rect width="36" height="36" fill="#E30A17" />
        <circle cx="15.4" cy="18" r="6.4" fill="#FFFFFF" />
        <circle cx="17.1" cy="18" r="5.1" fill="#E30A17" />
        <polygon
          points="23.4,15 24.4,17.2 26.8,17.3 24.9,18.9 25.5,21.2 23.4,19.9 21.3,21.2 22,18.9 20.1,17.3 22.5,17.2"
          fill="#FFFFFF"
        />
      </svg>
    );
  }

  if (code === 'en') {
    return (
      <svg viewBox="0 0 36 36" className="lang-flag-svg" aria-hidden="true">
        <rect width="36" height="36" fill="#012169" />
        <path d="M0 0L36 36M36 0L0 36" stroke="#FFFFFF" strokeWidth="6" />
        <path d="M0 0L36 36M36 0L0 36" stroke="#C8102E" strokeWidth="3" />
        <path d="M18 0V36M0 18H36" stroke="#FFFFFF" strokeWidth="8.2" />
        <path d="M18 0V36M0 18H36" stroke="#C8102E" strokeWidth="4.6" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 36 36" className="lang-flag-svg" aria-hidden="true">
      <rect width="36" height="12" y="0" fill="#18181B" />
      <rect width="36" height="12" y="12" fill="#DD0000" />
      <rect width="36" height="12" y="24" fill="#FFCE00" />
    </svg>
  );
}

const FLAG_INDICES = [3, 6, 9];
const TOTAL_POINTS = 10;
const SEGMENT_LENGTH = 16.5; // 3 * 16.5 = 49.5px poised vertical rhythm
const GRAVITY = 0.56;
const DAMPING = 0.968;
const CONSTRAINT_ITERS = 12;

export default function LanguagePicker({ lang, onChangeLang, visible }) {
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);

  const rootRef = useRef(null);
  const svgPathRef = useRef(null);
  const flagBtnRefs = useRef([]);
  const rafRef = useRef(null);
  const pointsRef = useRef([]);
  const draggingIdxRef = useRef(null);
  const dragMovedRef = useRef(false);
  const pointerLocalRef = useRef({ x: 0, y: 0, vx: 0, vy: 0, inside: false });
  const closingProgressRef = useRef(0);
  const closingRef = useRef(false);
  const settleFramesRef = useRef(0);

  const activeLangObj = useMemo(
    () => LANGUAGES.find((l) => l.code === lang) || LANGUAGES[0],
    [lang]
  );

  const otherLangs = useMemo(
    () => LANGUAGES.filter((l) => l.code !== lang),
    [lang]
  );

  const runSimulationFrame = useCallback(() => {
    const pts = pointsRef.current;
    if (!pts.length) {
      rafRef.current = null;
      return;
    }

    const isClosing = closingRef.current;
    if (isClosing) {
      closingProgressRef.current = Math.min(1, closingProgressRef.current + 0.1);
    }

    const activeSegLen = isClosing
      ? SEGMENT_LENGTH * (1 - closingProgressRef.current * 0.94)
      : SEGMENT_LENGTH;

    let kinetic = 0;

    for (let i = 1; i < pts.length; i++) {
      const p = pts[i];
      if (draggingIdxRef.current === i && !isClosing) {
        p.x += (pointerLocalRef.current.x - p.x) * 0.42;
        p.y += (pointerLocalRef.current.y - p.y) * 0.42;
        p.ox = p.x - pointerLocalRef.current.vx * 0.3;
        p.oy = p.y - pointerLocalRef.current.vy * 0.3;
        kinetic += 10;
        continue;
      }

      const vx = (p.x - p.ox) * DAMPING;
      const vy = (p.y - p.oy) * DAMPING;
      p.ox = p.x;
      p.oy = p.y;

      // Gentle restoring pull toward plumb center (x=0) so chain always settles cleanly straight
      const plumbRestore = !isClosing ? -p.x * 0.0045 : 0;
      const gForce = isClosing ? -0.95 : GRAVITY;
      p.x += vx + plumbRestore;
      p.y += vy + gForce;

      if (pointerLocalRef.current.inside && !isClosing && draggingIdxRef.current === null) {
        const dx = p.x - pointerLocalRef.current.x;
        const dy = p.y - pointerLocalRef.current.y;
        const distSq = dx * dx + dy * dy;
        if (distSq < 1400 && distSq > 4) {
          const factor = (1 - Math.sqrt(distSq) / 38) * 0.18;
          p.x += pointerLocalRef.current.vx * factor;
          p.y += pointerLocalRef.current.vy * factor * 0.25;
          kinetic += 4;
        }
      }

      kinetic += Math.abs(vx) + Math.abs(vy) + Math.abs(p.x) * 0.04;
    }

    for (let iter = 0; iter < CONSTRAINT_ITERS; iter++) {
      pts[0].x = 0;
      pts[0].y = 0;

      for (let i = 0; i < pts.length - 1; i++) {
        const p1 = pts[i];
        const p2 = pts[i + 1];
        const dx = p2.x - p1.x;
        const dy = p2.y - p1.y;
        const dist = Math.hypot(dx, dy) || 0.0001;
        const diff = (dist - activeSegLen) / dist;

        if (p1.pinned) {
          p2.x -= dx * diff;
          p2.y -= dy * diff;
        } else {
          const totalMass = p1.mass + p2.mass;
          const w1 = p2.mass / totalMass;
          const w2 = p1.mass / totalMass;
          p1.x += dx * diff * w1;
          p1.y += dy * diff * w1;
          p2.x -= dx * diff * w2;
          p2.y -= dy * diff * w2;
        }
      }

      for (let i = 1; i < pts.length; i++) {
        if (pts[i].x > 16) pts[i].x = 16;
        if (pts[i].x < -64) pts[i].x = -64;
      }
    }

    if (svgPathRef.current) {
      const ox = 110;
      const oy = 18;
      let d = `M ${ox + pts[0].x} ${oy + pts[0].y}`;
      for (let i = 1; i < pts.length - 1; i++) {
        const mx = (pts[i].x + pts[i + 1].x) * 0.5;
        const my = (pts[i].y + pts[i + 1].y) * 0.5;
        d += ` Q ${ox + pts[i].x} ${oy + pts[i].y} ${ox + mx} ${oy + my}`;
      }
      const last = pts[pts.length - 1];
      d += ` L ${ox + last.x} ${oy + last.y}`;
      svgPathRef.current.setAttribute('d', d);
    }

    FLAG_INDICES.forEach((ptIdx, flagIdx) => {
      const el = flagBtnRefs.current[flagIdx];
      if (!el) return;
      const p = pts[ptIdx];
      const prev = pts[ptIdx - 1];
      const angleRad = Math.atan2(p.x - prev.x, p.y - prev.y);
      const angleDeg = Math.max(-24, Math.min(24, -(angleRad * 180) / Math.PI));
      const scale = isClosing ? Math.max(0.25, 1 - closingProgressRef.current) : 1;
      const opacity = isClosing ? Math.max(0, 1 - closingProgressRef.current * 1.15) : 1;

      el.style.transform = `translate3d(${p.x.toFixed(2)}px, ${p.y.toFixed(2)}px, 0) translate(-50%, -50%) rotate(${angleDeg.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
      el.style.opacity = opacity.toFixed(3);
    });

    if (isClosing && closingProgressRef.current >= 1) {
      closingRef.current = false;
      setClosing(false);
      setOpen(false);
      rafRef.current = null;
      return;
    }

    if (!isClosing && draggingIdxRef.current === null && kinetic < 0.05) {
      settleFramesRef.current += 1;
      if (settleFramesRef.current > 24) {
        // Snap cleanly to exact vertical plumb alignment at rest
        pts.forEach((p, idx) => {
          p.x = 0;
          p.ox = 0;
          p.y = idx * SEGMENT_LENGTH;
          p.oy = p.y;
        });
        if (svgPathRef.current) {
          svgPathRef.current.setAttribute(
            'd',
            `M 110 18 L 110 ${18 + (TOTAL_POINTS - 1) * SEGMENT_LENGTH}`
          );
        }
        FLAG_INDICES.forEach((ptIdx, flagIdx) => {
          const el = flagBtnRefs.current[flagIdx];
          if (el) {
            el.style.transform = `translate3d(0px, ${ptIdx * SEGMENT_LENGTH}px, 0) translate(-50%, -50%) rotate(0deg) scale(1)`;
          }
        });
        rafRef.current = null;
        return;
      }
    } else {
      settleFramesRef.current = 0;
    }

    rafRef.current = requestAnimationFrame(runSimulationFrame);
  }, []);

  const wakeSimulation = useCallback(() => {
    settleFramesRef.current = 0;
    if (!rafRef.current) {
      rafRef.current = requestAnimationFrame(runSimulationFrame);
    }
  }, [runSimulationFrame]);

  const initChain = () => {
    const pts = [];
    // Single cohesive gentle pendulum sway to the left on release, then settles straight
    for (let i = 0; i < TOTAL_POINTS; i++) {
      const sway = i === 0 ? 0 : -0.32 * i;
      const y0 = i * 3;
      pts.push({
        x: sway * 0.4,
        y: y0,
        ox: sway * 0.4 - sway,
        oy: y0 - (i === 0 ? 0 : 0.3 + i * 0.12),
        pinned: i === 0,
        mass: FLAG_INDICES.includes(i) ? 2.6 : 0.65,
      });
    }
    pointsRef.current = pts;
  };

  const triggerClose = useCallback(() => {
    if (!open || closingRef.current) return;
    closingRef.current = true;
    setClosing(true);
    closingProgressRef.current = 0;
    wakeSimulation();
  }, [open, wakeSimulation]);

  const handleToggle = () => {
    if (open && !closingRef.current) {
      triggerClose();
    } else {
      closingRef.current = false;
      setClosing(false);
      initChain();
      setOpen(true);
    }
  };

  useEffect(() => {
    if (!open) return;
    wakeSimulation();

    const onKeyDown = (e) => {
      if (e.key === 'Escape') triggerClose();
    };
    const onPointerDown = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        triggerClose();
      }
    };
    const onPointerMove = (e) => {
      if (!rootRef.current) return;
      const rect = rootRef.current.getBoundingClientRect();
      const anchorX = rect.left + rect.width / 2;
      const anchorY = rect.top + rect.height / 2;
      const lx = e.clientX - anchorX;
      const ly = e.clientY - anchorY;

      pointerLocalRef.current.vx = Math.max(-10, Math.min(10, lx - pointerLocalRef.current.x));
      pointerLocalRef.current.vy = Math.max(-10, Math.min(10, ly - pointerLocalRef.current.y));
      pointerLocalRef.current.x = lx;
      pointerLocalRef.current.y = ly;

      const inside = lx > -90 && lx < 48 && ly > -18 && ly < 210;
      pointerLocalRef.current.inside = inside;

      if (inside || draggingIdxRef.current !== null) {
        wakeSimulation();
      }
      if (
        draggingIdxRef.current !== null &&
        Math.hypot(pointerLocalRef.current.vx, pointerLocalRef.current.vy) > 2.5
      ) {
        dragMovedRef.current = true;
      }
    };
    const onPointerUp = () => {
      if (draggingIdxRef.current !== null) {
        draggingIdxRef.current = null;
        wakeSimulation();
        setTimeout(() => {
          dragMovedRef.current = false;
        }, 40);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [open, triggerClose, wakeSimulation]);

  const handleSelectLang = (code) => {
    if (dragMovedRef.current) return;
    onChangeLang(code);
    triggerClose();
  };

  return (
    <div
      ref={rootRef}
      className={`lang-picker-root${visible ? ' is-visible' : ''}${open ? ' is-open' : ''}`}
      dir="ltr"
    >
      <button
        type="button"
        className={`lang-trigger-btn${open && !closing ? ' is-active' : ''}`}
        onClick={handleToggle}
        aria-label={`Language — ${activeLangObj.label}`}
        aria-expanded={open}
        title={activeLangObj.label}
      >
        <span className="lang-flag-inner">
          <FlagSvg code={activeLangObj.code} />
        </span>
      </button>

      {open && (
        <div className="lang-ragdoll-stage" aria-label="Languages">
          <svg
            className="lang-rope-svg"
            viewBox="0 0 150 220"
            width="150"
            height="220"
            aria-hidden="true"
          >
            <path
              ref={svgPathRef}
              className="lang-rope-path"
              d="M 110 18 L 110 18"
            />
          </svg>

          {otherLangs.map((item, idx) => (
            <button
              key={item.code}
              ref={(el) => {
                flagBtnRefs.current[idx] = el;
              }}
              type="button"
              className="lang-drop-btn"
              aria-label={item.label}
              title={item.label}
              onPointerDown={(e) => {
                e.stopPropagation();
                draggingIdxRef.current = FLAG_INDICES[idx];
                dragMovedRef.current = false;
                wakeSimulation();
              }}
              onClick={(e) => {
                e.stopPropagation();
                handleSelectLang(item.code);
              }}
            >
              <span className="lang-drop-code">{item.short}</span>
              <span className="lang-flag-inner">
                <FlagSvg code={item.code} />
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
