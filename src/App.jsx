import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { AnimatePresence, motion } from 'framer-motion';
import CustomCursor from './components/CustomCursor';
import PenSplash from './components/PenSplash';
import Navigation from './components/Navigation';
import LanguagePicker from './components/LanguagePicker';
import MusicShowcase from './components/MusicShowcase';
import FloatingAudioControls from './components/FloatingAudioControls';
import BiographyView from './components/BiographyView';
import EventsView from './components/EventsView';
import MediaView from './components/MediaView';
import ContactView from './components/ContactView';
import { FALLBACK_TRACKS, MAHER_ZAIN_ITUNES_ID } from './data/maherZainData';
import { TRANSLATIONS } from './data/translations';

const HASH_TO_VIEW = {
  '': 'home',
  '#': 'home',
  '#bio': 'bio',
  '#events': 'events',
  '#media': 'media',
  '#contact': 'contact',
};

const VIEW_TO_HASH = {
  home: '#',
  bio: '#bio',
  events: '#events',
  media: '#media',
  contact: '#contact',
};

const PAGE_EASE = [0.22, 1, 0.36, 1];

function getInitialView() {
  return HASH_TO_VIEW[window.location.hash] || 'home';
}

function fetchMaherZainTracksJsonp() {
  return new Promise((resolve, reject) => {
    const callbackName = `appleMusicTracks_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
    const script = document.createElement('script');
    const timeout = setTimeout(() => {
      cleanup();
      reject(new Error('iTunes JSONP timeout'));
    }, 8000);

    function cleanup() {
      clearTimeout(timeout);
      delete window[callbackName];
      if (script.parentNode) script.parentNode.removeChild(script);
    }

    window[callbackName] = (data) => {
      cleanup();
      const tracks = (data?.results || [])
        .filter((item) => item.wrapperType === 'track' && item.trackName)
        .map((item) => ({
          id: item.trackId,
          title: item.trackName,
          album: item.collectionName || '',
          artwork: item.artworkUrl100
            ? item.artworkUrl100.replace('100x100bb', '250x250bb')
            : '',
          tinyArtwork: item.artworkUrl100 || '',
          backdropArtwork: item.artworkUrl100
            ? item.artworkUrl100.replace('100x100bb', '800x800bb')
            : '',
          previewUrl: item.previewUrl || '',
        }));
      resolve(tracks);
    };

    script.src = `https://itunes.apple.com/lookup?id=${MAHER_ZAIN_ITUNES_ID}&country=TR&entity=song&limit=200&callback=${callbackName}`;
    script.async = true;
    script.onerror = () => {
      cleanup();
      reject(new Error('iTunes JSONP failed'));
    };
    document.head.appendChild(script);
  });
}

export default function App() {
  const [lang, setLang] = useState('ar');
  const [activeView, setActiveView] = useState(getInitialView);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [splashAssembled, setSplashAssembled] = useState(false);
  const [preloaderDone, setPreloaderDone] = useState(false);
  const [introReady, setIntroReady] = useState(false);
  const [tracks, setTracks] = useState(FALLBACK_TRACKS);
  const [currentTrack, setCurrentTrack] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(30);

  const t = TRANSLATIONS[lang] || TRANSLATIONS.ar;
  const isRtl = lang === 'ar';

  const audioRef = useRef(null);
  const preloaderRef = useRef(null);
  const logoContainerRef = useRef(null);
  const logoRef = useRef(null);
  const heroVideoRef = useRef(null);
  const menuRef = useRef(null);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
    document.title = t.pageTitle;
  }, [lang, isRtl, t.pageTitle]);

  useEffect(() => {
    const onHashChange = () => {
      setActiveView(HASH_TO_VIEW[window.location.hash] || 'home');
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleNavigate = useCallback((viewId) => {
    setActiveView(viewId);
    const nextHash = VIEW_TO_HASH[viewId] || '#';
    if (window.location.hash !== nextHash) {
      window.history.pushState(null, '', nextHash);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchMaherZainTracksJsonp()
      .then((fetched) => {
        if (active && fetched.length > 0) {
          setTracks(fetched);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const vid = heroVideoRef.current;
    if (!vid) return;
    if (activeView === 'home') {
      vid.play().catch(() => {});
    } else {
      vid.pause();
    }
  }, [activeView]);

  const handleSplashAssembled = useCallback(() => {
    setSplashAssembled(true);
  }, []);

function getSafeAreaTopPx() {
  if (typeof window === 'undefined' || !document.body) return 0;
  const probe = document.createElement('div');
  probe.style.cssText =
    'position:fixed;top:0;left:0;visibility:hidden;pointer-events:none;padding-top:env(safe-area-inset-top, 0px);';
  document.body.appendChild(probe);
  const px = parseFloat(window.getComputedStyle(probe).paddingTop) || 0;
  document.body.removeChild(probe);
  return px;
}

  // Dock MZ monogram smoothly after SVG ink-mask write completes
  useEffect(() => {
    if (!splashAssembled) return;

    const isMobile = window.innerWidth <= 768;
    const safeTop = getSafeAreaTopPx();
    const navAxisY = (isMobile ? 42 : 46) + safeTop;
    const dockedLogoWidth = isMobile ? 46 : 54;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          if (logoContainerRef.current) {
            logoContainerRef.current.style.top = 'var(--nav-axis-y)';
          }
          setPreloaderDone(true);
          setIntroReady(true);
        },
      });

      tl.set(logoRef.current, { opacity: 1, scale: 1 })
        .to(preloaderRef.current, {
          opacity: 0,
          duration: 0.5,
          ease: 'power2.out',
        })
        .to(
          logoContainerRef.current,
          {
            top: `${navAxisY}px`,
            duration: 0.85,
            ease: 'expo.inOut',
          },
          '-=0.38'
        )
        .to(
          logoRef.current,
          {
            width: `${dockedLogoWidth}px`,
            duration: 0.85,
            ease: 'expo.inOut',
          },
          '<'
        )
        .to(
          heroVideoRef.current,
          {
            opacity: 0.86,
            scale: 1,
            duration: 0.85,
            ease: 'power3.out',
          },
          '-=0.55'
        )
        .to(
          menuRef.current?.querySelectorAll('a') || [],
          {
            opacity: 1,
            stagger: 0.04,
            duration: 0.45,
            ease: 'power3.out',
          },
          '-=0.55'
        );
    });

    return () => ctx.revert();
  }, [splashAssembled]);

  useEffect(() => {
    if (!preloaderDone) return;
    const onResize = () => {
      const isMobile = window.innerWidth <= 768;
      if (logoContainerRef.current) {
        logoContainerRef.current.style.top = 'var(--nav-axis-y)';
      }
      if (logoRef.current) {
        logoRef.current.style.width = isMobile ? '46px' : '54px';
      }
    };
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [preloaderDone]);

  const handleSelectTrack = useCallback(
    (track) => {
      const audio = audioRef.current;
      if (!audio) return;

      if (currentTrack?.id === track.id) {
        if (isPlaying) {
          audio.pause();
          setIsPlaying(false);
        } else if (track.previewUrl) {
          audio.play().then(() => setIsPlaying(true)).catch(() => {});
        }
        return;
      }

      setCurrentTrack(track);
      setCurrentTime(0);
      setDuration(30);
      if (track.previewUrl) {
        audio.src = track.previewUrl;
        audio.muted = isMuted;
        audio
          .play()
          .then(() => setIsPlaying(true))
          .catch(() => setIsPlaying(false));
      } else {
        setIsPlaying(true);
      }
    },
    [currentTrack, isPlaying, isMuted]
  );

  const handleTogglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else if (currentTrack.previewUrl) {
      audio.play().then(() => setIsPlaying(true)).catch(() => {});
    } else {
      setIsPlaying(true);
    }
  }, [currentTrack, isPlaying]);

  const handleToggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      if (audioRef.current) audioRef.current.muted = next;
      return next;
    });
  }, []);

  const handleSeek = useCallback((ratio) => {
    const audio = audioRef.current;
    if (!audio) return;
    const total = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 30;
    const nextTime = Math.max(0, Math.min(total, ratio * total));
    audio.currentTime = nextTime;
    setCurrentTime(nextTime);
  }, []);

  const handleStepTrack = useCallback(
    (delta) => {
      if (!tracks.length) return;
      const idx = currentTrack ? tracks.findIndex((item) => item.id === currentTrack.id) : -1;
      const nextIdx = idx === -1 ? 0 : (idx + delta + tracks.length) % tracks.length;
      handleSelectTrack(tracks[nextIdx]);
    },
    [tracks, currentTrack, handleSelectTrack]
  );

  const handleClosePlayer = useCallback(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    setIsPlaying(false);
    setCurrentTime(0);
    setCurrentTrack(null);
  }, []);

  const showMusicBackdrop = Boolean(currentTrack && isPlaying);

  return (
    <section className="hero" dir="ltr">
      <CustomCursor />

      <audio
        ref={audioRef}
        preload="none"
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime || 0)}
        onLoadedMetadata={(e) => {
          const d = e.currentTarget.duration;
          if (Number.isFinite(d) && d > 0) setDuration(d);
        }}
        onEnded={() => {
          setIsPlaying(false);
          setCurrentTime(0);
        }}
      />

      {/* Fullscreen Responsive HD Hero Video Backdrop */}
      <video
        ref={heroVideoRef}
        className={`hero-video-el${showMusicBackdrop ? ' is-dimmed' : ''}`}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        poster="/assets/hero-poster.jpg?v=mz3"
      >
        <source src="/assets/hero-video.mp4?v=mz3" type="video/mp4" />
      </video>

      {/* Smooth Full-Bleed Track Cover Backdrop When Playing */}
      <div className={`video-backdrop${showMusicBackdrop ? ' is-active' : ''}`} aria-hidden="true">
        {currentTrack?.artwork && (
          <img
            key={currentTrack.id}
            src={currentTrack.backdropArtwork || currentTrack.artwork}
            alt=""
            draggable="false"
            className="hero-cover-img"
          />
        )}
      </div>

      {/* Matte Edge Darkening Overlay */}
      <div
        className={`overlay${showMusicBackdrop ? ' music-active' : ''}`}
        aria-hidden="true"
      />

      {/* Seamless SVG Ink-Mask Splash Screen */}
      {!preloaderDone && (
        <div className="cinematic-preloader" ref={preloaderRef} aria-hidden="true">
          {!splashAssembled && <PenSplash onWritten={handleSplashAssembled} />}
        </div>
      )}

      {/* Centered -> Docked Monogram Logo */}
      <div ref={logoContainerRef} className={`logo-container${mobileOpen ? ' is-above-menu' : ''}`}>
        <img
          ref={logoRef}
          src="/mz-logo.svg"
          alt="Maher Zain"
          className={`logo${preloaderDone ? ' docked' : ''}`}
          onClick={() => {
            if (!preloaderDone) return;
            setMobileOpen(false);
            handleNavigate('home');
          }}
          draggable="false"
        />
      </div>

      {/* Minimal Floating Circular Ragdoll Language Picker (Top-Right) */}
      <LanguagePicker
        lang={lang}
        onChangeLang={setLang}
        visible={introReady && !mobileOpen}
      />

      {/* Main Content Canvas */}
      <div className="content-container">
        <Navigation
          activeView={activeView}
          onNavigate={handleNavigate}
          mobileOpen={mobileOpen}
          setMobileOpen={setMobileOpen}
          menuRef={menuRef}
          introReady={introReady}
          t={t}
        />

        {/* Framer Motion Page Transitions */}
        <AnimatePresence mode="wait">
          {activeView === 'home' ? (
            <motion.div
              key="view-home"
              className="view-stage"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.36, ease: PAGE_EASE }}
            >
              <AnimatePresence>
                {currentTrack && (
                  <motion.div
                    key="audio-controls"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{ duration: 0.32, ease: PAGE_EASE }}
                  >
                    <FloatingAudioControls
                      track={currentTrack}
                      isPlaying={isPlaying}
                      isMuted={isMuted}
                      currentTime={currentTime}
                      duration={duration}
                      onTogglePlay={handleTogglePlay}
                      onToggleMute={handleToggleMute}
                      onPrev={() => handleStepTrack(-1)}
                      onNext={() => handleStepTrack(1)}
                      onSeek={handleSeek}
                      onClose={handleClosePlayer}
                      t={t}
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              <MusicShowcase
                tracks={tracks}
                currentTrack={currentTrack}
                isPlaying={isPlaying}
                onSelectTrack={handleSelectTrack}
                introReady={introReady}
              />
            </motion.div>
          ) : (
            <motion.div
              key={`view-${activeView}`}
              className="view-stage"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.42, ease: PAGE_EASE }}
            >
              {activeView === 'bio' && <BiographyView t={t} isRtl={isRtl} />}
              {activeView === 'events' && <EventsView t={t} isRtl={isRtl} />}
              {activeView === 'media' && <MediaView t={t} isRtl={isRtl} />}
              {activeView === 'contact' && <ContactView tracks={tracks} t={t} isRtl={isRtl} />}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
