import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { FaEdit, FaTrash, FaUserPlus, FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { api, authHeaders, isAdmin, errorMessage } from '../lib/api';
import { categoryOf, categoryClass, fullName, initials } from '../lib/contacts';
import './pages.css';

const PER_PAGE = 5;

const ContactList = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const term = (params.get('q') || '').trim().toLowerCase();
  const admin = isAdmin();

  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [category, setCategory] = useState('All');

  const fetchContacts = async () => {
    try {
      const { data } = await api.get('/contacts', { headers: authHeaders() });
      setContacts(data);
    } catch (err) {
      toast.error(errorMessage(err, 'Failed to fetch contacts'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContacts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => setPage(1), [term, category]);

  const filtered = useMemo(() => {
    return contacts.filter((c) => {
      if (category !== 'All' && categoryOf(c) !== category) return false;
      if (!term) return true;
      return [c.firstName, c.lastName, c.email, c.phone, c.address]
        .filter(Boolean)
        .some((v) => v.toLowerCase().includes(term));
    });
  }, [contacts, term, category]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * PER_PAGE;
  const visible = filtered.slice(start, start + PER_PAGE);

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    if (!window.confirm('Delete this contact?')) return;
    try {
      await api.delete(`/contacts/${id}`, { headers: authHeaders() });
      toast.success('Contact deleted');
      setContacts((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      toast.error(errorMessage(err, 'Delete failed'));
    }
  };

  return (
    <div>
      <div className="page-head">
        <h1>Contacts</h1>
        {admin && (
          <Link to="/contacts/new" className="btn btn-primary">
            <FaUserPlus /> Add Contact
          </Link>
        )}
      </div>

      <div className="list-toolbar">
        <select
          className="toolbar-select"
          aria-label="Filter by category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="All">All Categories</option>
          <option value="Personal">Personal</option>
          <option value="Professional">Professional</option>
          <option value="Others">Others</option>
        </select>
      </div>

      <section className="card">
        <div className="table-wrap">
          <table className="contacts-table">
            <thead>
              <tr>
                <th>Name</th>
                <th className="hide-sm">Phone</th>
                <th className="hide-sm">Email</th>
                <th>Category</th>
                {admin && <th style={{ textAlign: 'right' }}>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {visible.map((c) => (
                <tr key={c.id} onClick={() => navigate(`/contacts/${c.id}`)}>
                  <td>
                    <div className="contact-name">
                      <div className="avatar">{initials(c)}</div>
                      <div>
                        {fullName(c)}
                        {c.address && <small>{c.address}</small>}
                      </div>
                    </div>
                  </td>
                  <td className="hide-sm">{c.phone}</td>
                  <td className="hide-sm">{c.email}</td>
                  <td>
                    <span className={`badge ${categoryClass(categoryOf(c))}`}>{categoryOf(c)}</span>
                  </td>
                  {admin && (
                    <td>
                      <div className="row-actions">
                        <button
                          type="button"
                          title="Edit"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/contacts/${c.id}/edit`);
                          }}
                        >
                          <FaEdit />
                        </button>
                        <button
                          type="button"
                          title="Delete"
                          className="danger"
                          onClick={(e) => handleDelete(e, c.id)}
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>

          {!loading && visible.length === 0 && (
            <div className="empty-state">
              {term ? `No contacts match "${params.get('q')}".` : 'No contacts yet.'}
            </div>
          )}
          {loading && <div className="empty-state">Loading contacts...</div>}
        </div>

        {filtered.length > 0 && (
          <div className="list-footer">
            <span>
              Showing {start + 1}-{Math.min(start + PER_PAGE, filtered.length)} of {filtered.length} contacts
            </span>
            <div className="pagination">
              <button
                type="button"
                className="page-btn"
                onClick={() => setPage(safePage - 1)}
                disabled={safePage === 1}
                aria-label="Previous page"
              >
                <FaChevronLeft />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  type="button"
                  className={`page-btn ${n === safePage ? 'active' : ''}`}
                  onClick={() => setPage(n)}
                >
                  {n}
                </button>
              ))}
              <button
                type="button"
                className="page-btn"
                onClick={() => setPage(safePage + 1)}
                disabled={safePage === totalPages}
                aria-label="Next page"
              >
                <FaChevronRight />
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};

export default ContactList;
