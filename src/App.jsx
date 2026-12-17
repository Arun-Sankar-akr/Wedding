
import React, { useEffect, useMemo, useState, useRef } from 'react';
import InvitationCover from './InvitationCover';
import Wishes from './components/Wishes.jsx';
import './hero.css';

const WEDDING_ISO = '2027-01-28T09:00:00+05:30';
const weddingDate = new Date(WEDDING_ISO);
const TZ = 'Asia/Kolkata';

const gallery = [
  { src: '/images/G1.jpeg', alt: 'Swetha B and Chandru S together' },
  { src: '/images/G4.jpeg', alt: 'A portrait of the couple' },
  { src: '/images/G3.jpeg', alt: 'The couple holding flowers' },
  { src: '/images/G2.jpeg', alt: 'Swetha B and Chandru S standing together' },
  { src: '/images/G5.jpeg', alt: 'A candid moment together' },
];

const WEEKDAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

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

  // Calendar page turn (December -> January)
  const [calTurned, setCalTurned] = useState(false);
  const calRef = useRef(null);

  useEffect(() => {
    const el = calRef.current;
    if (!el || !invitationOpened) return;

    let timer;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          timer = setTimeout(() => setCalTurned(true), 900);
          io.disconnect();
        }
      },
      { threshold: 0.5 }
    );

    io.observe(el);
    return () => {
      io.disconnect();
      clearTimeout(timer);
    };
  }, [invitationOpened]);

  // Cross off the December days that have already passed
  const decCrossUntil = useMemo(() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth();
    if (y > 2026) return 31;
    if (y === 2026 && m === 11) return now.getDate() - 1;
    return 0;
  }, []);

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
  const [linkCopied, setLinkCopied] = useState(false);

  const shareInvite = async () => {
    const data = {
      title: 'Wedding of Swetha B and Chandru S',
      text: `You're invited to the wedding of Swetha B and Chandru S on ${dateLabel}.`,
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
            <img src="/images/1.jpg" alt="Swetha B and Chandru S" />
            <span className="photo-caption">A moment to remember</span>
            <span className="photo-flower">✿</span>
          </div>
        </section>

        {/* STORYBOOK CALENDAR */}
        {/* WEDDING CALENDAR */}
        <section className="rc-section" id="wedding-calendar">
          <div className="rc-inner">

            {/* LEFT: hanging wall calendar */}
            <div className="rc-hang">
              <svg className="rc-string" viewBox="0 0 440 80" aria-hidden="true">
                <path d="M220 8 L52 80" />
                <path d="M220 8 L388 80" />
                <circle cx="220" cy="8" r="6" className="rc-nail-head" />
              </svg>

              <div
                ref={calRef}
                className={`rc-calendar ${calTurned ? 'is-turned' : ''}`}
                onClick={() => setCalTurned((t) => !t)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setCalTurned((t) => !t);
                  }
                }}
                role="button"
                tabIndex={0}
                aria-pressed={calTurned}
                aria-label="Turn the calendar page between December 2026 and January 2027"
              >
                <div className="rc-coils" aria-hidden="true">
                  {Array.from({ length: 9 }, (_, i) => <span key={i} />)}
                </div>

                {/* JANUARY 2027 (underneath) */}
                <div className="rc-jan">
                  <div className="rc-photo">
                    <img src="/images/G1.jpeg" alt="Swetha B and Chandru S" />
                    <div className="rc-photo-shade" />
                  </div>

                  <div className="rc-month">
                    <small>THE WEDDING MONTH</small>
                    <h3>January <span>2027</span></h3>
                  </div>

                  <div className="rc-paper">
                    <div className="rc-weekdays">
                      {WEEKDAYS.map((d) => <span key={d}>{d}</span>)}
                    </div>

                    <div className="rc-days">
                      {Array.from({ length: 5 }, (_, i) => <span key={`e-${i}`} />)}

                      {Array.from({ length: 31 }, (_, i) => {
                        const day = i + 1;
                        const isWedding = day === 28;

                        return (
                          <div
                            key={day}
                            className={`rc-day ${isWedding ? 'rc-wedding' : ''}`}
                            aria-label={
                              isWedding
                                ? 'January 28, 2027 - Wedding day'
                                : `January ${day}, 2027`
                            }
                          >
                            {day}
                            {isWedding && (
                              <svg className="rc-pen" viewBox="0 0 60 60" aria-hidden="true">
                                <path
                                  pathLength="1"
                                  d="M30 5 C47 3 58 17 55 32 C52 47 38 57 25 54 C10 51 2 38 6 24 C10 11 24 6 38 9"
                                />
                              </svg>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    <div className="rc-foot">
                      <span>With love</span>
                      <strong>Swetha B <i>&</i> Chandru S</strong>
                    </div>
                  </div>

                  <div className="rc-curl" aria-hidden="true" />
                  <div className="rc-jan-shade" aria-hidden="true" />
                </div>

                {/* DECEMBER 2026 (the page that turns away) */}
                <div className="rc-turn" aria-hidden={calTurned}>
                  <div className="rc-face rc-front">
                    <div className="rc-photo">
                      <img src="/images/G3.jpeg" alt="" />
                      <div className="rc-photo-shade" />
                    </div>

                    <div className="rc-month">
                      <small>THE MONTH BEFORE</small>
                      <h3>December <span>2026</span></h3>
                    </div>

                    <div className="rc-paper">
                      <div className="rc-weekdays">
                        {WEEKDAYS.map((d) => <span key={d}>{d}</span>)}
                      </div>

                      <div className="rc-days">
                        {Array.from({ length: 2 }, (_, i) => <span key={`d-${i}`} />)}

                        {Array.from({ length: 31 }, (_, i) => {
                          const day = i + 1;
                          return (
                            <div
                              key={day}
                              className={`rc-day ${day <= decCrossUntil ? 'rc-crossed' : ''}`}
                            >
                              {day}
                            </div>
                          );
                        })}
                      </div>

                      <div className="rc-foot">
                        <span>Almost there</span>
                        <strong>The last page before <i>forever</i></strong>
                      </div>
                    </div>

                    <div className="rc-front-shade" aria-hidden="true" />
                  </div>

                  <div className="rc-face rc-back" aria-hidden="true" />
                </div>
              </div>

              <p className="rc-hint">
                {calTurned ? 'Tap to see December' : 'Tap to turn the page'}
              </p>
            </div>

            {/* RIGHT: stationery-style details */}
            {/* RIGHT: invitation card */}
            <div className="rc-copy">
              <p className="eyebrow">02 / A DATE TO REMEMBER</p>

              <h2>
                A beautiful day,
                <br />
                <em>a forever beginning.</em>
              </h2>

              <p className="body-copy">
                Every beautiful story has a special date. Ours is a day filled
                with love, laughter, blessings and the beginning of forever.
              </p>

              <div className="rk-card">
                <div className="rk-card-head">
                  <span className="rk-line" />
                  <span>SAVE THE DATE</span>
                  <span className="rk-line" />
                </div>

                <div className="rk-row">
                  <span className="rk-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24">
                      <rect x="3.5" y="5" width="17" height="15" rx="2.5" />
                      <path d="M3.5 10h17M8 3v4M16 3v4" />
                    </svg>
                  </span>
                  <div>
                    <small>THE DAY</small>
                    <strong>{weekday}, {dateLabel}</strong>
                  </div>
                </div>

                <div className="rk-row">
                  <span className="rk-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24">
                      <path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z" />
                      <circle cx="12" cy="9.5" r="2.6" />
                    </svg>
                  </span>
                  <div>
                    <small>THE VENUE</small>
                    <strong>Meenakshi Kalyana Mandabam</strong>
                    <span>Musiri, Tamil Nadu</span>
                  </div>
                </div>

                <div className="rk-note-row">
                  <span className="rk-orn" aria-hidden="true">✧</span>
                  <p>
                    Ceremony timings and further details
                    <br />
                    will be shared with you soon.
                  </p>
                  <span className="rk-orn" aria-hidden="true">✧</span>
                </div>

                <div className="rk-actions">
                  <button className="rk-btn rk-btn-solid" onClick={addToCalendar}>
                    Add to calendar <span>↗</span>
                  </button>

                  <a
                    className="rk-btn rk-btn-ghost"
                    href="https://www.google.com/maps?q=10.9626076,78.4402451"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Directions <span>↗</span>
                  </a>
                </div>

                <button className="rk-share" onClick={shareInvite}>
                  {linkCopied ? 'Link copied ✓' : 'Share this invitation'}
                  <span>♡</span>
                </button>
              </div>

              <p className="rc-note">Counting every moment until we meet you.</p>
            </div>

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
              <img src="/images/2.jpg" alt="The couple celebrating" />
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
