import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FaFileAlt, FaSearch } from 'react-icons/fa';
import { getToken } from '../lib/api';
import './pages.css';

const NotFound = () => {
  const navigate = useNavigate();
  const home = getToken() ? '/dashboard' : '/login';

  return (
    <div className="not-found">
      <div className="not-found-card">
        <div className="nf-art">
          <FaFileAlt className="doc" />
          <FaSearch className="lens" />
        </div>
        <div className="code">404</div>
        <h2>Page Not Found</h2>
        <p>The page you are looking for doesn't exist or has been moved.</p>
        <button type="button" className="btn btn-primary" onClick={() => navigate(home)}>
          Go Back Home
        </button>
      </div>
    </div>
  );
};

export default NotFound;
