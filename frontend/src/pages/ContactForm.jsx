import React, { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { FaCamera, FaUserPlus } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { api, authHeaders, isAdmin, errorMessage } from '../lib/api';
import {
  CATEGORIES,
  COUNTRY_CODES,
  EMAIL_PATTERN,
  fullName,
  initials,
  joinPhone,
  splitName,
  splitPhone,
} from '../lib/contacts';
import './pages.css';

const emptyForm = {
  fullName: '',
  countryCode: COUNTRY_CODES[0],
  phoneNumber: '',
  email: '',
  address: '',
  category: 'Personal',
  notes: '',
};

const ContactForm = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(emptyForm);
  // Backend fields the form does not show; kept so an update does not wipe them
  const [extra, setExtra] = useState({ emailLabel: 'Work', phoneLabel: 'Work' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [original, setOriginal] = useState(null);

  // Only admins may add or edit contacts (same rule as the rest of the app)
  useEffect(() => {
    if (!isAdmin()) {
      toast.error('Only admins can add or edit contacts.');
      navigate('/contacts', { replace: true });
    }
  }, [navigate]);

  useEffect(() => {
    if (!isEdit) return;
    api
      .get(`/contacts/${id}`, { headers: authHeaders() })
      .then(({ data }) => {
        setOriginal(data);
        const phone = splitPhone(data.phone || '');
        setForm({
          fullName: fullName(data),
          countryCode: phone.code,
          phoneNumber: phone.number,
          email: data.email || '',
          address: data.address || '',
          category: data.category || 'Personal',
          notes: data.notes || '',
        });
        setExtra({ emailLabel: data.emailLabel || 'Work', phoneLabel: data.phoneLabel || 'Work' });
      })
      .catch((err) => {
        toast.error(errorMessage(err, 'Could not load contact'));
        navigate('/contacts', { replace: true });
      })
      .finally(() => setLoading(false));
  }, [id, isEdit, navigate]);

  const update = (key) => (e) => {
    setForm({ ...form, [key]: e.target.value });
    if (errors[key]) setErrors({ ...errors, [key]: undefined });
  };

  const validate = () => {
    const next = {};
    if (!form.fullName.trim()) next.fullName = 'Full name is required';
    if (!form.email.trim()) next.email = 'Email is required';
    else if (!EMAIL_PATTERN.test(form.email.trim())) next.email = 'Enter a valid email';
    if (!form.phoneNumber.trim()) next.phoneNumber = 'Phone number is required';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const name = splitName(form.fullName);
    const payload = {
      firstName: name.firstName,
      lastName: name.lastName,
      email: form.email.trim(),
      emailLabel: extra.emailLabel,
      phone: joinPhone(form.countryCode, form.phoneNumber),
      phoneLabel: extra.phoneLabel,
      address: form.address.trim(),
      category: form.category,
      notes: form.notes.trim(),
    };

    setSaving(true);
    try {
      if (isEdit) {
        await api.put(`/contacts/${id}`, payload, { headers: authHeaders() });
        toast.success('Contact updated');
        navigate(`/contacts/${id}`);
      } else {
        await api.post('/contacts', payload, { headers: authHeaders() });
        toast.success('Contact saved successfully');
        navigate('/contacts');
      }
    } catch (err) {
      toast.error(errorMessage(err, isEdit ? 'Update failed' : 'Add failed'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="empty-state">Loading contact...</div>;

  const title = isEdit ? 'Edit Contact' : 'Add New Contact';
  const subtitle = isEdit
    ? 'Update the details of this contact.'
    : 'Fill in the details to save a new contact.';

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>{title}</h1>
          <p className="sub">{subtitle}</p>
        </div>
      </div>

      <section className="card">
        <form onSubmit={handleSubmit} noValidate>
          <div className="form-layout">
            <div>
              <div className="form-grid">
                <div className={`field ${errors.fullName ? 'has-error' : ''}`}>
                  <label htmlFor="fullName">Full Name<span className="req">*</span></label>
                  <input id="fullName" placeholder="Enter full name" value={form.fullName} onChange={update('fullName')} />
                  {errors.fullName && <span className="error-text">{errors.fullName}</span>}
                </div>

                <div className={`field ${errors.phoneNumber ? 'has-error' : ''}`}>
                  <label htmlFor="phone">Phone Number<span className="req">*</span></label>
                  <div className="phone-row">
                    <select aria-label="Country code" value={form.countryCode} onChange={update('countryCode')}>
                      {COUNTRY_CODES.map((code) => (
                        <option key={code} value={code}>{code}</option>
                      ))}
                    </select>
                    <input id="phone" placeholder="Enter phone number" value={form.phoneNumber} onChange={update('phoneNumber')} />
                  </div>
                  {errors.phoneNumber && <span className="error-text">{errors.phoneNumber}</span>}
                </div>

                <div className={`field ${errors.email ? 'has-error' : ''}`}>
                  <label htmlFor="email">Email<span className="req">*</span></label>
                  <input id="email" type="email" placeholder="Enter email address" value={form.email} onChange={update('email')} />
                  {errors.email && <span className="error-text">{errors.email}</span>}
                </div>

                <div className="field">
                  <label htmlFor="category">Category</label>
                  <select id="category" value={form.category} onChange={update('category')}>
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div className="field span-2">
                  <label htmlFor="address">Address</label>
                  <input id="address" placeholder="Enter address (optional)" value={form.address} onChange={update('address')} />
                </div>

                <div className="field span-2">
                  <label htmlFor="notes">Notes</label>
                  <textarea id="notes" placeholder="Add any additional notes (optional)" value={form.notes} onChange={update('notes')} />
                </div>
              </div>

              <div className="form-actions">
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : isEdit ? 'Update Contact' : 'Save Contact'}
                </button>
                <Link to={isEdit ? `/contacts/${id}` : '/contacts'} className="btn btn-outline">
                  Cancel
                </Link>
              </div>
            </div>

            <aside className="photo-box">
              <div className="pb-icon">{isEdit && original ? <span style={{ fontSize: 16, fontWeight: 700 }}>{initials({ firstName: form.fullName })}</span> : <FaCamera />}</div>
              <strong>Upload Photo</strong>
              <span>Photo uploads are not supported yet.</span>
            </aside>
          </div>
        </form>
      </section>
    </div>
  );
};

export default ContactForm;
