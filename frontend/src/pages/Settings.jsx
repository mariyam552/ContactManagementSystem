import React, { useState } from 'react';
import { FaEye, FaEyeSlash, FaUserCircle } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { api, authHeaders, getStoredUser, getRole, errorMessage } from '../lib/api';
import AvatarPicker from '../components/AvatarPicker';
import './pages.css';

const NOTIF_KEY = 'notificationPrefs';
const DEFAULT_PREFS = { emailOnNewContact: true, emailOnUpdate: false, weeklySummary: true };

const loadPrefs = () => {
  try {
    return { ...DEFAULT_PREFS, ...JSON.parse(localStorage.getItem(NOTIF_KEY)) };
  } catch {
    return DEFAULT_PREFS;
  }
};

const Settings = () => {
  const user = getStoredUser();
  const isAdminRole = getRole() === 'ROLE_ADMIN';
  const [tab, setTab] = useState('profile');

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Settings</h1>
          <p className="sub">Manage your account and application preferences.</p>
        </div>
      </div>

      <section className="card">
        <div className="tabs">
          {['profile', 'password', 'notifications'].map((t) => (
            <button key={t} type="button" className={`tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
              {t === 'profile' ? 'Profile' : t === 'password' ? 'Change Password' : 'Notifications'}
            </button>
          ))}
        </div>

        {tab === 'profile' && (
          <div className="profile-layout">
            <ProfileTab user={user} isAdminRole={isAdminRole} />
            <AvatarPicker />
          </div>
        )}
        {tab === 'password' && <PasswordTab email={user.email} />}
        {tab === 'notifications' && <NotificationsTab />}
      </section>
    </div>
  );
};

const ProfileTab = ({ user, isAdminRole }) => (
  <div>
    <div className="settings-profile">
      <FaUserCircle style={{ fontSize: 64, color: 'var(--secondary)' }} />
      <div>
        <h3>{user.name || 'User'}</h3>
        <span className="muted">{isAdminRole ? 'Administrator' : 'User'}</span>
      </div>
    </div>
    <div className="info-grid">
      <div className="field">
        <label>Full Name</label>
        <div className="readonly-value">{user.name || '—'}</div>
      </div>
      <div className="field">
        <label>Email</label>
        <div className="readonly-value">{user.email || '—'}</div>
      </div>
      <div className="field">
        <label>Role</label>
        <div className="readonly-value">{isAdminRole ? 'Admin' : 'User'}</div>
      </div>
    </div>
    <p className="hint">Profile details are managed by your account. Use the Change Password tab to update your password.</p>
  </div>
);

const PasswordTab = ({ email }) => {
  const [form, setForm] = useState({ current: '', next: '', confirm: '' });
  const [show, setShow] = useState({ current: false, next: false, confirm: false });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const update = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const toggle = (key) => setShow({ ...show, [key]: !show[key] });

  const handleSave = async (e) => {
    e.preventDefault();
    const next = {};
    if (!form.current) next.current = 'Current password is required';
    if (!form.next) next.next = 'New password is required';
    if (!form.confirm) next.confirm = 'Please confirm the new password';
    if (form.next && form.confirm && form.next !== form.confirm) next.confirm = 'Passwords do not match';
    setErrors(next);
    if (Object.keys(next).length) return;

    setSaving(true);
    try {
      await api.post(
        '/auth/change-password',
        { email, currentPassword: form.current, newPassword: form.next },
        { headers: authHeaders() }
      );
      toast.success('Password changed successfully');
      setForm({ current: '', next: '', confirm: '' });
    } catch (err) {
      toast.error(errorMessage(err, 'Failed to change password'));
    } finally {
      setSaving(false);
    }
  };

  const field = (key, label, placeholder, errKey) => (
    <div className={`field ${errors[errKey] ? 'has-error' : ''}`}>
      <label htmlFor={key}>{label}</label>
      <div className="password-wrap">
        <input
          id={key}
          type={show[key] ? 'text' : 'password'}
          placeholder={placeholder}
          value={form[key]}
          onChange={update(key)}
        />
        <span className="eye" role="button" onClick={() => toggle(key)} aria-label="Toggle password visibility">
          {show[key] ? <FaEye /> : <FaEyeSlash />}
        </span>
      </div>
      {errors[errKey] && <span className="error-text">{errors[errKey]}</span>}
    </div>
  );

  return (
    <form onSubmit={handleSave} noValidate style={{ maxWidth: 420 }}>
      {field('current', 'Current Password', 'Enter current password', 'current')}
      {field('next', 'New Password', 'Create a new password', 'next')}
      {field('confirm', 'Confirm New Password', 'Confirm new password', 'confirm')}
      <button type="submit" className="btn btn-primary" disabled={saving}>
        {saving ? 'Saving...' : 'Update Password'}
      </button>
    </form>
  );
};

const NotificationsTab = () => {
  const [prefs, setPrefs] = useState(loadPrefs);

  const toggle = (key) => {
    const next = { ...prefs, [key]: !prefs[key] };
    setPrefs(next);
    try {
      localStorage.setItem(NOTIF_KEY, JSON.stringify(next));
    } catch {
      /* storage blocked: preference applies for this visit only */
    }
  };

  const rows = [
    { key: 'emailOnNewContact', title: 'Email me when a contact is added', desc: 'Get an email whenever a new contact is saved.' },
    { key: 'emailOnUpdate', title: 'Email me when a contact is updated', desc: 'Get an email whenever a contact is edited.' },
    { key: 'weeklySummary', title: 'Weekly summary', desc: 'A short weekly recap of your contacts.' },
  ];

  return (
    <div style={{ maxWidth: 560 }}>
      {rows.map((r) => (
        <div className="toggle-row" key={r.key}>
          <div>
            <strong>{r.title}</strong>
            <span>{r.desc}</span>
          </div>
          <label className="switch">
            <input type="checkbox" checked={prefs[r.key]} onChange={() => toggle(r.key)} />
            <span className="slider" />
          </label>
        </div>
      ))}
      <p className="hint" style={{ marginTop: 12 }}>
        These preferences are saved on this device only.
      </p>
    </div>
  );
};

export default Settings;
