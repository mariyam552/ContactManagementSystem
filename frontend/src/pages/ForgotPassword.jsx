import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast, ToastContainer } from 'react-toastify';
import AuthLayout from '../components/AuthLayout';
import { api, errorMessage } from '../lib/api';
import { EMAIL_PATTERN } from '../lib/contacts';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!EMAIL_PATTERN.test(email)) return setErrorMsg('Enter a valid email address.');

    setSubmitting(true);
    const toastId = toast.loading('Sending reset link...');
    try {
      await api.post('/auth/forgot-password', { email });
      toast.update(toastId, {
        render: 'Reset link sent to your email!',
        type: 'success',
        isLoading: false,
        autoClose: 3000,
      });
      setEmail('');
    } catch (err) {
      toast.update(toastId, {
        render: errorMessage(err, 'Failed to send reset link'),
        type: 'error',
        isLoading: false,
        autoClose: 3000,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Forgot Password?"
      text="No worries! We'll help you reset your password."
      artSrc="/sample/forgot-art.png"
      badges={null}
    >
      <h1>Forgot Password?</h1>
      <p className="auth-sub">
        Enter your email address and we'll send you a link to reset your password.
      </p>

      <form onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label htmlFor="email">Email Address</label>
          <input
            id="email"
            type="email"
            placeholder="Enter your email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          {errorMsg && <span className="error-text">{errorMsg}</span>}
        </div>

        <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
          {submitting ? 'Sending...' : 'Send Reset Link'}
        </button>
      </form>

      <p className="alt-link">
        <Link to="/login" className="text-link">← Back to Login</Link>
      </p>

      <ToastContainer position="top-center" autoClose={3000} />
    </AuthLayout>
  );
};

export default ForgotPassword;
