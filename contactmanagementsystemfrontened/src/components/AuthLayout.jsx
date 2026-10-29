import React from 'react';
import { FaUsers } from 'react-icons/fa';
import './auth.css';

const AuthLayout = ({ children }) => (
  <div className="auth-shell">
    <aside className="auth-panel">
      <div className="auth-panel-inner">
        <div className="auth-panel-icon"><FaUsers /></div>
        <h2>Contact Management System</h2>
        <p>Keep your connections organized and always within reach.</p>
      </div>
      <div className="auth-waves" aria-hidden="true" />
    </aside>
    <main className="auth-main">
      <div className="auth-card">{children}</div>
    </main>
  </div>
);

export default AuthLayout;
