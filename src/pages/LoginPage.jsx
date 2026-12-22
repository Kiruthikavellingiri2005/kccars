import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LogIn, UserPlus } from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import {
  ADMIN_DEMO_CREDENTIALS,
  getUsers,
  saveUsers,
  setAdminLoggedIn,
  setLoggedInUser,
} from '../utils/storage';

export default function LoginPage({ initialMode = 'login' }) {
  const [mode, setMode] = useState(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const navigate = useNavigate();

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
    setInfo('');
  };

  const handleLogin = (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    const normalizedEmail = email.trim().toLowerCase();

    if (
      normalizedEmail === ADMIN_DEMO_CREDENTIALS.email &&
      password === ADMIN_DEMO_CREDENTIALS.password
    ) {
      setAdminLoggedIn(true);
      setLoggedInUser({ name: 'Admin', email: normalizedEmail, role: 'admin' });
      navigate('/home');
      return;
    }

    const users = getUsers();
    const match = users.find(
      (u) => u.email.toLowerCase() === normalizedEmail && u.password === password
    );

    if (!match) {
      setError('Invalid email or password. Please sign up first or use the demo account below.');
      return;
    }

    setLoggedInUser({ name: match.name, email: match.email, phone: match.phone });
    navigate('/home');
  };

  const handleSignUp = (e) => {
    e.preventDefault();
    setError('');
    setInfo('');

    const normalizedEmail = email.trim().toLowerCase();
    const phoneDigits = phone.replace(/\D/g, '');

    if (!name.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (phoneDigits && phoneDigits.length !== 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Password and Confirm Password do not match.');
      return;
    }

    const users = getUsers();
    if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      setError('An account with this email already exists. Please login instead.');
      return;
    }

    const newUser = {
      name: name.trim(),
      phone: phoneDigits || '9842200112',
      email: normalizedEmail,
      password,
      createdAt: new Date().toLocaleString('en-IN'),
    };
    saveUsers([...users, newUser]);
    setLoggedInUser({ name: newUser.name, email: newUser.email, phone: newUser.phone });
    navigate('/home');
  };

  const handleQuickDemo = () => {
    setError('');
    setEmail(ADMIN_DEMO_CREDENTIALS.email);
    setPassword(ADMIN_DEMO_CREDENTIALS.password);
    setMode('login');
    setInfo('Demo credentials filled. Click Login to enter KCCars!');
  };

  return (
    <div className="login-page-full">
      <div className="login-page-accent-bar" />

      <div className="login-card-center">
        <div className="login-brand-top">
          <BrandLogo />
        </div>

        <h1 className="login-heading">
          {mode === 'login' ? 'Welcome Back' : 'Create Account'}
        </h1>
        <p className="login-subtext">
          {mode === 'login'
            ? 'Login to explore and rent cars with KCCars.'
            : 'Sign up to start booking your perfect car.'}
        </p>

        {/* Login / Sign Up Switcher */}
        <div className="auth-mode-tabs" role="tablist" aria-label="Authentication mode">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            className={`auth-mode-tab ${mode === 'login' ? 'active' : ''}`}
            onClick={() => switchMode('login')}
          >
            Login
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'signup'}
            className={`auth-mode-tab ${mode === 'signup' ? 'active' : ''}`}
            onClick={() => switchMode('signup')}
          >
            Sign Up
          </button>
        </div>

        {error && (
          <div className="alert alert-error" style={{ marginBottom: '1rem' }}>
            {error}
          </div>
        )}
        {info && (
          <div className="alert alert-info" style={{ marginBottom: '1rem' }}>
            {info}
          </div>
        )}

        {mode === 'login' ? (
          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="field">
              <label htmlFor="kc-login-email">Email</label>
              <input
                id="kc-login-email"
                type="email"
                className="input"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="kc-login-password">Password</label>
              <div className="password-wrap">
                <input
                  id="kc-login-password"
                  type={showPass ? 'text' : 'password'}
                  className="input"
                  required
                  placeholder="Enter your password"
                  style={{ paddingRight: '2.7rem' }}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="password-toggle"
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPass((v) => !v)}
                >
                  {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg"
              style={{ width: '100%', marginTop: '0.25rem' }}
            >
              <LogIn size={18} /> Login
            </button>
          </form>
        ) : (
          <form onSubmit={handleSignUp} style={{ display: 'flex', flexDirection: 'column', gap: '0.92rem' }}>
            <div className="field">
              <label htmlFor="kc-signup-name">Full Name</label>
              <input
                id="kc-signup-name"
                type="text"
                className="input"
                required
                placeholder="Your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="kc-signup-email">Email</label>
              <input
                id="kc-signup-email"
                type="email"
                className="input"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="kc-signup-phone">Phone Number (Optional)</label>
              <input
                id="kc-signup-phone"
                type="tel"
                className="input"
                placeholder="10-digit mobile"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>

            <div className="form-grid-2">
              <div className="field">
                <label htmlFor="kc-signup-password">Password</label>
                <input
                  id="kc-signup-password"
                  type={showPass ? 'text' : 'password'}
                  className="input"
                  required
                  placeholder="Min 6 chars"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="kc-signup-confirm">Confirm</label>
                <input
                  id="kc-signup-confirm"
                  type={showPass ? 'text' : 'password'}
                  className="input"
                  required
                  placeholder="Repeat"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg"
              style={{ width: '100%', marginTop: '0.25rem' }}
            >
              <UserPlus size={18} /> Sign Up &amp; Continue
            </button>
          </form>
        )}

        <div className="login-divider">OR</div>

        <div style={{ display: 'flex', gap: '0.65rem', flexDirection: 'column' }}>
          <button
            type="button"
            className="btn btn-ghost"
            style={{ width: '100%' }}
            onClick={() => switchMode(mode === 'login' ? 'signup' : 'login')}
          >
            {mode === 'login' ? 'New to KCCars? Sign Up' : 'Already have an account? Login'}
          </button>
        </div>

        <div className="login-demo-box">
          <span>
            <strong>Demo:</strong> {ADMIN_DEMO_CREDENTIALS.email} / {ADMIN_DEMO_CREDENTIALS.password}
          </span>
          <button
            type="button"
            onClick={handleQuickDemo}
            className="btn btn-primary btn-sm"
            style={{ padding: '0.32rem 0.7rem', fontSize: '0.75rem' }}
          >
            Fill Demo
          </button>
        </div>

        <div style={{ textAlign: 'center', marginTop: '1.1rem', fontSize: '0.82rem' }}>
          <Link to="/home" className="text-muted" style={{ fontWeight: 600 }}>
            Continue to Home as Guest →
          </Link>
        </div>
      </div>
    </div>
  );
}
