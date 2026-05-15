import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
    setMenuOpen(false);
  };

  const isActive = (path) => location.pathname.startsWith(path);

  if (!user) return null;

  const initials = user.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <nav className="navbar">
      <div className="nav-inner container">
        <Link to="/dashboard" className="nav-logo">
          <span className="nav-logo-icon">⚡</span>
          <span>TaskFlow</span>
        </Link>

        <div className="nav-links">
          <Link to="/dashboard" className={`nav-link ${isActive('/dashboard') ? 'active' : ''}`}>
            Dashboard
          </Link>
          <Link to="/projects" className={`nav-link ${isActive('/projects') ? 'active' : ''}`}>
            Projects
          </Link>
        </div>

        <div className="nav-user" onClick={() => setMenuOpen(!menuOpen)}>
          <div className="avatar">{initials}</div>
          <span className="nav-username">{user.name.split(' ')[0]}</span>
          <span className="nav-arrow">{menuOpen ? '▲' : '▼'}</span>

          {menuOpen && (
            <div className="nav-dropdown">
              <div className="nav-dropdown-user">
                <div className="avatar">{initials}</div>
                <div>
                  <div className="nav-dropdown-name">{user.name}</div>
                  <div className="nav-dropdown-email">{user.email}</div>
                </div>
              </div>
              <div className="nav-dropdown-divider" />
              <button className="nav-dropdown-item" onClick={handleLogout}>
                🚪 Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
