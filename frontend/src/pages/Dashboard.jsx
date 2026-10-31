import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaUsers, FaUser, FaBriefcase, FaLayerGroup, FaChevronRight } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { api, authHeaders, getStoredUser, errorMessage } from '../lib/api';
import { CATEGORIES, categoryOf, categoryClass, fullName, initials } from '../lib/contacts';
import './pages.css';

const greeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  return 'Good Evening';
};

const Dashboard = () => {
  const navigate = useNavigate();
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);

  const user = getStoredUser();
  const firstName = (user.name || user.email || 'there').split(' ')[0];

  useEffect(() => {
    api
      .get('/contacts', { headers: authHeaders() })
      .then((res) => setContacts(res.data))
      .catch((err) => toast.error(errorMessage(err, 'Failed to load contacts')))
      .finally(() => setLoading(false));
  }, []);

  const counts = { Personal: 0, Professional: 0, Others: 0 };
  contacts.forEach((c) => counts[categoryOf(c)]++);
  const total = contacts.length;
  const shown = (n) => (loading ? '—' : n);

  // Backend has no timestamp, so "recent" = most recently created (highest id)
  const recent = [...contacts].sort((a, b) => (b.id || 0) - (a.id || 0)).slice(0, 5);

  const stats = [
    { label: 'Total Contacts', value: shown(total), icon: <FaUsers />, tone: 'blue' },
    { label: 'Personal', value: shown(counts.Personal), icon: <FaUser />, tone: 'purple' },
    { label: 'Professional', value: shown(counts.Professional), icon: <FaBriefcase />, tone: 'green' },
    { label: 'Others', value: shown(counts.Others), icon: <FaLayerGroup />, tone: 'amber' },
  ];

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>{greeting()}, {firstName}! 👋</h1>
          <p className="sub">Here's what's happening with your contacts today.</p>
        </div>
      </div>

      <div className="stat-grid">
        {stats.map((s) => (
          <div className="card stat-card" key={s.label}>
            <div>
              <div className="stat-label">{s.label}</div>
              <div className="stat-value">{s.value}</div>
            </div>
            <div className={`stat-icon ${s.tone}`}>{s.icon}</div>
          </div>
        ))}
      </div>

      <div className="two-col">
        <section className="card">
          <h3 className="section-title">Contacts by Category</h3>
          {CATEGORIES.map((cat) => {
            const n = counts[cat];
            const pct = total ? Math.round((n / total) * 100) : 0;
            return (
              <div className="bar-row" key={cat}>
                <div className="bar-label">
                  <span>{cat}</span>
                  <strong>{shown(n)}</strong>
                </div>
                <div className="bar-track">
                  <div className={`bar-fill ${cat.toLowerCase()}`} style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </section>

        <section className="card">
          <h3 className="section-title">Recent Contacts</h3>
          {!loading && recent.length === 0 && <div className="empty-state">No contacts yet.</div>}
          {recent.map((c) => (
            <div key={c.id} className="recent-row" onClick={() => navigate(`/contacts/${c.id}`)}>
              <div className="avatar">{initials(c)}</div>
              <div className="meta">
                <strong>{fullName(c)}</strong>
                <span>{c.email}</span>
              </div>
              <span className={`badge ${categoryClass(categoryOf(c))}`}>{categoryOf(c)}</span>
              <FaChevronRight style={{ color: 'var(--muted)', fontSize: 11 }} />
            </div>
          ))}
        </section>
      </div>
    </div>
  );
};

export default Dashboard;
