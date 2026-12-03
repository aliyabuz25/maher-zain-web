import { useEffect, useRef, useState } from 'react';

export default function LazyGhostImage({
  src,
  fallbackSrc,
  alt = '',
  className = '',
  imgClassName = '',
  eager = false,
  rootMargin = '160px',
  style,
  draggable = false,
}) {
  const wrapRef = useRef(null);
  const imgRef = useRef(null);
  const [shouldLoad, setShouldLoad] = useState(eager);
  const [loaded, setLoaded] = useState(false);
  const [currentSrc, setCurrentSrc] = useState(src);

  useEffect(() => {
    setCurrentSrc(src);
    setLoaded(false);
    if (eager) setShouldLoad(true);
  }, [src, eager]);

  // IntersectionObserver for true viewport-based lazy loading
  useEffect(() => {
    if (shouldLoad) return;
    const node = wrapRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setShouldLoad(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [shouldLoad, rootMargin]);

  // Immediately reveal if browser already has the image cached
  useEffect(() => {
    if (!shouldLoad) return;
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setLoaded(true);
    }
  }, [shouldLoad, currentSrc]);

  const handleError = () => {
    if (fallbackSrc && currentSrc !== fallbackSrc) {
      setCurrentSrc(fallbackSrc);
    } else {
      setLoaded(true);
    }
  };

  return (
    <span ref={wrapRef} className={`lazy-ghost-wrap ${className}`} style={style}>
      {!loaded && <span className="lazy-ghost-skeleton" aria-hidden="true" />}
      {shouldLoad && currentSrc && (
        <img
          ref={imgRef}
          src={currentSrc}
          alt={alt}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          draggable={draggable}
          className={`lazy-ghost-img${loaded ? ' is-loaded' : ''} ${imgClassName}`}
          onLoad={() => setLoaded(true)}
          onError={handleError}
        />
      )}
    </span>
  );
}
