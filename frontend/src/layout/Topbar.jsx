import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { FaBars, FaBell, FaSearch, FaUserPlus, FaCheckDouble, FaStar } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { api, authHeaders, getStoredUser, isAdmin, errorMessage } from '../lib/api';
import { fullName } from '../lib/contacts';
import UserAvatar from '../components/UserAvatar';

const Topbar = ({ onToggleNav }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();
  const [term, setTerm] = useState(
    location.pathname === '/contacts' ? params.get('q') || '' : ''
  );

  const [open, setOpen] = useState(false);
  const [contacts, setContacts] = useState([]);
  const [unread, setUnread] = useState(true);
  const bellRef = useRef(null);

  const user = getStoredUser();
  const displayName = user.name || user.email || 'User';
  const role = isAdmin() ? 'Admin' : 'User';

  // Notifications come from data the app already has: the newest contacts
  useEffect(() => {
    api
      .get('/contacts', { headers: authHeaders() })
      .then((res) => setContacts(res.data))
      .catch((err) => toast.error(errorMessage(err, 'Could not load notifications')));
  }, []);

  // Close the dropdown when clicking outside of it
  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => {
      if (bellRef.current && !bellRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  const newest = [...contacts].sort((a, b) => (b.id || 0) - (a.id || 0)).slice(0, 3);

  const notifications = [
    {
      id: 'welcome',
      icon: <FaStar />,
      title: `Welcome to ContactHub, ${displayName.split(' ')[0]}!`,
      meta: 'Start by adding your first contact.',
      action: () => navigate(isAdmin() ? '/contacts/new' : '/contacts'),
    },
    ...newest.map((c) => ({
      id: `contact-${c.id}`,
      icon: <FaUserPlus />,
      title: `${fullName(c) || 'New contact'} is in your list`,
      meta: c.email || c.phone || 'Contact',
      action: () => navigate(`/contacts/${c.id}`),
    })),
  ];

  const handleBellClick = () => {
    setOpen((o) => !o);
  };

  const markAllRead = () => setUnread(false);

  const openItem = (n) => {
    setOpen(false);
    n.action();
  };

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
        <div className="notif-wrap" ref={bellRef}>
          <button
            type="button"
            className="bell"
            aria-label="Notifications"
            aria-expanded={open}
            onClick={handleBellClick}
          >
            <FaBell />
            {unread && notifications.length > 0 && <span className="bell-dot" />}
          </button>

          {open && (
            <div className="notif-menu" role="dialog" aria-label="Notifications">
              <div className="notif-head">
                <strong>Notifications</strong>
                <button type="button" className="notif-clear" onClick={markAllRead}>
                  <FaCheckDouble /> Mark all read
                </button>
              </div>

              {notifications.map((n) => (
                <button type="button" key={n.id} className={`notif-item ${unread ? 'unread' : ''}`} onClick={() => openItem(n)}>
                  <span className="notif-icon">{n.icon}</span>
                  <span className="notif-text">
                    <strong>{n.title}</strong>
                    <small>{n.meta}</small>
                  </span>
                </button>
              ))}

              <button type="button" className="notif-foot" onClick={() => { setOpen(false); navigate('/contacts'); }}>
                View all contacts
              </button>
            </div>
          )}
        </div>

        <div className="topbar-user-text">
          <span className="topbar-name">{displayName}</span>
          <span className="topbar-role">{role}</span>
        </div>
        <UserAvatar className="avatar avatar-lg" />
      </div>
    </header>
  );
};

export default Topbar;
