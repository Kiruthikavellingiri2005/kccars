import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, ShieldCheck } from 'lucide-react';
import { ADMIN_DEMO_CREDENTIALS, setAdminLoggedIn } from '../utils/storage';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (
      email.trim().toLowerCase() === ADMIN_DEMO_CREDENTIALS.email &&
      password === ADMIN_DEMO_CREDENTIALS.password
    ) {
      setAdminLoggedIn(true);
      navigate('/admin');
      return;
    }
    setError('Invalid administrator credentials.');
  };

  return (
    <section className="auth-section">
      <div className="container" style={{ maxWidth: 480 }}>
        <div className="panel panel-accent" style={{ padding: '2.5rem' }}>
          <div className="feature-icon" style={{ marginInline: 'auto', marginBottom: '1rem' }}>
            <Lock size={24} />
          </div>
          <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
            <div className="eyebrow">Restricted Access</div>
            <h1 className="section-title" style={{ fontSize: '1.9rem' }}>
              Admin <span className="accent-red">Control Portal</span>
            </h1>
            <p className="text-muted" style={{ fontSize: '0.88rem', margin: '0.45rem 0 0' }}>
              Manage vehicle inventory, customer requests, and live SMTP diagnostics.
            </p>
          </div>

          {error && (
            <div className="alert alert-error" style={{ marginBottom: '1rem' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="field">
              <label htmlFor="al-email">Admin Email</label>
              <input
                id="al-email"
                type="email"
                className="input"
                required
                placeholder="admin@kovaicars.in"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="al-pass">Password</label>
              <div className="password-wrap">
                <input
                  id="al-pass"
                  type={showPass ? 'text' : 'password'}
                  className="input"
                  required
                  style={{ paddingRight: '2.7rem' }}
                  placeholder="Enter admin password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPass((v) => !v)}
                  aria-label="Toggle password"
                >
                  {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-lg" style={{ marginTop: '0.35rem' }}>
              Unlock Dashboard
            </button>
          </form>

          <div className="alert alert-info" style={{ marginTop: '1.35rem', fontSize: '0.8rem' }}>
            <ShieldCheck size={16} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>
              Demo: <strong>{ADMIN_DEMO_CREDENTIALS.email}</strong> /{' '}
              <strong>{ADMIN_DEMO_CREDENTIALS.password}</strong>
            </span>
          </div>

          <div style={{ textAlign: 'center', marginTop: '1.15rem', fontSize: '0.84rem' }}>
            <Link to="/login" className="text-muted">
              ← Back to Customer Login
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
