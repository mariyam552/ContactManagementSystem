import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { FaUsers, FaThLarge, FaUserPlus, FaFileImport, FaCog, FaSignOutAlt } from 'react-icons/fa';
import { clearSession, getStoredUser, isAdmin } from '../lib/api';
import UserAvatar from '../components/UserAvatar';

const Sidebar = () => {
  const navigate = useNavigate();
  const admin = isAdmin();
  const user = getStoredUser();
  const displayName = user.name || user.email || 'User';

  const handleLogout = () => {
    clearSession();
    navigate('/login', { replace: true });
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-icon"><FaUsers /></div>
        <div className="brand-text">ContactHub</div>
      </div>

      <nav className="sidebar-nav">
        <NavLink to="/dashboard" className="nav-item">
          <FaThLarge /> <span>Dashboard</span>
        </NavLink>
        <NavLink to="/contacts" className="nav-item">
          <FaUsers /> <span>Contacts</span>
        </NavLink>
        {admin && (
          <NavLink to="/contacts/new" className="nav-item">
            <FaUserPlus /> <span>Add Contact</span>
          </NavLink>
        )}
        {admin && (
          <NavLink to="/import-export" className="nav-item">
            <FaFileImport /> <span>Import / Export</span>
          </NavLink>
        )}
        <NavLink to="/settings" className="nav-item">
          <FaCog /> <span>Settings</span>
        </NavLink>
      </nav>

      <div className="sidebar-user">
        <UserAvatar />
        <div>
          <strong>{displayName}</strong>
          <span>{admin ? 'Admin' : 'User'} · Online</span>
        </div>
      </div>

      <button type="button" className="nav-item logout-btn" onClick={handleLogout}>
        <FaSignOutAlt /> <span>Logout</span>
      </button>
    </aside>
  );
};

export default Sidebar;
