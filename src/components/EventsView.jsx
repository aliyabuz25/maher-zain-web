import LazyGhostImage from './LazyGhostImage';

export default function EventsView({ t, isRtl }) {
  return (
    <div
      className={`events-view${isRtl ? ' is-rtl' : ''}`}
      role="region"
      aria-label={t.events.heading}
      dir={isRtl ? 'rtl' : 'ltr'}
    >
      <LazyGhostImage
        src="/assets/photos/mz_5.webp"
        fallbackSrc="/assets/photos/mz_5.jpg"
        alt="Maher Zain Live"
        eager
        className="events-artist-wrap"
        imgClassName="events-artist"
      />

      <div className="events-copy">
        <h1 className="section-title">{t.events.heading}</h1>

        <ul className="event-list">
          {t.events.items.map((ev, idx) => (
            <li key={`${ev.date}-${ev.city}-${idx}`} className="event-item">
              <div className="event-date">
                <span>{ev.date}</span>
                <span className="event-subtitle">{ev.day}</span>
              </div>

              <div className="event-title">
                <span>{ev.venue}</span>
                <span className="event-subtitle">{ev.city}</span>
              </div>

              {ev.available && ev.url ? (
                <a
                  href={ev.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn"
                >
                  {t.events.ticketBtn}
                </a>
              ) : (
                <span className="btn disabled" aria-disabled="true">
                  {t.events.soonBtn}
                </span>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
