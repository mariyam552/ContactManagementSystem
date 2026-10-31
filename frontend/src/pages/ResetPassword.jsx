import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { FaEye, FaEyeSlash } from 'react-icons/fa';
import { toast, ToastContainer } from 'react-toastify';
import AuthLayout from '../components/AuthLayout';
import { api, errorMessage } from '../lib/api';

const ResetPassword = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const email = new URLSearchParams(location.search).get('email') || '';

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!password || !confirmPassword) return setErrorMsg('Both fields are required.');
    if (password !== confirmPassword) return setErrorMsg('Passwords do not match.');

    setSubmitting(true);
    try {
      await api.post('/auth/reset-password', { email, password });
      toast.success('Password reset successful!');
      setTimeout(() => navigate('/login'), 1500);
    } catch (err) {
      setErrorMsg(errorMessage(err, 'Reset failed'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout title="" text="" artSrc="/sample/reset-art.png" badges={null}>
      <h1>Reset Password</h1>
      <p className="auth-sub">Enter your new password below.</p>

      <form onSubmit={handleSubmit} noValidate>
        {errorMsg && <p className="error-text" style={{ marginBottom: 14 }}>{errorMsg}</p>}

        <div className="field">
          <label htmlFor="newpw">New Password</label>
          <div className="password-wrap">
            <input
              id="newpw"
              type={showPassword ? 'text' : 'password'}
              placeholder="Create a new password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <span className="eye" onClick={() => setShowPassword((s) => !s)} role="button" aria-label="Toggle password visibility">
              {showPassword ? <FaEye /> : <FaEyeSlash />}
            </span>
          </div>
        </div>

        <div className="field">
          <label htmlFor="confirmpw">Confirm Password</label>
          <input
            id="confirmpw"
            type="password"
            placeholder="Confirm your password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
        </div>

        <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
          {submitting ? 'Resetting...' : 'Reset Password'}
        </button>
      </form>

      <p className="alt-link">
        <Link to="/login" className="text-link">← Back to Login</Link>
      </p>

      <ToastContainer position="top-center" autoClose={2000} />
    </AuthLayout>
  );
};

export default ResetPassword;
