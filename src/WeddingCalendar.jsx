import React, { useEffect, useRef, useState } from 'react';
import './WeddingCalendar.css';

const DAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const MAP = 'https://www.google.com/maps?q=10.9626076,78.4402451';

// December days that have already passed
function passedInDecember() {
  const now = new Date();
  if (now.getFullYear() > 2026) return 31;
  if (now.getFullYear() === 2026 && now.getMonth() === 11) return now.getDate() - 1;
  return 0;
}

// One calendar page: photo, month, dates
function Page({ photo, alt, title, year, blanks, dayClass, mark, foot }) {
  return (
    <>
      <div className="wc-pic"><img src={photo} alt={alt} decoding="async" /></div>
      <h3 className="wc-month">{title} <span>{year}</span></h3>
      <div className="wc-sheet">
        <div className="rc-weekdays">{DAYS.map((d) => <span key={d}>{d}</span>)}</div>
        <div className="rc-days">
          {Array.from({ length: blanks }, (_, i) => <span key={`b${i}`} />)}
          {Array.from({ length: 31 }, (_, i) => (
            <div key={i} className={`rc-day ${dayClass(i + 1)}`}>
              {i + 1}
              {mark?.(i + 1)}
            </div>
          ))}
        </div>
        <p className="wc-sign">{foot}</p>
      </div>
    </>
  );
}

export default function WeddingCalendar({ weekday, dateLabel, onAdd, onShare, linkCopied }) {
  const [turned, setTurned] = useState(false);
  const calRef = useRef(null);
  const passed = passedInDecember();

  // Turn December -> January once the calendar is half visible
  useEffect(() => {
    let timer;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          timer = setTimeout(() => setTurned(true), 900);
          io.disconnect();
        }
      },
      { threshold: 0.5 }
    );
    io.observe(calRef.current);
    return () => {
      io.disconnect();
      clearTimeout(timer);
    };
  }, []);

  const toggle = () => setTurned((t) => !t);

  return (
    <section className="wc" id="wedding-calendar">
      <header className="wc-head">
        <h2>A beautiful day, <em>a forever beginning.</em></h2>
        <p>
          Every beautiful story has a special date. Ours is a day filled with
          love, laughter, blessings and the beginning of forever.
        </p>
      </header>

      <div className="wc-body">
        <div className="rc-hang">
          <svg className="rc-string" viewBox="0 0 440 80" aria-hidden="true">
            <path d="M220 8 L52 80" />
            <path d="M220 8 L388 80" />
            <circle cx="220" cy="8" r="6" className="rc-nail-head" />
          </svg>

          <div
            ref={calRef}
            className={`rc-calendar ${turned ? 'is-turned' : ''}`}
            onClick={toggle}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                toggle();
              }
            }}
            role="button"
            tabIndex={0}
            aria-pressed={turned}
            aria-label="Turn the calendar page. Wedding day: 28 January 2027"
          >
            <div className="rc-coils" aria-hidden="true">
              {Array.from({ length: 9 }, (_, i) => <span key={i} />)}
            </div>

            <div className="rc-jan">
              <Page
                photo="/images/G1.jpeg"
                alt="Chandru S and Swetha B"
                title="January"
                year="2027"
                blanks={5}
                dayClass={(d) => (d === 28 ? 'rc-wedding' : '')}
                mark={(d) => d === 28 && (
                  <svg className="rc-pen" viewBox="0 0 60 60" aria-hidden="true">
                    <path pathLength="1" d="M30 5 C47 3 58 17 55 32 C52 47 38 57 25 54 C10 51 2 38 6 24 C10 11 24 6 38 9" />
                  </svg>
                )}
                foot={<>Chandru S <i>&amp;</i> Swetha B</>}
              />
              <div className="rc-jan-shade" aria-hidden="true" />
            </div>

            <div className="rc-turn" aria-hidden={turned}>
              <div className="rc-face rc-front">
                <Page
                  photo="/images/G3.jpeg"
                  alt=""
                  title="December"
                  year="2026"
                  blanks={2}
                  dayClass={(d) => (d <= passed ? 'rc-crossed' : '')}
                  foot={<>The last page before <i>forever</i></>}
                />
                <div className="rc-front-shade" aria-hidden="true" />
              </div>
              <div className="rc-face rc-back" aria-hidden="true" />
            </div>
          </div>

          <p className="rc-hint">{turned ? 'Tap to see December' : 'Tap to turn the page'}</p>
        </div>

        <div className="wc-details">
          <dl>
            <div>
              <dt>The day</dt>
              <dd>{weekday}<strong>{dateLabel}</strong></dd>
            </div>
            <div>
              <dt>The venue</dt>
              <dd><strong>Meenakshi Kalyana Mandabam</strong>Musiri, Tamil Nadu</dd>
            </div>
          </dl>
          <p className="wc-note">Ceremony timings and further details will be shared with you soon.</p>
          <div className="wc-actions">
            <button type="button" className="solid" onClick={onAdd}>Add to calendar</button>
            <a href={MAP} target="_blank" rel="noopener noreferrer">Directions</a>
            <button type="button" className="wide" onClick={onShare}>
              {linkCopied ? 'Link copied' : 'Share this invitation'}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}