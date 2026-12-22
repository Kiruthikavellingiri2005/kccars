import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, UserPlus } from 'lucide-react';
import { SHOWROOM_IMAGE } from '../data/cars';
import { getUsers, saveUsers } from '../utils/storage';

export default function SignupPage() {
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    const phoneDigits = form.phone.replace(/\D/g, '');
    if (phoneDigits.length !== 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Password and Confirm Password do not match.');
      return;
    }

    const users = getUsers();
    const exists = users.some(
      (u) => u.email.toLowerCase() === form.email.trim().toLowerCase()
    );
    if (exists) {
      setError('An account with this email address is already registered.');
      return;
    }

    saveUsers([
      ...users,
      {
        name: form.name.trim(),
        phone: phoneDigits,
        email: form.email.trim().toLowerCase(),
        password: form.password,
        createdAt: new Date().toLocaleString('en-IN'),
      },
    ]);

    navigate('/login');
  };

  return (
    <section className="auth-section">
      <div className="container">
        <div className="auth-shell">
          <div className="auth-visual">
            <img src={SHOWROOM_IMAGE} alt="Dark luxury showroom" />
            <div className="auth-visual-content">
              <div className="eyebrow">Join the Atelier</div>
              <h1 className="section-title" style={{ marginBottom: '0.6rem' }}>
                Create your <span className="accent-red">Kovai Cars</span> profile.
              </h1>
              <p className="text-muted" style={{ margin: 0, fontSize: '0.92rem' }}>
                Register once for faster enquiries, test drive scheduling, and personalised vehicle
                updates in Coimbatore.
              </p>
            </div>
          </div>

          <div className="auth-form-pane">
            <div className="eyebrow" style={{ marginBottom: '0.45rem' }}>
              Customer Registration
            </div>
            <h2 className="section-title" style={{ fontSize: '1.85rem', marginBottom: '1.3rem' }}>
              Sign <span className="accent-red">Up</span>
            </h2>

            {error && (
              <div className="alert alert-error" style={{ marginBottom: '1rem' }}>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem' }}>
              <div className="field">
                <label htmlFor="su-name">Full Name *</label>
                <input
                  id="su-name"
                  className="input"
                  required
                  placeholder="Your full name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>

              <div className="form-grid-2">
                <div className="field">
                  <label htmlFor="su-phone">10-Digit Phone *</label>
                  <input
                    id="su-phone"
                    className="input"
                    required
                    placeholder="9842200112"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label htmlFor="su-email">Email Address *</label>
                  <input
                    id="su-email"
                    type="email"
                    className="input"
                    required
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="field">
                  <label htmlFor="su-pass">Password (min 6) *</label>
                  <div className="password-wrap">
                    <input
                      id="su-pass"
                      type={showPass ? 'text' : 'password'}
                      className="input"
                      required
                      style={{ paddingRight: '2.5rem' }}
                      placeholder="••••••"
                      value={form.password}
                      onChange={(e) => setForm({ ...form, password: e.target.value })}
                    />
                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() => setShowPass((v) => !v)}
                      aria-label="Toggle password visibility"
                    >
                      {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
                <div className="field">
                  <label htmlFor="su-cpass">Confirm Password *</label>
                  <input
                    id="su-cpass"
                    type={showPass ? 'text' : 'password'}
                    className="input"
                    required
                    placeholder="Repeat password"
                    value={form.confirmPassword}
                    onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-primary btn-lg" style={{ marginTop: '0.35rem' }}>
                <UserPlus size={17} /> Create Account
              </button>
            </form>

            <div style={{ marginTop: '1.2rem', fontSize: '0.86rem' }}>
              <Link to="/login" className="text-muted">
                Already have an account?{' '}
                <span className="accent-red" style={{ fontWeight: 600 }}>
                  Sign in here
                </span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
