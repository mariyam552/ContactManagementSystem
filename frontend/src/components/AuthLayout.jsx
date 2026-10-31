import React from 'react';
import { FaBolt, FaLink, FaShieldAlt, FaUsers } from 'react-icons/fa';
import './auth.css';

const DEFAULT_BADGES = [
  { icon: <FaBolt />, label: 'Easy Access' },
  { icon: <FaShieldAlt />, label: 'Secure & Private' },
  { icon: <FaLink />, label: 'Always Connected' },
];

const AuthLayout = ({
  children,
  title = 'Your Connections,\nOur Priority',
  text = 'Manage your contacts, build relationships and stay connected, all in one place.',
  artSrc = '/sample/login-art.png',
  features,
  badges = DEFAULT_BADGES,
}) => (
  <div className="auth-shell">
    <aside className="auth-panel">
      <div className="auth-blob b1" aria-hidden="true" />
      <div className="auth-blob b2" aria-hidden="true" />
      <svg className="auth-wave" viewBox="0 0 1440 320" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0,220 C240,120 480,300 720,210 C960,120 1200,260 1440,180 L1440,320 L0,320 Z" />
        <path d="M0,270 C300,200 600,320 900,250 C1140,195 1300,270 1440,240 L1440,320 L0,320 Z" />
      </svg>

      <div className="auth-brand">
        <span className="brand-mark"><FaUsers /></span>
        ContactHub
      </div>

      <div className="auth-panel-inner">
        {title && <h2>{title}</h2>}
        {text && <p>{text}</p>}

        {artSrc && <img className="auth-art-img" src={artSrc} alt="" />}

        {features && (
          <ul className="auth-features">
            {features.map((f) => (
              <li key={f.label}>
                <span className="feat-icon">{f.icon}</span>
                {f.label}
              </li>
            ))}
          </ul>
        )}
      </div>

      {badges && (
        <div className="auth-badges">
          {badges.map((b) => (
            <span key={b.label}>{b.icon}{b.label}</span>
          ))}
        </div>
      )}
    </aside>

    <main className="auth-main">
      <div className="auth-card">{children}</div>
    </main>
  </div>
);

export default AuthLayout;
