import { Pause, Play, SkipBack, SkipForward, Volume2, VolumeX, X } from 'lucide-react';

function formatTime(sec) {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const total = Math.floor(sec);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

export default function FloatingAudioControls({
  track,
  isPlaying,
  isMuted,
  currentTime,
  duration,
  onTogglePlay,
  onToggleMute,
  onPrev,
  onNext,
  onSeek,
  onClose,
  t,
}) {
  if (!track) return null;

  const safeDuration = duration > 0 ? duration : 30;
  const progress = Math.min(1, Math.max(0, currentTime / safeDuration));

  const handleTrackSeek = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width) return;
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    onSeek(ratio);
  };

  return (
    <div className="floating-audio-controls" role="region" aria-label={t.nav.music} dir="ltr">
      <div className="audio-deck-top">
        {track.artwork && (
          <div className="audio-deck-cover">
            <img src={track.artwork} alt={track.title} draggable="false" />
          </div>
        )}

        <div className="audio-track-info">
          <div className="audio-status-row">
            <span className={`audio-eq-bars${isPlaying ? ' is-active' : ''}`} aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span className="audio-track-status">
              {isPlaying ? t.audio.playing : t.audio.paused}
            </span>
          </div>
          <div className="audio-track-name" title={track.title}>
            {track.title}
          </div>
          {track.album && (
            <div className="audio-track-album" title={track.album}>
              {track.album}
            </div>
          )}
        </div>

        <div className="audio-controls-row">
          <button
            type="button"
            className="audio-ctrl-btn"
            onClick={onPrev}
            aria-label="Previous track"
          >
            <SkipBack size={13} strokeWidth={1.8} />
          </button>

          <button
            type="button"
            className="audio-ctrl-btn audio-ctrl-btn--primary"
            onClick={onTogglePlay}
            aria-label={isPlaying ? t.audio.pause : t.audio.play}
          >
            {isPlaying ? (
              <Pause size={14} strokeWidth={2} />
            ) : (
              <Play size={14} strokeWidth={2} style={{ transform: 'translateX(1px)' }} />
            )}
          </button>

          <button
            type="button"
            className="audio-ctrl-btn"
            onClick={onNext}
            aria-label="Next track"
          >
            <SkipForward size={13} strokeWidth={1.8} />
          </button>

          <span className="audio-ctrl-divider" aria-hidden="true" />

          <button
            type="button"
            className="audio-ctrl-btn"
            onClick={onToggleMute}
            aria-label={isMuted ? t.audio.unmute : t.audio.mute}
          >
            {isMuted ? <VolumeX size={14} strokeWidth={1.8} /> : <Volume2 size={14} strokeWidth={1.8} />}
          </button>

          <button
            type="button"
            className="audio-ctrl-btn audio-ctrl-btn--close"
            onClick={onClose}
            aria-label="Close player"
          >
            <X size={14} strokeWidth={1.8} />
          </button>
        </div>
      </div>

      <div className="audio-progress-row">
        <span className="audio-time">{formatTime(currentTime)}</span>
        <button
          type="button"
          className="audio-seek-bar"
          onClick={handleTrackSeek}
          aria-label="Seek audio preview"
        >
          <span className="audio-seek-rail">
            <span className="audio-seek-fill" style={{ width: `${progress * 100}%` }} />
            <span className="audio-seek-tick" style={{ left: `${progress * 100}%` }} />
          </span>
        </button>
        <span className="audio-time">{formatTime(safeDuration)}</span>
      </div>
    </div>
  );
}
