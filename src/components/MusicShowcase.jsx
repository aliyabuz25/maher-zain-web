import { useEffect, useRef, useState } from 'react';
import LazyGhostImage from './LazyGhostImage';

const INITIAL_BATCH = 24;
const LOAD_STEP = 20;

export default function MusicShowcase({
  tracks,
  currentTrack,
  isPlaying,
  onSelectTrack,
  introReady,
}) {
  const containerRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [visibleCount, setVisibleCount] = useState(INITIAL_BATCH);
  const dragState = useRef({
    down: false,
    startX: 0,
    scrollLeft: 0,
    moved: false,
  });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const onWheel = (e) => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault();
        el.scrollLeft += e.deltaY * 1.15;
      }
    };

    const onScroll = () => {
      if (el.scrollLeft + el.clientWidth > el.scrollWidth - 550) {
        setVisibleCount((prev) =>
          prev < tracks.length ? Math.min(tracks.length, prev + LOAD_STEP) : prev
        );
      }
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('scroll', onScroll);
    };
  }, [tracks.length]);

  const handleMouseDown = (e) => {
    const el = containerRef.current;
    if (!el) return;
    dragState.current = {
      down: true,
      startX: e.pageX - el.offsetLeft,
      scrollLeft: el.scrollLeft,
      moved: false,
    };
  };

  const handleMouseMove = (e) => {
    if (!dragState.current.down) return;
    const el = containerRef.current;
    if (!el) return;
    const x = e.pageX - el.offsetLeft;
    const walk = (x - dragState.current.startX) * 1.35;
    if (Math.abs(walk) > 6) {
      dragState.current.moved = true;
      if (!isDragging) setIsDragging(true);
      el.scrollLeft = dragState.current.scrollLeft - walk;
    }
  };

  const endDrag = () => {
    dragState.current.down = false;
    if (isDragging) {
      setTimeout(() => setIsDragging(false), 30);
    }
  };

  const visibleTracks = tracks.slice(0, visibleCount);

  return (
    <div
      ref={containerRef}
      className={`music-showcase${isDragging ? ' is-dragging' : ''}`}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={endDrag}
      onMouseLeave={endDrag}
      role="list"
      aria-label="Maher Zain Tracks"
    >
      {visibleTracks.map((track, idx) => {
        const active = currentTrack?.id === track.id && isPlaying;
        const delayMs = introReady && idx < 10 ? idx * 30 : 0;

        return (
          <div
            key={track.id}
            role="listitem"
            className={`music-box${introReady ? ' is-revealed' : ''}${active ? ' is-playing' : ''}`}
            style={{ transitionDelay: delayMs ? `${delayMs}ms` : '0ms' }}
          >
            <span className="music-number">{idx + 1}</span>
            <LazyGhostImage
              src={track.artwork}
              alt={track.title}
              eager={idx < 8}
              rootMargin="220px"
            />
            <button
              type="button"
              className="music-play"
              aria-label={active ? `Pause ${track.title}` : `Play ${track.title}`}
              onClick={() => {
                if (dragState.current.moved) return;
                onSelectTrack(track);
              }}
            />
            <span className="music-title">{track.title}</span>
          </div>
        );
      })}
    </div>
  );
}
