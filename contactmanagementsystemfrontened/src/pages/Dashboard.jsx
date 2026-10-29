import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaUsers, FaUser, FaBriefcase, FaLayerGroup } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { api, authHeaders, getStoredUser, errorMessage } from '../lib/api';
import { categoryOf, categoryClass, fullName, initials } from '../lib/contacts';
import './pages.css';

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

  // Backend has no timestamp, so "recent" = most recently created (highest id)
  const recent = [...contacts].sort((a, b) => (b.id || 0) - (a.id || 0)).slice(0, 4);

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Dashboard</h1>
          <p className="sub">Welcome back, {firstName}! Here's a quick overview of your contacts.</p>
        </div>
      </div>

      <div className="stat-grid">
        <div className="card stat-card">
          <div>
            <div className="stat-label">Total Contacts</div>
            <div className="stat-value">{loading ? '—' : contacts.length}</div>
          </div>
          <div className="stat-icon blue"><FaUsers /></div>
        </div>
        <div className="card stat-card">
          <div>
            <div className="stat-label">Personal</div>
            <div className="stat-value">{loading ? '—' : counts.Personal}</div>
          </div>
          <div className="stat-icon purple"><FaUser /></div>
        </div>
        <div className="card stat-card">
          <div>
            <div className="stat-label">Professional</div>
            <div className="stat-value">{loading ? '—' : counts.Professional}</div>
          </div>
          <div className="stat-icon green"><FaBriefcase /></div>
        </div>
        <div className="card stat-card">
          <div>
            <div className="stat-label">Others</div>
            <div className="stat-value">{loading ? '—' : counts.Others}</div>
          </div>
          <div className="stat-icon amber"><FaLayerGroup /></div>
        </div>
      </div>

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
          </div>
        ))}
      </section>
    </div>
  );
};

export default Dashboard;
