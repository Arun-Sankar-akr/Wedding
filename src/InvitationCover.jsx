import React from 'react';
import './InvitationCover.css';

function InvitationCover({ onOpen }) {
  return (
    <div className="invitation-page">
      <section className="invitation-cover">
        <div className="cover-background" />
        <div className="cover-overlay" />

        <div className="cover-petals" aria-hidden="true">
          {Array.from({ length: 12 }, (_, i) => (
            <span key={i} style={{ '--i': i }} />
          ))}
        </div>

        <div className="invite-arch">
          {/* Vel, the spear of Lord Murugan */}
          <svg className="invite-vel" viewBox="0 0 24 48" aria-hidden="true">
            <path d="M12 1C18 9 22 15 19 22c-1.5 4-4 5-7 6-3-1-5.500-2-7-6C2 15 6 9 12 1Z" />
            <path d="M11 27h2v20h-2zM7 31h10v2H7z" />
          </svg>

          <p className="invite-blessing">With the blessings of Lord Murugan</p>
          <p className="invite-families">Together with our beloved families</p>

          <h1 className="invite-names">
            <span>Swetha B</span>
            <em>&amp;</em>
            <span>Chandru S</span>
          </h1>

          <p className="invite-text">We invite you to celebrate our wedding</p>

          <div className="invite-date">
            <span>Thursday</span>
            <strong>28</strong>
            <span>January 2027</span>
          </div>

          <button type="button" className="invite-btn" onClick={onOpen}>
            Open invitation
          </button>
        </div>
      </section>
    </div>
  );
}

export default InvitationCover;