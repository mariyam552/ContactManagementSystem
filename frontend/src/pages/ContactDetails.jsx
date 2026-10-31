import React, { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { FaArrowLeft, FaEdit, FaEnvelope, FaPhone, FaTrash } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { api, authHeaders, isAdmin, errorMessage } from '../lib/api';
import { categoryOf, categoryClass, fullName, initials } from '../lib/contacts';
import './pages.css';

const ContactDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const admin = isAdmin();

  const [contact, setContact] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [tab, setTab] = useState('details');

  useEffect(() => {
    setLoading(true);
    api
      .get(`/contacts/${id}`, { headers: authHeaders() })
      .then(({ data }) => setContact(data))
      .catch((err) => {
        if (err.response?.status === 404) setNotFound(true);
        else toast.error(errorMessage(err, 'Could not load contact'));
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleDelete = async () => {
    if (!window.confirm('Delete this contact?')) return;
    try {
      await api.delete(`/contacts/${id}`, { headers: authHeaders() });
      toast.success('Contact deleted');
      navigate('/contacts', { replace: true });
    } catch (err) {
      toast.error(errorMessage(err, 'Delete failed'));
    }
  };

  if (loading) return <div className="empty-state">Loading contact...</div>;

  if (notFound || !contact) {
    return (
      <div>
        <Link to="/contacts" className="back-link"><FaArrowLeft /> Back to Contacts</Link>
        <section className="card empty-state">This contact could not be found.</section>
      </div>
    );
  }

  const category = categoryOf(contact);

  return (
    <div>
      <button type="button" className="back-link" onClick={() => navigate('/contacts')}>
        <FaArrowLeft /> Back to Contacts
      </button>

      <section className="card">
        <div className="detail-hero">
          <div className="avatar">{initials(contact)}</div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <h2>{fullName(contact)}</h2>
              <span className={`badge ${categoryClass(category)}`}>{category}</span>
            </div>
            <div className="contact-lines">
              {contact.phone && <span><FaPhone /> {contact.phone}</span>}
              {contact.email && <span><FaEnvelope /> {contact.email}</span>}
            </div>
          </div>

          {admin && (
            <div className="actions">
              <Link to={`/contacts/${id}/edit`} className="icon-btn" title="Edit" aria-label="Edit">
                <FaEdit />
              </Link>
              <button type="button" className="icon-btn danger" onClick={handleDelete} title="Delete" aria-label="Delete">
                <FaTrash />
              </button>
            </div>
          )}
        </div>

        <div className="tabs">
          <button type="button" className={`tab ${tab === 'details' ? 'active' : ''}`} onClick={() => setTab('details')}>
            Details
          </button>
          <button type="button" className={`tab ${tab === 'notes' ? 'active' : ''}`} onClick={() => setTab('notes')}>
            Notes
          </button>
        </div>

        {tab === 'details' ? (
          <table className="detail-table">
            <tbody>
              <tr><th>Name</th><td>{fullName(contact) || '—'}</td></tr>
              <tr>
                <th>Phone</th>
                <td>
                  {contact.phone || '—'}
                  {contact.phoneLabel && <small>({contact.phoneLabel})</small>}
                </td>
              </tr>
              <tr>
                <th>Email</th>
                <td>
                  {contact.email || '—'}
                  {contact.emailLabel && <small>({contact.emailLabel})</small>}
                </td>
              </tr>
              <tr><th>Category</th><td>{category}</td></tr>
              <tr><th>Address</th><td>{contact.address || '—'}</td></tr>
            </tbody>
          </table>
        ) : (
          <p className="muted" style={{ lineHeight: 1.6 }}>
            {contact.notes || 'No notes for this contact.'}
          </p>
        )}
      </section>
    </div>
  );
};

export default ContactDetails;
