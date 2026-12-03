import { useMemo, useState } from 'react';
import { CONTACT_INFO, FALLBACK_TRACKS } from '../data/maherZainData';

export default function ContactView({ tracks, t, isRtl }) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [status, setStatus] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const catalogCovers = useMemo(() => {
    const source = tracks?.length ? tracks : FALLBACK_TRACKS;
    const unique = [];
    const seen = new Set();
    for (const item of source) {
      if (item.artwork && !seen.has(item.artwork)) {
        seen.add(item.artwork);
        unique.push(item);
      }
      if (unique.length >= 24) break;
    }
    while (unique.length < 24 && source.length > 0) {
      unique.push(source[unique.length % source.length]);
    }
    return unique.slice(0, 24);
  }, [tracks]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setStatus({ type: 'error', text: t.contact.errorText });
      return;
    }

    setSubmitting(true);
    setStatus(null);
    setTimeout(() => {
      setSubmitting(false);
      setStatus({
        type: 'success',
        text: t.contact.successText,
      });
      setForm({ name: '', email: '', subject: '', message: '' });
    }, 450);
  };

  return (
    <div
      className="contact-view"
      role="region"
      aria-label={t.contact.heading}
      dir={isRtl ? 'rtl' : 'ltr'}
    >
      <div className="contact-bg-gallery" aria-hidden="true">
        <div className="contact-catalog-grid">
          {catalogCovers.map((cover, idx) => (
            <div
              key={`${cover.id}-${idx}`}
              className="contact-catalog-card"
            >
              <img
                src={cover.tinyArtwork || cover.artwork}
                alt=""
                loading="lazy"
                decoding="async"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="contact-split-container contact-split-container--cardless">
        {/* Left / Start Column — Direct editorial contact details, zero card box */}
        <div className="contact-details-bare">
          <h1>{t.contact.heading}</h1>

          <div className="contact-bare-list">
            <div className="contact-bare-row">
              <span className="contact-bare-label">{t.contact.managerLabel}</span>
              <p className="contact-primary-value" style={{ fontWeight: 500 }}>
                {CONTACT_INFO.manager}
              </p>
            </div>

            <div className="contact-bare-row">
              <span className="contact-bare-label">{t.contact.addressLabel}</span>
              <p>
                {t.contact.addressLines.map((line, i) => (
                  <span key={line}>
                    {line}
                    {i < t.contact.addressLines.length - 1 && <br />}
                  </span>
                ))}
              </p>
            </div>

            <div className="contact-bare-row">
              <span className="contact-bare-label">{t.contact.emailLabel}</span>
              <div className="contact-bare-links" dir="ltr">
                {CONTACT_INFO.emails.map((email) => (
                  <a key={email} href={`mailto:${email}`}>
                    {email}
                  </a>
                ))}
              </div>
            </div>

            <div className="contact-bare-row">
              <span className="contact-bare-label">{t.contact.phoneLabel}</span>
              <div className="contact-bare-links" dir="ltr">
                {CONTACT_INFO.phones.map((phone) => (
                  <a key={phone} href={`tel:${phone.replace(/[^+\d]/g, '')}`}>
                    {phone}
                  </a>
                ))}
              </div>
            </div>
          </div>

          <ul className="social-media-links" aria-label="Social Media">
            <li>
              <a
                href={CONTACT_INFO.socials.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
              >
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>
            </li>
            <li>
              <a
                href={CONTACT_INFO.socials.facebook}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
              >
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                </svg>
              </a>
            </li>
            <li>
              <a
                href={CONTACT_INFO.socials.youtube}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
              >
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
                  <path d="m10 15 5-3-5-3z" />
                </svg>
              </a>
            </li>
            <li>
              <a
                href={CONTACT_INFO.socials.x}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="X"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
            </li>
            <li>
              <a
                href={CONTACT_INFO.socials.tiktok}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TikTok"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
                </svg>
              </a>
            </li>
          </ul>

          <ul className="brand-logos" aria-label="Label" dir="ltr">
            <li><span className="brand-wordmark">AWAKENING</span></li>
            <li><span className="brand-wordmark brand-wordmark--light">DEVENTI</span></li>
            <li><span className="brand-wordmark">AWK LIVE</span></li>
            <li><span className="brand-wordmark brand-wordmark--light">MZ MUSIC</span></li>
          </ul>
        </div>

        {/* Right / End Column — Minimalist cardless hairline form */}
        <div id="contact-form-wrapper" className="contact-form-bare">
          <h2 className="section-title">{t.contact.formHeading}</h2>

          <form id="contact-form" className="cf-bare" autoComplete="off" onSubmit={handleSubmit}>
            <div className="cf-field">
              <label htmlFor="cf-name">
                {t.contact.nameLabel} <span className="cf-req">*</span>
              </label>
              <input
                id="cf-name"
                type="text"
                required
                maxLength={200}
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              />
            </div>

            <div className="cf-field">
              <label htmlFor="cf-email">
                {t.contact.emailInputLabel} <span className="cf-req">*</span>
              </label>
              <input
                id="cf-email"
                type="email"
                required
                maxLength={200}
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              />
            </div>

            <div className="cf-field">
              <label htmlFor="cf-subject">{t.contact.subjectLabel}</label>
              <input
                id="cf-subject"
                type="text"
                maxLength={300}
                value={form.subject}
                onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
              />
            </div>

            <div className="cf-field">
              <label htmlFor="cf-message">
                {t.contact.messageLabel} <span className="cf-req">*</span>
              </label>
              <textarea
                id="cf-message"
                rows={3}
                required
                maxLength={5000}
                value={form.message}
                onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
              />
            </div>

            <button
              type="submit"
              className="cf-submit-bare"
              id="cf-submit"
              disabled={submitting}
            >
              {submitting ? t.contact.submittingBtn : t.contact.submitBtn}
            </button>

            {status && (
              <div id="cf-status" className={status.type} role="status">
                {status.text}
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
