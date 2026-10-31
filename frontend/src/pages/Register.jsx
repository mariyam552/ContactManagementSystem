import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaAddressBook, FaEye, FaEyeSlash, FaRocket, FaShieldAlt } from 'react-icons/fa';
import { toast, ToastContainer } from 'react-toastify';
import AuthLayout from '../components/AuthLayout';
import { api, errorMessage } from '../lib/api';
import { EMAIL_PATTERN } from '../lib/contacts';

const Register = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [isAdmin, setIsAdmin] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const update = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!form.name || !form.email || !form.password || !form.confirmPassword) {
      return setErrorMsg('All fields are required.');
    }
    if (!EMAIL_PATTERN.test(form.email)) return setErrorMsg('Please enter a valid email.');
    if (form.password !== form.confirmPassword) return setErrorMsg('Passwords do not match.');

    setSubmitting(true);
    try {
      const { data } = await api.post('/auth/register', {
        name: form.name,
        email: form.email,
        password: form.password,
        isAdmin,
      });

      if (data === 'User registered successfully.') {
        toast.success('Account created! Please log in.');
        setTimeout(() => navigate('/login'), 1500);
      } else {
        toast.error(data || 'Registration failed.');
      }
    } catch (err) {
      const msg = errorMessage(err, 'Registration failed.');
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Join ContactHub"
      text="Create your account and start managing your contacts today."
      artSrc={null}
      badges={null}
      features={[
        { icon: <FaAddressBook />, label: 'Organize Contacts' },
        { icon: <FaShieldAlt />, label: 'Secure Access' },
        { icon: <FaRocket />, label: 'Get Started Free' },
      ]}
    >
      <h1>Create Your Account</h1>
      <p className="auth-sub">It's free and only takes a few seconds.</p>

      <form onSubmit={handleSubmit} noValidate>
        {errorMsg && <p className="error-text" style={{ marginBottom: 14 }}>{errorMsg}</p>}

        <div className="field">
          <label htmlFor="name">Full Name</label>
          <input id="name" placeholder="Enter your full name" value={form.name} onChange={update('name')} />
        </div>

        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" type="email" placeholder="Enter your email address" value={form.email} onChange={update('email')} />
        </div>

        <div className="field">
          <label htmlFor="password">Password</label>
          <div className="password-wrap">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Create a password"
              value={form.password}
              onChange={update('password')}
            />
            <span className="eye" onClick={() => setShowPassword((s) => !s)} role="button" aria-label="Toggle password visibility">
              {showPassword ? <FaEye /> : <FaEyeSlash />}
            </span>
          </div>
        </div>

        <div className="field">
          <label htmlFor="confirm">Confirm Password</label>
          <input
            id="confirm"
            type="password"
            placeholder="Re-enter your password"
            value={form.confirmPassword}
            onChange={update('confirmPassword')}
          />
        </div>

        <label className="checkbox-line" style={{ marginBottom: 22 }}>
          <input type="checkbox" checked={isAdmin} onChange={(e) => setIsAdmin(e.target.checked)} />
          Register as Admin
        </label>

        <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
          {submitting ? 'Creating account...' : 'Register'}
        </button>
      </form>

      <p className="alt-link">
        Already have an account? <Link to="/login" className="text-link">Login</Link>
      </p>

      <ToastContainer position="top-center" autoClose={2000} />
    </AuthLayout>
  );
};

export default Register;
