import React, { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { LogIn, LogOut, Menu, Shield, User, X } from 'lucide-react';
import BrandLogo from './BrandLogo';
import {
  getLoggedInUser,
  isAdminLoggedIn,
  setAdminLoggedIn,
  setLoggedInUser,
} from '../utils/storage';

const NAV_ITEMS = [
  { to: '/home', label: 'Home' },
  { to: '/buy-cars', label: 'Cars' },
  { to: '/sell-car', label: 'Sell Car' },
  { to: '/services', label: 'Services' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState(() => getLoggedInUser());
  const [admin, setAdmin] = useState(() => isAdminLoggedIn());
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const syncAuth = () => {
      setUser(getLoggedInUser());
      setAdmin(isAdminLoggedIn());
    };
    window.addEventListener('kovai-storage-change', syncAuth);
    window.addEventListener('storage', syncAuth);
    return () => {
      window.removeEventListener('kovai-storage-change', syncAuth);
      window.removeEventListener('storage', syncAuth);
    };
  }, []);

  const handleLogout = () => {
    setLoggedInUser(null);
    setAdminLoggedIn(false);
    setOpen(false);
    navigate('/login');
  };

  return (
    <>
      <header className={`navbar ${scrolled ? 'scrolled' : ''}`}>
        <div className="container navbar-inner">
          <Link to="/home" onClick={() => setOpen(false)} aria-label="KCCars Home">
            <BrandLogo />
          </Link>

          <nav className="nav-links" aria-label="Main navigation">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="nav-actions">
            {admin && (
              <Link to="/admin" className="btn btn-ghost btn-sm">
                <Shield size={14} /> Admin
              </Link>
            )}
            {user ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                <Link to="/login" className="nav-login-icon-btn" title={`Signed in as ${user.name}`}>
                  <span className="nav-login-circle">
                    <User size={16} strokeWidth={2.4} />
                  </span>
                  <span>{user.name.split(' ')[0]}</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="btn btn-ghost btn-sm"
                  title="Logout"
                  aria-label="Logout"
                >
                  <LogOut size={15} />
                </button>
              </div>
            ) : (
              <Link to="/login" className="nav-login-icon-btn" aria-label="Login">
                <span className="nav-login-circle">
                  <LogIn size={16} strokeWidth={2.4} />
                </span>
                <span>Login</span>
              </Link>
            )}
          </div>

          <button
            type="button"
            className="mobile-menu-btn"
            aria-label="Toggle navigation menu"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </header>

      {open && (
        <div className="mobile-drawer">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setOpen(false)}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              {item.label}
            </NavLink>
          ))}
          <hr style={{ border: 0, borderTop: '1px solid var(--border-subtle)', width: '100%' }} />
          {admin && (
            <Link to="/admin" onClick={() => setOpen(false)} className="btn btn-ghost btn-sm">
              <Shield size={14} /> Admin Dashboard
            </Link>
          )}
          {user ? (
            <button type="button" onClick={handleLogout} className="btn btn-primary btn-sm">
              <LogOut size={15} /> Logout ({user.name})
            </button>
          ) : (
            <Link to="/login" onClick={() => setOpen(false)} className="btn btn-primary btn-sm">
              <LogIn size={15} /> Login / Sign Up
            </Link>
          )}
        </div>
      )}
    </>
  );
}
