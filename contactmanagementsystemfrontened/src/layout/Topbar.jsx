import React, { useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { FaBars, FaSearch } from 'react-icons/fa';
import { getStoredUser, isAdmin } from '../lib/api';
import { initials } from '../lib/contacts';

const Topbar = ({ onToggleNav }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();
  const [term, setTerm] = useState(
    location.pathname === '/contacts' ? params.get('q') || '' : ''
  );

  const user = getStoredUser();
  const displayName = user.name || user.email || 'User';
  const role = isAdmin() ? 'Admin' : 'User';

  const handleSearch = (e) => {
    const value = e.target.value;
    setTerm(value);
    navigate(value.trim() ? `/contacts?q=${encodeURIComponent(value)}` : '/contacts', {
      replace: location.pathname === '/contacts',
    });
  };

  return (
    <header className="topbar">
      <button type="button" className="icon-only nav-toggle" onClick={onToggleNav} aria-label="Menu">
        <FaBars />
      </button>

      <div className="search-box">
        <FaSearch className="search-icon" />
        <input
          type="text"
          placeholder="Search contacts..."
          value={term}
          onChange={handleSearch}
        />
      </div>

      <div className="topbar-user">
        <div className="topbar-user-text">
          <span className="topbar-name">{displayName}</span>
          <span className="topbar-role">{role}</span>
        </div>
        <div className="avatar avatar-lg">{initials({ firstName: displayName })}</div>
      </div>
    </header>
  );
};

export default Topbar;
