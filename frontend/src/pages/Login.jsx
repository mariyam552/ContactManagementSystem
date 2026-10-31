import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaEye, FaEyeSlash } from 'react-icons/fa';
import { toast, ToastContainer } from 'react-toastify';
import { jwtDecode } from 'jwt-decode';
import AuthLayout from '../components/AuthLayout';
import { api, saveSession, errorMessage } from '../lib/api';
import { EMAIL_PATTERN } from '../lib/contacts';

const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!email || !password) return setErrorMsg('All fields are required.');
    if (!EMAIL_PATTERN.test(email)) return setErrorMsg('Enter a valid email address.');

    setSubmitting(true);
    try {
      const { data } = await api.post('/auth/login', { email, password });
      const decoded = jwtDecode(data.token);
      const roles = decoded?.authorities || (decoded.role ? [decoded.role] : []);

      saveSession(data.token, {
        name: data.name,
        email: data.email,
        roles,
        isAdmin: data.isAdmin,
      });

      toast.success('Login successful!');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setErrorMsg(
        err.response?.status === 401
          ? 'Invalid email or password.'
          : errorMessage(err, 'Login failed. Try again.')
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout>
      <h1>Welcome Back! 👋</h1>
      <p className="auth-sub">Login to your account</p>

      <form onSubmit={handleSubmit} noValidate>
        {errorMsg && <p className="error-text" style={{ marginBottom: 14 }}>{errorMsg}</p>}

        <div className="field">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            placeholder="Enter your email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="username"
          />
        </div>

        <div className="field">
          <label htmlFor="password">Password</label>
          <div className="password-wrap">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />
            <span className="eye" onClick={() => setShowPassword((s) => !s)} role="button" aria-label="Toggle password visibility">
              {showPassword ? <FaEye /> : <FaEyeSlash />}
            </span>
          </div>
        </div>

        <div className="row-between">
          <label className="checkbox-line">
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
            Remember me
          </label>
          <Link to="/forgot" className="text-link">Forgot password?</Link>
        </div>

        <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
          {submitting ? 'Logging in...' : 'Login'}
        </button>
      </form>

      <p className="alt-link">
        Don't have an account? <Link to="/register" className="text-link">Register</Link>
      </p>

      <ToastContainer position="top-center" autoClose={2000} />
    </AuthLayout>
  );
};

export default Login;
