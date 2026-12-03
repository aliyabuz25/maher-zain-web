import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { MEDIA_PHOTOS, MEDIA_VIDEOS } from '../data/maherZainData';
import LazyGhostImage from './LazyGhostImage';

const DESKTOP_PAGE_SIZE = 6;
const EASE = [0.22, 1, 0.36, 1];

function MediaSlide({ item, isVideo, onOpen }) {
  const thumbSrc = isVideo
    ? `https://i.ytimg.com/vi/${item.id}/mqdefault.jpg`
    : item.thumb || item.src;
  const fallbackSrc = isVideo ? item.thumbnail : item.src;

  return (
    <div
      className={`media-grid-card${isVideo ? ' media-grid-card--video' : ' media-grid-card--photo'}`}
      role="button"
      tabIndex={0}
      onClick={() => onOpen(item)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen(item);
        }
      }}
      aria-label={item.title}
    >
      <LazyGhostImage
        src={thumbSrc}
        fallbackSrc={fallbackSrc}
        alt={item.title}
        rootMargin="180px"
      />

      {isVideo && (
        <div className="video-play-indicator" aria-hidden="true">
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="#ffffff"
            stroke="#ffffff"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ transform: 'translateX(1px)' }}
          >
            <polygon points="6 4 20 12 6 20 6 4" />
          </svg>
        </div>
      )}

      <div className="slide-overlay">
        <span>{item.title}</span>
      </div>
    </div>
  );
}

export default function MediaView({ t, isRtl }) {
  const [activeTab, setActiveTab] = useState('photo');
  const [page, setPage] = useState(0);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 768 : false
  );
  const [lightboxIdx, setLightboxIdx] = useState(null);

  const items = activeTab === 'photo' ? MEDIA_PHOTOS : MEDIA_VIDEOS;
  const isVideo = activeTab === 'video';
  const lightboxItem = lightboxIdx !== null ? items[lightboxIdx] : null;

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    setPage(0);
    setLightboxIdx(null);
  }, [activeTab]);

  const stepLightbox = useCallback(
    (delta) => {
      setLightboxIdx((prev) =>
        prev === null ? null : (prev + delta + items.length) % items.length
      );
    },
    [items.length]
  );

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') stepLightbox(1);
      if (e.key === 'ArrowLeft') stepLightbox(-1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIdx, stepLightbox]);

  const totalPages = Math.max(1, Math.ceil(items.length / DESKTOP_PAGE_SIZE));
  const visibleItems = isMobile
    ? items
    : items.slice(page * DESKTOP_PAGE_SIZE, page * DESKTOP_PAGE_SIZE + DESKTOP_PAGE_SIZE);

  return (
    <div
      className="media-view"
      role="region"
      aria-label={t.media.heading}
      dir={isRtl ? 'rtl' : 'ltr'}
    >
      <div className="media-page-wrapper">
        <div className="media-top-bar">
          <div className="media-title-group">
            <h1>{t.media.heading}</h1>
            <div className="media-tabs-container" role="tablist" aria-label={t.media.heading}>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'photo'}
                className={`media-tab-btn${activeTab === 'photo' ? ' active' : ''}`}
                onClick={() => setActiveTab('photo')}
              >
                {t.media.photoTab}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'video'}
                className={`media-tab-btn${activeTab === 'video' ? ' active' : ''}`}
                onClick={() => setActiveTab('video')}
              >
                {t.media.videoTab}
              </button>
            </div>
          </div>

          {!isMobile && totalPages > 1 && (
            <div className="media-pager" dir="ltr" aria-label="Gallery pages">
              <button
                type="button"
                className="media-pager-btn"
                onClick={() => setPage((p) => (p - 1 + totalPages) % totalPages)}
                aria-label="Previous"
              >
                <ChevronLeft size={16} strokeWidth={1.6} />
              </button>
              <span className="media-pager-count">
                {String(page + 1).padStart(2, '0')} / {String(totalPages).padStart(2, '0')}
              </span>
              <button
                type="button"
                className="media-pager-btn"
                onClick={() => setPage((p) => (p + 1) % totalPages)}
                aria-label="Next"
              >
                <ChevronRight size={16} strokeWidth={1.6} />
              </button>
            </div>
          )}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={`${activeTab}-${page}`}
            className="media-framed-grid"
            dir="ltr"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3, ease: EASE }}
          >
            {visibleItems.map((item) => {
              const globalIdx = items.findIndex((x) => x.id === item.id);
              return (
                <MediaSlide
                  key={`${activeTab}-${item.id}`}
                  item={item}
                  isVideo={isVideo}
                  onOpen={() => setLightboxIdx(globalIdx >= 0 ? globalIdx : 0)}
                />
              );
            })}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Minimalist Monochrome Cinema Lightbox & Video Player */}
      <AnimatePresence>
        {lightboxItem && (
          <motion.div
            className="lightbox-overlay"
            role="dialog"
            aria-modal="true"
            aria-label={lightboxItem.title}
            dir="ltr"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24, ease: EASE }}
            onClick={(e) => {
              if (e.target === e.currentTarget) setLightboxIdx(null);
            }}
          >
            <motion.div
              className="lightbox-shell"
              initial={{ opacity: 0, scale: 0.97, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98, y: 6 }}
              transition={{ duration: 0.28, ease: EASE }}
            >
              <div className="lightbox-header">
                <div className="lightbox-meta">
                  <span className="lightbox-index">
                    {String(lightboxIdx + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
                  </span>
                  <span className="lightbox-title">{lightboxItem.title}</span>
                </div>

                <div className="lightbox-actions">
                  <button
                    type="button"
                    className="lightbox-icon-btn"
                    onClick={() => stepLightbox(-1)}
                    aria-label="Previous"
                  >
                    <ChevronLeft size={15} strokeWidth={1.6} />
                  </button>
                  <button
                    type="button"
                    className="lightbox-icon-btn"
                    onClick={() => stepLightbox(1)}
                    aria-label="Next"
                  >
                    <ChevronRight size={15} strokeWidth={1.6} />
                  </button>
                  <button
                    type="button"
                    className="lightbox-icon-btn lightbox-icon-btn--close"
                    onClick={() => setLightboxIdx(null)}
                    aria-label="Close"
                  >
                    <X size={15} strokeWidth={1.6} />
                  </button>
                </div>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={lightboxItem.id}
                  className="lightbox-stage"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.22, ease: EASE }}
                >
                  {isVideo ? (
                    <div className="lightbox-video-frame">
                      <iframe
                        src={`https://www.youtube-nocookie.com/embed/${lightboxItem.id}?autoplay=1&rel=0&modestbranding=1&iv_load_policy=3&color=white&playsinline=1`}
                        title={lightboxItem.title}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                  ) : (
                    <div className="lightbox-image-box">
                      <LazyGhostImage
                        src={lightboxItem.src}
                        alt={lightboxItem.title}
                        eager
                        imgClassName="lightbox-image"
                      />
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
