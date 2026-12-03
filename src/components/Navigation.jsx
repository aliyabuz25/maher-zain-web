import { AnimatePresence, motion } from 'framer-motion';

const EASE = [0.22, 1, 0.36, 1];

export default function Navigation({
  activeView,
  onNavigate,
  mobileOpen,
  setMobileOpen,
  menuRef,
  introReady,
  t,
}) {
  const leftLinks = [
    { id: 'bio', href: '#bio', label: t.nav.bio },
    { id: 'events', href: '#events', label: t.nav.events },
  ];

  const rightLinks = [
    { id: 'home', href: '#', label: t.nav.music },
    { id: 'media', href: '#media', label: t.nav.media },
    { id: 'contact', href: '#contact', label: t.nav.contact },
  ];

  const allLinks = [...leftLinks, ...rightLinks];

  const handleLinkClick = (e, viewId) => {
    e.preventDefault();
    onNavigate(viewId);
    setMobileOpen(false);
  };

  return (
    <>
      <nav
        className={`menu${introReady ? ' is-revealed' : ''}`}
        ref={menuRef}
        aria-label="Main Navigation"
        dir="ltr"
      >
        <div className="menu-group menu-group--left">
          {leftLinks.map((item) => (
            <a
              key={item.id}
              href={item.href}
              className={activeView === item.id ? 'active' : ''}
              onClick={(e) => handleLinkClick(e, item.id)}
            >
              {item.label}
            </a>
          ))}
        </div>

        <div className="menu-center-slot" aria-hidden="true" />

        <div className="menu-group menu-group--right">
          {rightLinks.map((item) => (
            <a
              key={item.id}
              href={item.href}
              className={activeView === item.id ? 'active' : ''}
              onClick={(e) => handleLinkClick(e, item.id)}
            >
              {item.label}
            </a>
          ))}
        </div>
      </nav>

      <button
        type="button"
        className="hamburger-btn"
        aria-label={mobileOpen ? 'Close Menu' : 'Open Menu'}
        aria-expanded={mobileOpen}
        onClick={() => setMobileOpen((prev) => !prev)}
      >
        <span className={`hamburger-bar${mobileOpen ? ' open' : ''}`} />
        <span className={`hamburger-bar${mobileOpen ? ' open' : ''}`} />
      </button>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="mobile-menu-overlay"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.26, ease: EASE }}
          >
            <div className="mobile-menu-content">
              <motion.div
                className="mobile-menu-links"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                transition={{ duration: 0.28, ease: EASE }}
              >
                {allLinks.map((item, idx) => (
                  <div
                    key={item.id}
                    style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}
                  >
                    <a
                      href={item.href}
                      className={activeView === item.id ? 'active' : ''}
                      onClick={(e) => handleLinkClick(e, item.id)}
                    >
                      {item.label}
                    </a>
                    {idx < allLinks.length - 1 && <span className="mobile-menu-divider" />}
                  </div>
                ))}
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
