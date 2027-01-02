import React, { useEffect, useMemo, useState } from 'react';
import InvitationCover from './InvitationCover';
import VisitCount from "./components/Visit.jsx";
import Wishes from './components/Wishes.jsx';
import './hero.css';
import WeddingCalendar from './WeddingCalendar.jsx';
import Countdown from './Countdown.jsx';
import PageLoader from './PageLoader.jsx';
import useImagesReady from './useImagesReady.js';
import useSmoothScroll from './useSmoothScroll.js';

const WEDDING_ISO = '2027-01-28T09:00:00+05:30';
const weddingDate = new Date(WEDDING_ISO);
const TZ = 'Asia/Kolkata';

const gallery = [
  { src: '/images/G1.jpeg', alt: 'Chandru S and Swetha B together' },
  { src: '/images/G4.jpeg', alt: 'A portrait of the couple' },
  { src: '/images/G3.jpeg', alt: 'The couple holding flowers' },
  { src: '/images/G2.jpeg', alt: 'Chandru S and Swetha B standing together' },
  { src: '/images/G5.jpeg', alt: 'A candid moment together' },
];

// Must match the background-image breakpoints in the CSS
const coverImage = () =>
  window.matchMedia('(max-width: 600px)').matches
    ? '/images/wedding-cover-mobile.png'
    : '/images/wedding-cover-art.png';

const siteImages = () => [
  window.matchMedia('(max-width: 800px)').matches
    ? '/images/ghibli-couple-m.png'
    : '/images/ghibli-couple1.png',
  '/images/1.jpg',
  '/images/G1.jpeg',
  '/images/G3.jpeg',
];

const icsStamp = (d) =>
  d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

function App() {
  const [invitationOpened, setInvitationOpened] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activePhoto, setActivePhoto] = useState(null);

  // Cover image loads first, then the site images load while guests see the cover
  const coverReady = useImagesReady(useMemo(() => [coverImage()], []));
  const siteReady = useImagesReady(useMemo(siteImages, []), coverReady);
  const showSite = invitationOpened && siteReady;
  useSmoothScroll(showSite);

  // OPEN INVITATION: show the main wedding website
  const handleOpenInvitation = () => {
    setInvitationOpened(true);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  useEffect(() => {
    if (!activePhoto) return;

    const onKey = (e) => {
      if (e.key === 'Escape') setActivePhoto(null);
    };

    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activePhoto]);

  // Pause animations in sections that are off screen
  useEffect(() => {
    if (!showSite) return;

    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) =>
          e.target.classList.toggle('offscreen', !e.isIntersecting)
        ),
      { rootMargin: '200px 0px' }
    );

    document.querySelectorAll('main > section').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [showSite]);

  const { dateLabel, weekday, numeric } = useMemo(() => {
    const f = (opts) =>
      new Intl.DateTimeFormat('en-IN', {
        timeZone: TZ,
        ...opts,
      }).format(weddingDate);

    return {
      dateLabel: f({
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }),
      weekday: f({ weekday: 'long' }),
      numeric: f({
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      }).replace(/\//g, ' · '),
    };
  }, []);

  const addToCalendar = () => {
    const end = new Date(weddingDate.getTime() + 3 * 3600000);

    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Chandru S and Swetha B//Wedding//EN',
      'BEGIN:VEVENT',
      'UID:chandru-swetha-wedding@invite',
      `DTSTAMP:${icsStamp(new Date())}`,
      `DTSTART:${icsStamp(weddingDate)}`,
      `DTEND:${icsStamp(end)}`,
      'SUMMARY:Wedding of Chandru S and Swetha B',
      'DESCRIPTION:With love\\, we invite you to celebrate the wedding of Chandru S and Swetha B.',
      'LOCATION:Meenakshi Kalyana Mandabam(marriage Hall), Tamil Nadu, India',
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');

    const url = URL.createObjectURL(
      new Blob([ics], { type: 'text/calendar;charset=utf-8' })
    );

    const a = document.createElement('a');
    a.href = url;
    a.download = 'Chandru-S-and-Swetha-B-Wedding.ics';

    document.body.appendChild(a);
    a.click();
    a.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const navTo = (id) => {
    document.getElementById(id)?.scrollIntoView({
      behavior: 'smooth',
    });

    setMenuOpen(false);
  };

  const navItems = [
    ['Our Story', 'story'],
    ['Families', 'families'],
    ['The Day', 'the-day'],
    ['Gallery', 'gallery'],
    ['Wishes', 'wishes'],
  ];
  const [linkCopied, setLinkCopied] = useState(false);

  const shareInvite = async () => {
    const data = {
      title: 'Wedding of Chandru S and Swetha B',
      text: `You're invited to the wedding of Chandru S and Swetha B on ${dateLabel}.`,
      url: window.location.href,
    };

    try {
      if (navigator.share) {
        await navigator.share(data);
      } else {
        await navigator.clipboard.writeText(data.url);
        setLinkCopied(true);
        setTimeout(() => setLinkCopied(false), 2200);
      }
    } catch {
      // share cancelled
    }
  };

  // IMPORTANT: Show invitation cover first.
  if (!coverReady) return <PageLoader />;

  if (!invitationOpened) {
    return <InvitationCover onOpen={handleOpenInvitation} />;
  }

  if (!siteReady) return <PageLoader />;

  // Main wedding website
  return (
    <div className="site-shell">

      <div className="petal-field" aria-hidden="true">
        <span>✿</span>
        <span>❀</span>
        <span>✧</span>
        <span>✿</span>
        <span>❀</span>
      </div>

      <header className="topbar">
        <button
          className="brand"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Back to top"
        >
          C <i>&</i> S<span className="brand-dot">.</span>
        </button>

        <button
          className="menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
          aria-expanded={menuOpen}
        >
          {menuOpen ? '✕' : '☰'}
        </button>

        <nav className={menuOpen ? 'nav-links open' : 'nav-links'}>
          {navItems.map(([label, id]) => (
            <button key={id} onClick={() => navTo(id)}>
              {label}
            </button>
          ))}

          <button className="nav-cta" onClick={addToCalendar}>
            Save the date <span>↗</span>
          </button>
        </nav>
      </header>

      <main>

        {/* HERO */}
        <section className="hero" id="home">
          <div className="hero-image" aria-hidden="true" />
          <div className="hero-wash" aria-hidden="true" />

          <div className="hero-content">
            <p className="hero-kicker">Together with our families</p>

            <h1>
              <span className="h1-line">Chandru S</span>
              <span className="h1-line h1-second">
                <em>&</em> Swetha B
              </span>
            </h1>

            <p className="hero-subtitle">
              Two hearts. One beautiful beginning.
            </p>

            <div className="hero-date">
              <span className="date-line" />
              {weekday.toUpperCase()} · {dateLabel.toUpperCase()}
              <span className="date-line" />
            </div>

            <div className="hero-actions">
              <button
                className="round-link solid"
                onClick={() => navTo('story')}
              >
                Discover our day <span>↓</span>
              </button>

              <button className="round-link" onClick={addToCalendar}>
                Save the date <span>↗</span>
              </button>
            </div>
          </div>

          <div className="hero-side-note">
            A NEW CHAPTER BEGINS · {weddingDate.getFullYear()}
          </div>

          <div className="hero-bottom">
            <span>SCROLL TO EXPLORE</span>
            <span className="scroll-line" />
          </div>

          <div className="hero-seal" aria-hidden="true">
            C<span>♡</span>S
          </div>
        </section>

        {/* OUR STORY */}
        <section className="intro section-pad" id="story">
          <div className="section-kicker">01 / THE BEGINNING</div>

          <div className="intro-copy">
            <div className="ornament">✧　❀　✧</div>
            <p className="eyebrow">A little note from us</p>

            <h2>
              Some stories are
              <br />
              <em>written in the stars.</em>
            </h2>

            <p className="body-copy">
              With the blessings of our elders and the love of our families,
              we are delighted to invite you to share in the joy of our
              wedding celebration. A new journey begins, and it would mean
              the world to have you with us.
            </p>

            <div className="signature">
              With love, <strong>Chandru S & Swetha B</strong>
            </div>
          </div>

          <div className="intro-photo-wrap">
            <img src="/images/1.jpg" decoding="async" alt="Chandru S and Swetha B" />
            <span className="photo-caption">A moment to remember</span>
            <span className="photo-flower">✿</span>
          </div>
        </section>

        {/* WEDDING CALENDAR */}
        <WeddingCalendar
          weekday={weekday}
          dateLabel={dateLabel}
          onAdd={addToCalendar}
          onShare={shareInvite}
          linkCopied={linkCopied}
        />

        {/* FAMILIES */}
        <section className="families section-pad" id="families">
          <div className="center-heading">
            <p className="eyebrow">03 / OUR ROOTS</p>
            <h2>Two families, <em>one celebration.</em></h2>
            <p className="body-copy">
              A day made even more special by the people who shaped our lives.
            </p>
          </div>

          <div className="family-grid">
            <article className="family-card">
              <div className="family-icon">❀</div>
              <p className="eyebrow">The Groom's Family</p>
              <h3>Chandru S</h3>
              <div className="thin-rule" />
              <p className="family-label">Son of</p>
              <p className="family-names">Sivalingam <span>&</span> Anitha</p>
            </article>

            <div className="family-heart">♡</div>

            <article className="family-card">
              <div className="family-icon">✿</div>
              <p className="eyebrow">The Bride</p>
              <h3>Swetha B</h3>
              <div className="thin-rule" />
              <p className="family-label">Daughter of</p>
              <p className="family-names">Balakrishnan <span>&</span> Selvi</p>
            </article>
          </div>

          <p className="family-note">Together, we welcome you.</p>
        </section>

        {/* COUNTDOWN */}
        <Countdown
          target={weddingDate}
          weekday={weekday}
          dateLabel={dateLabel}
          onAdd={addToCalendar}
        />

        {/* CELEBRATION */}
        <section className="celebration section-pad">
          <div className="section-kicker">05 / THE CELEBRATION</div>

          <div className="celebration-layout">
            <div className="celebration-photo">
              <img src="/images/2.jpg" loading="lazy" decoding="async" alt="The couple celebrating" />
              <span className="photo-stamp">LOVE<br />2027</span>
            </div>

            <div className="celebration-copy">
              <p className="eyebrow">A day filled with blessings</p>
              <h2>Join us for<br /><em>our wedding.</em></h2>

              <p className="body-copy">
                Your presence will make our special day brighter. We look
                forward to celebrating with laughter, traditions, blessings
                and memories that will stay with us forever.
              </p>

              <div className="event-detail">
                <span className="detail-icon">✧</span>
                <div>
                  <small>THE WEDDING DAY</small>
                  <strong>{weekday}, {dateLabel}</strong>
                  <p>Venue and ceremony timings will be shared soon.</p>
                </div>
              </div>

              <div className="event-detail">
                <span className="detail-icon">⌖</span>
                <div>
                  <small>THE VENUE</small>
                  <strong>Meenakshi Kalyana Mandabam(marriage Hall), Tamil Nadu</strong>
                  <p>We are looking forward to welcoming you.</p>
                </div>
              </div>

              <button className="text-link" onClick={addToCalendar}>
                Keep the date close <span>↗</span>
              </button>
            </div>

          </div>
        </section>

        {/* VENUE MAP */}
        <section className="venue-map-section section-pad">
          <div className="venue-map-heading">
            <span className="section-eyebrow">LOCATION</span>
            <h2>Find Your Way <em>to Us</em></h2>
            <p>We would be delighted to celebrate our special day with you.</p>
          </div>

          <div className="venue-map-card">
            <div className="venue-map-info">
              <span className="venue-map-icon">⌖</span>
              <div>
                <small>WEDDING VENUE</small>
                <h3>Meenakshi Kalyana Mandabam</h3>
                <p>Musiri, Tamil Nadu</p>
              </div>
              <a
                href="https://www.google.com/maps/place/Meenakshi+Kalyana+Mandabam(marriage+Hall)/@10.9623032,78.4402613,120m/data=!3m1!1e3!4m15!1m8!3m7!1s0x3baa4f8e2e89abcf:0x2bc0fe18d3cfa27b!2sMusiri,+Tamil+Nadu!3b1!8m2!3d10.9515682!4d78.441934!16zL20vMGY1cTRs!3m5!1s0x3baa4f9811bdbc61:0x8898cbbb857a20bc!8m2!3d10.9626076!4d78.4402451!16s%2Fg%2F11c6_x7bth"
                target="_blank"
                rel="noopener noreferrer"
                className="venue-directions-btn"
              >
                Get Directions ↗
              </a>
            </div>

            <div className="venue-map-frame">
              <iframe
                title="Meenakshi Kalyana Mandabam Map"
                src="https://maps.google.com/maps?q=10.9626076,78.4402451&z=17&output=embed"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                loading="lazy"
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </section>

        {/* GALLERY */}
        <section className="gallery-section section-pad" id="gallery">
          <div className="center-heading">
            <p className="eyebrow">06 / LITTLE MOMENTS</p>
            <h2>Frames of <em>happiness.</em></h2>
            <p className="body-copy">A few memories, a lifetime of love.</p>
          </div>

          <div className="gallery-grid">
            {gallery.map((photo, i) => (
              <button
                className={`gallery-item gallery-item-${i + 1}`}
                key={photo.src}
                onClick={() => setActivePhoto(photo)}
                aria-label={`Open photo ${i + 1}`}
              >
                <img src={photo.src} alt={photo.alt} loading="lazy" decoding="async" />
                <span>0{i + 1} <i>↗</i></span>
              </button>
            ))}
          </div>
        </section>

        {/* 07 / WISH LANTERNS */}
        <Wishes />

        {/* FINALE */}
        <section className="finale">
          <div className="finale-art" />

          <div className="finale-content">
            <p className="eyebrow">UNTIL WE MEET</p>
            <h2>
              We can't wait<br />
              to celebrate <em>with you.</em>
            </h2>

            <div className="finale-monogram">
              C <span>♡</span> S
            </div>

            <p className="finale-date">{numeric}</p>

            <button
              className="outline-button light"
              onClick={addToCalendar}
            >
              Save our date <span>↗</span>
            </button>
          </div>
        </section>

      </main>

      <footer className="wedding-footer">
       <span>MADE WITH LOVE<VisitCount /></span>

        <div className="footer-mark">
          C <i>&</i> S
        </div>

        <a
          href="https://arunakr.vercel.app"
          target="_blank"
          rel="noopener noreferrer"
          className="crafted-credit"
        >
          Crafted with <span>♥</span> by <strong>ASR</strong>
          <span className="credit-arrow">↗</span>
        </a>
      </footer>

      {/* PHOTO LIGHTBOX */}
      {activePhoto && (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          onClick={() => setActivePhoto(null)}
        >
          <button
            className="lightbox-close"
            onClick={() => setActivePhoto(null)}
            aria-label="Close"
          >
            ×
          </button>

          <img src={activePhoto.src} alt={activePhoto.alt} />
        </div>
      )}

    </div>
  );
}

export default App;