import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import LazyGhostImage from './LazyGhostImage';

const EASE = [0.22, 1, 0.36, 1];

export default function BiographyView({ t, isRtl }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const timeline = t.bio.timeline;
  const activeEntry = timeline[activeIndex] || timeline[0];

  // Quietly prefetch next era backdrop so year switching feels instantaneous
  useEffect(() => {
    const nextEntry = timeline[(activeIndex + 1) % timeline.length];
    if (nextEntry?.backdrop) {
      const pre = new Image();
      pre.src = nextEntry.backdrop;
    }
  }, [activeIndex, timeline]);

  return (
    <div
      className={`bio-view${isRtl ? ' is-rtl' : ''}`}
      role="region"
      aria-label={t.bio.heading}
      dir={isRtl ? 'rtl' : 'ltr'}
    >
      <LazyGhostImage
        key={activeEntry.backdrop}
        src={activeEntry.backdrop}
        alt={`Maher Zain — ${activeEntry.year}`}
        eager
        className="bio-backdrop-wrap"
        imgClassName="bio-backdrop-image"
      />

      <div className="bio-copy">
        <div className="bio-header">
          <span className="bio-kicker">{t.bio.kicker}</span>
          <h1>{t.bio.heading}</h1>
        </div>

        <div className="bio-timeline-display">
          <AnimatePresence mode="wait">
            <motion.article
              key={`${t.bio.heading}-${activeEntry.year}`}
              className="bio-timeline-card"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.34, ease: EASE }}
            >
              <span className="bio-timeline-card-kicker">{activeEntry.kicker}</span>
              <h3>{activeEntry.title}</h3>
              <p className="bio-timeline-card-lead">{activeEntry.lead}</p>
              <p className="bio-timeline-card-text">{activeEntry.text}</p>
            </motion.article>
          </AnimatePresence>
        </div>

        <div className="bio-timeline-section">
          <div className="bio-years-nav" role="tablist" aria-label={t.bio.heading}>
            {timeline.map((item, idx) => (
              <button
                key={item.year}
                type="button"
                role="tab"
                aria-selected={idx === activeIndex}
                className={`bio-year-btn${idx === activeIndex ? ' active' : ''}`}
                onClick={() => setActiveIndex(idx)}
              >
                {item.year}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
