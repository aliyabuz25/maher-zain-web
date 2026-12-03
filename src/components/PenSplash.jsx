import { useEffect, useRef } from 'react';
import gsap from 'gsap';

// Isolated continuous stroke masks per glyph so adjacent strokes never bleed prematurely
const MASK_M = 'M 22 94 L 22 27 L 51 69 L 80 27 L 80 56';
const MASK_BAR = 'M 62 54.6 L 106 54.6';
const MASK_Z = 'M 62 65 L 105 65 L 63 87 L 106 87';

export default function PenSplash({ onWritten }) {
  const mRef = useRef(null);
  const barRef = useRef(null);
  const zRef = useRef(null);

  useEffect(() => {
    const mPath = mRef.current;
    const barPath = barRef.current;
    const zPath = zRef.current;
    if (!mPath || !barPath || !zPath) return;

    const paths = [mPath, barPath, zPath];
    const lengths = paths.map((p) => p.getTotalLength());

    paths.forEach((p, idx) => {
      p.style.strokeDasharray = `${lengths[idx]}`;
      p.style.strokeDashoffset = `${lengths[idx]}`;
    });

    const tl = gsap.timeline({
      onComplete: () => {
        onWritten?.();
      },
    });

    tl.to(mPath, {
      strokeDashoffset: 0,
      duration: 0.72,
      ease: 'power2.inOut',
    })
      .to(
        barPath,
        {
          strokeDashoffset: 0,
          duration: 0.22,
          ease: 'power2.out',
        },
        '-=0.08'
      )
      .to(
        zPath,
        {
          strokeDashoffset: 0,
          duration: 0.56,
          ease: 'power2.inOut',
        },
        '-=0.06'
      )
      .to({}, { duration: 0.14 });

    return () => {
      tl.kill();
    };
  }, [onWritten]);

  return (
    <svg
      viewBox="0 0 120 120"
      width="190"
      height="190"
      fill="none"
      className="pen-splash-svg"
      aria-hidden="true"
    >
      <defs>
        <mask id="mz-mask-m" maskUnits="userSpaceOnUse">
          <rect width="120" height="120" fill="black" />
          <path
            ref={mRef}
            d={MASK_M}
            stroke="white"
            strokeWidth="18"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </mask>
        <mask id="mz-mask-bar" maskUnits="userSpaceOnUse">
          <rect width="120" height="120" fill="black" />
          <path
            ref={barRef}
            d={MASK_BAR}
            stroke="white"
            strokeWidth="8"
            strokeLinecap="round"
          />
        </mask>
        <mask id="mz-mask-z" maskUnits="userSpaceOnUse">
          <rect width="120" height="120" fill="black" />
          <path
            ref={zRef}
            d={MASK_Z}
            stroke="white"
            strokeWidth="18"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </mask>
      </defs>

      {/* Exact MZ vector logo revealed stroke-by-stroke through isolated ink masks */}
      <path
        d="M16 92V28h12.5l22.5 34.5L73.5 28H86v26.5H74.5V46.2L54.8 76.2h-7.6L27.5 46.2V92H16Z"
        fill="#FFFFFF"
        mask="url(#mz-mask-m)"
      />
      <rect
        x="64"
        y="53"
        width="40"
        height="3.2"
        fill="#FFFFFF"
        opacity="0.92"
        mask="url(#mz-mask-bar)"
      />
      <path
        d="M64 60h40v10.2L79.8 81.8H104V92H62v-10.2l24.2-11.6H64V60Z"
        fill="#FFFFFF"
        mask="url(#mz-mask-z)"
      />
    </svg>
  );
}
