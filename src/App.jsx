
import React, { useEffect, useMemo, useState } from 'react';
import InvitationCover from './InvitationCover';
import Wishes from './components/Wishes.jsx';
import './hero.css';

const WEDDING_ISO = '2027-01-28T09:00:00+05:30';
const weddingDate = new Date(WEDDING_ISO);
const TZ = 'Asia/Kolkata';

const gallery = [
  { src: '/images/couple-closeup.jpg', alt: 'Swetha B and Chandru S together' },
  { src: '/images/couple-portrait.jpg', alt: 'A portrait of the couple' },
  { src: '/images/couple-flowers.jpg', alt: 'The couple holding flowers' },
  { src: '/images/couple-full.jpg', alt: 'Swetha B and Chandru S standing together' },
  { src: '/images/couple-side.jpg', alt: 'A candid moment together' },
];

function getCountdown() {
  const diff = Math.max(0, weddingDate.getTime() - Date.now());

  return {
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff % 86400000) / 3600000),
    minutes: Math.floor((diff % 3600000) / 60000),
    seconds: Math.floor((diff % 60000) / 1000),
  };
}

const icsStamp = (d) =>
  d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

function App() {
  const [invitationOpened, setInvitationOpened] = useState(false);
  const [countdown, setCountdown] = useState(getCountdown);
  const [menuOpen, setMenuOpen] = useState(false);
  const [wishName, setWishName] = useState('');
  const [wishText, setWishText] = useState('');

  // const [wishes, setWishes] = useState(() => {
  //   try {
  //     return JSON.parse(localStorage.getItem('sc-wedding-wishes') || '[]');
  //   } catch {
  //     return [];
  //   }
  // });

  const [activePhoto, setActivePhoto] = useState(null);

  // OPEN INVITATION: show the main wedding website
  const handleOpenInvitation = () => {
    setInvitationOpened(true);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown(getCountdown());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // useEffect(() => {
  //   try {
  //     localStorage.setItem('sc-wedding-wishes', JSON.stringify(wishes));
  //   } catch {
  //     // Storage blocked
  //   }
  // }, [wishes]);

  useEffect(() => {
    if (!activePhoto) return;

    const onKey = (e) => {
      if (e.key === 'Escape') setActivePhoto(null);
    };

    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activePhoto]);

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
      'PRODID:-//Swetha B and Chandru S//Wedding//EN',
      'BEGIN:VEVENT',
      'UID:Swetha B-Chandru S-wedding@invite',
      `DTSTAMP:${icsStamp(new Date())}`,
      `DTSTART:${icsStamp(weddingDate)}`,
      `DTEND:${icsStamp(end)}`,
      'SUMMARY:Wedding of Swetha B and Chandru S',
      'DESCRIPTION:With love\\, we invite you to celebrate the wedding of Swetha B and Chandru S.',
      'LOCATION:Meenakshi Kalyana Mandabam(marriage Hall), Tamil Nadu, India',
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');

    const url = URL.createObjectURL(
      new Blob([ics], { type: 'text/calendar;charset=utf-8' })
    );

    const a = document.createElement('a');
    a.href = url;
    a.download = 'Swetha-B-and-Chandru S-Wedding.ics';

    document.body.appendChild(a);
    a.click();
    a.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  // const submitWish = (e) => {
  //   e.preventDefault();

  //   if (!wishName.trim() || !wishText.trim()) return;

  //   setWishes((previous) => [
  //     {
  //       name: wishName.trim(),
  //       message: wishText.trim(),
  //       id: Date.now(),
  //     },
  //     ...previous,
  //   ].slice(0, 12));

  //   setWishName('');
  //   setWishText('');
  // };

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

  // IMPORTANT: Show invitation cover first.
  if (!invitationOpened) {
    return <InvitationCover onOpen={handleOpenInvitation} />;
  }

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
          S <i>&</i> C<span className="brand-dot">.</span>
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
              <span className="h1-line">Swetha B</span>
              <span className="h1-line h1-second">
                <em>&</em> Chandru S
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
            S<span>♡</span>C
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
              With love, <strong>Swetha B & Chandru S</strong>
            </div>
          </div>

          <div className="intro-photo-wrap">
            <img src="/images/couple-closeup.jpg" alt="Swetha B and Chandru S" />
            <span className="photo-caption">A moment to remember</span>
            <span className="photo-flower">✿</span>
          </div>
        </section>

        {/* STORYBOOK CALENDAR */}
        <section className="storybook-calendar" id="wedding-calendar">

          <div className="calendar-decorations" aria-hidden="true">
            <span className="calendar-petal petal-one">✿</span>
            <span className="calendar-petal petal-two">❀</span>
            <span className="calendar-petal petal-three">✧</span>
            <span className="calendar-petal petal-four">✿</span>
            <span className="calendar-butterfly">🦋</span>
          </div>

          <div className="storybook-calendar-inner">

            <div className="calendar-intro">
              <p className="eyebrow">02 / A DATE TO REMEMBER</p>
              <div className="calendar-ornament">✧　❀　✧</div>

              <h2>
                A beautiful day,
                <br />
                <em>a forever beginning.</em>
              </h2>

              <p className="body-copy">
                Every beautiful story has a special date.
                Ours is a day filled with love, laughter,
                blessings and the beginning of forever.
              </p>

              <div className="calendar-love-note">
                <span>OUR SPECIAL DAY</span>
                <strong>28</strong>
                <p>THURSDAY · JANUARY 2027</p>
                <div className="calendar-heart">♡</div>
              </div>

              <p className="calendar-signature">
                Counting every moment until we meet you.
              </p>
            </div>

            <div className="storybook-calendar-card">

              <div className="calendar-sky">
                <div className="calendar-sun" />
                <div className="calendar-cloud cloud-one" />
                <div className="calendar-cloud cloud-two" />

                <span className="calendar-bird bird-one">⌁</span>
                <span className="calendar-bird bird-two">⌁</span>

                <div className="calendar-month-heading">
                  <span>OUR WEDDING MONTH</span>
                  <h3>January <i>2027</i></h3>
                  <p>A little month filled with a lot of love.</p>
                </div>
              </div>

              <div className="calendar-paper">
                <div className="calendar-weekdays">
                  {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map(
                    (day) => <span key={day}>{day}</span>
                  )}
                </div>

                <div className="calendar-days">
                  {Array.from({ length: 5 }, (_, i) => (
                    <span className="calendar-empty" key={`empty-${i}`} />
                  ))}

                  {Array.from({ length: 31 }, (_, i) => {
                    const day = i + 1;

                    return (
                      <div
                        key={day}
                        className={`calendar-day ${day === 28 ? 'wedding-day' : ''
                          }`}
                        aria-label={
                          day === 28
                            ? 'January 28, 2027 - Wedding day'
                            : `January ${day}, 2027`
                        }
                      >
                        {day}
                        {day === 28 && (
                          <span className="wedding-day-flower">✿</span>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="calendar-bottom-note">
                  <span>✧</span>
                  <p>THE DAY OUR FOREVER BEGINS</p>
                  <span>✧</span>
                </div>
              </div>

              <div className="calendar-card-footer">
                <span>WITH LOVE,</span>
                <strong>Swetha B <i>&</i> Chandru S</strong>
              </div>
            </div>
          </div>

          <div className="calendar-ground-decoration" aria-hidden="true">
            <span>✿</span>
            <span>❀</span>
            <span>✿</span>
            <span>❀</span>
          </div>
        </section>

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
        <section className="countdown-section" id="the-day">
          <div className="countdown-backdrop" />

          <div className="countdown-content">
            <p className="eyebrow">04 / MARK THE DAY</p>
            <h2>Our forever begins in</h2>

            <div className="countdown-grid">
              {Object.entries(countdown).map(([unit, value]) => (
                <div className="count-box" key={unit}>
                  <strong>{String(value).padStart(2, '0')}</strong>
                  <span>{unit}</span>
                </div>
              ))}
            </div>

            <div className="count-date">
              <span>✧</span> {dateLabel} <span>✧</span>
            </div>

            <button className="outline-button" onClick={addToCalendar}>
              Add to calendar <span>↗</span>
            </button>
          </div>

          <div className="countdown-flower flower-one">✿</div>
          <div className="countdown-flower flower-two">❀</div>
        </section>

        {/* CELEBRATION */}
        <section className="celebration section-pad">
          <div className="section-kicker">05 / THE CELEBRATION</div>

          <div className="celebration-layout">
            <div className="celebration-photo">
              <img src="/images/couple-portrait.jpg" alt="The couple celebrating" />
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
                <img src={photo.src} alt={photo.alt} />
                <span>0{i + 1} <i>↗</i></span>
              </button>
            ))}
          </div>
        </section>

        {/* WISHES */}
        {/* <section className="wishes-section section-pad" id="wishes">
          <div className="wishes-inner">
            <p className="eyebrow">07 / LEAVE A LITTLE LOVE</p>
            <h2>Your wishes make<br /><em>our day brighter.</em></h2>

            <p className="body-copy">
              Send us a blessing or a few words of love as we begin this new chapter.
            </p>

            <form className="wish-form" onSubmit={submitWish}>
              <input
                value={wishName}
                onChange={(e) => setWishName(e.target.value)}
                placeholder="Your name"
                aria-label="Your name"
                required
              />

              <textarea
                value={wishText}
                onChange={(e) => setWishText(e.target.value)}
                placeholder="Write your wishes here..."
                aria-label="Your wishes"
                rows="3"
                required
              />

              <button className="solid-button" type="submit">
                Send your wishes <span>♡</span>
              </button>
            </form>

            {wishes.length > 0 && (
              <div className="wish-wall">
                <p className="eyebrow">WISHES FROM OUR LOVED ONES</p>

                <div className="wish-list">
                  {wishes.map((w) => (
                    <article className="wish-note" key={w.id}>
                      <span>“</span>
                      <p>{w.message}</p>
                      <strong>— {w.name}</strong>
                    </article>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section> */}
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
              S <span>♡</span> C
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
        <span>MADE WITH LOVE</span>

        <div className="footer-mark">
          S <i>&</i> C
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
