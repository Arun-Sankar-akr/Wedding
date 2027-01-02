import React, { useEffect, useState } from 'react';
import './Countdown.css';

// Only this section re-renders every second, not the whole page
function getCountdown(target) {
  const diff = Math.max(0, target.getTime() - Date.now());

  return [
    ['Days', Math.floor(diff / 86400000)],
    ['Hours', Math.floor((diff % 86400000) / 3600000)],
    ['Minutes', Math.floor((diff % 3600000) / 60000)],
    ['Seconds', Math.floor((diff % 60000) / 1000)],
  ];
}

export default function Countdown({ target, dateLabel, weekday, onAdd }) {
  const [time, setTime] = useState(() => getCountdown(target));

  useEffect(() => {
    const timer = setInterval(() => setTime(getCountdown(target)), 1000);
    return () => clearInterval(timer);
  }, [target]);

  return (
    <section className="cd" id="the-day">
      <img
        className="cd-photo"
        src="/images/ghibli-couple1.png"
        alt="Chandru S and Swetha B"
        loading="lazy"
        decoding="async"
      />

      <div className="cd-ticket">
        <h2>Our forever begins in</h2>

        <div className="cd-time">
          {time.map(([label, value]) => (
            <div key={label}>
              <strong>{String(value).padStart(2, '0')}</strong>
              <span>{label}</span>
            </div>
          ))}
        </div>

        <div className="cd-foot">
          <p>{weekday}, {dateLabel}</p>
          <button type="button" onClick={onAdd}>Add to calendar</button>
        </div>
      </div>
    </section>
  );
}