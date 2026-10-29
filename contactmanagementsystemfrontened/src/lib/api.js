import axios from 'axios';
import { jwtDecode } from 'jwt-decode';

export const API_BASE = 'http://localhost:8080/api';

export const api = axios.create({ baseURL: API_BASE });

export const getToken = () => {
  try {
    return localStorage.getItem('token');
  } catch {
    return null;
  }
};

export const authHeaders = () => ({ Authorization: `Bearer ${getToken()}` });

export const getRole = () => {
  const token = getToken();
  if (!token) return '';
  try {
    const decoded = jwtDecode(token);
    if (decoded.role) return decoded.role;
    const fromAuthorities = (decoded.authorities || []).find(
      (a) => typeof a === 'string' && a.startsWith('ROLE_')
    );
    return fromAuthorities || '';
  } catch {
    return '';
  }
};

export const isAdmin = () => getRole() === 'ROLE_ADMIN';

export const getStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem('user')) || {};
  } catch {
    return {};
  }
};

export const saveSession = (token, user) => {
  try {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
  } catch {
    /* storage blocked: session will simply not persist */
  }
};

export const clearSession = () => {
  try {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  } catch {
    /* ignore */
  }
};

export const errorMessage = (err, fallback) => {
  const data = err?.response?.data;
  if (typeof data === 'string' && data.trim()) return data;
  if (data?.message) return data.message;
  return fallback;
};
