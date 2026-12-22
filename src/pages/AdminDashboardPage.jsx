import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Calendar,
  Car,
  CheckCircle2,
  Edit3,
  LayoutDashboard,
  LogOut,
  Mail,
  MailCheck,
  Plus,
  RefreshCw,
  Send,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import { formatINR } from '../data/cars';
import {
  getCars,
  getEnquiries,
  getSellRequests,
  getTestDrives,
  saveCars,
  setAdminLoggedIn,
  updateTestDriveStatus,
} from '../utils/storage';
import { fetchSmtpStatus, sendTestSmtpEmail, verifySmtp } from '../utils/api';

const EMPTY_CAR_FORM = {
  id: '',
  name: '',
  brand: '',
  model: '',
  year: '2023',
  price: '',
  kilometres: '10000',
  fuel: 'Petrol',
  transmission: 'Automatic',
  bodyType: 'SUV',
  tag: 'Featured',
  image: '',
  engineCapacity: '1995 cc',
  seatingCapacity: '5',
  ownerType: 'First Owner',
  colour: 'Obsidian Black',
  description: '',
};

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const [tab, setTab] = useState('dashboard');
  const [cars, setCars] = useState(() => getCars());
  const [enquiries, setEnquiries] = useState(() => getEnquiries());
  const [testDrives, setTestDrives] = useState(() => getTestDrives());
  const [sellRequests, setSellRequests] = useState(() => getSellRequests());

  const [carModalOpen, setCarModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [carForm, setCarForm] = useState(EMPTY_CAR_FORM);

  const [smtpStatus, setSmtpStatus] = useState(null);
  const [smtpVerifyResult, setSmtpVerifyResult] = useState(null);
  const [testEmailTo, setTestEmailTo] = useState('');
  const [testSendResult, setTestSendResult] = useState(null);
  const [smtpBusy, setSmtpBusy] = useState(false);

  const refreshData = useCallback(() => {
    setCars(getCars());
    setEnquiries(getEnquiries());
    setTestDrives(getTestDrives());
    setSellRequests(getSellRequests());
  }, []);

  useEffect(() => {
    refreshData();
    fetchSmtpStatus().then(setSmtpStatus);
    const onStorage = () => refreshData();
    const onFocus = () => refreshData();
    window.addEventListener('kovai-storage-change', onStorage);
    window.addEventListener('storage', onStorage);
    window.addEventListener('focus', onFocus);
    return () => {
      window.removeEventListener('kovai-storage-change', onStorage);
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('focus', onFocus);
    };
  }, [refreshData]);

  const handleLogout = () => {
    setAdminLoggedIn(false);
    navigate('/');
  };

  const openAddCar = () => {
    setEditingId(null);
    setCarForm(EMPTY_CAR_FORM);
    setCarModalOpen(true);
  };

  const openEditCar = (car) => {
    setEditingId(car.id);
    setCarForm({
      ...EMPTY_CAR_FORM,
      ...car,
      year: String(car.year || ''),
      price: String(car.price || ''),
      kilometres: String(car.kilometres || ''),
      seatingCapacity: String(car.seatingCapacity || '5'),
    });
    setCarModalOpen(true);
  };

  const handleSaveCar = (e) => {
    e.preventDefault();
    const slug = `${carForm.name}`
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const record = {
      ...carForm,
      id: editingId || `${slug || 'car'}-${Date.now().toString(36).slice(-4)}`,
      year: Number(carForm.year) || 2023,
      price: Number(carForm.price) || 1500000,
      kilometres: Number(carForm.kilometres) || 0,
      seatingCapacity: Number(carForm.seatingCapacity) || 5,
      image:
        carForm.image.trim() ||
        'https://images.unsplash.com/photo-1619461385763-de226abc595c?auto=format&fit=crop&w=1200&q=85',
    };

    const next = editingId
      ? cars.map((c) => (c.id === editingId ? record : c))
      : [record, ...cars];
    saveCars(next);
    setCars(next);
    setCarModalOpen(false);
  };

  const handleDeleteCar = (car) => {
    if (!window.confirm(`Delete "${car.name}" from the Kovai Cars catalogue?`)) return;
    const next = cars.filter((c) => c.id !== car.id);
    saveCars(next);
    setCars(next);
  };

  const handleToggleDriveStatus = (td) => {
    const nextStatus = td.status === 'Confirmed' ? 'Pending' : 'Confirmed';
    const next = updateTestDriveStatus(td.id, nextStatus);
    setTestDrives(next);
  };

  const handleVerifySmtp = async () => {
    setSmtpBusy(true);
    setSmtpVerifyResult(null);
    const status = await fetchSmtpStatus();
    setSmtpStatus(status);
    const res = await verifySmtp();
    setSmtpVerifyResult(res);
    setSmtpBusy(false);
  };

  const handleSendTestMail = async (e) => {
    e.preventDefault();
    setSmtpBusy(true);
    setTestSendResult(null);
    const res = await sendTestSmtpEmail(testEmailTo.trim());
    setTestSendResult(res);
    setSmtpBusy(false);
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'cars', label: 'Manage Cars', icon: Car, count: cars.length },
    { id: 'enquiries', label: 'Enquiries', icon: Mail, count: enquiries.length },
    { id: 'test-drives', label: 'Test Drives', icon: Calendar, count: testDrives.length },
    { id: 'sell-requests', label: 'Sell Requests', icon: Tag, count: sellRequests.length },
    { id: 'smtp', label: 'SMTP Settings', icon: MailCheck },
  ];

  const renderSmtpBadge = (status) => {
    if (status === 'sent') return <span className="badge badge-success">SMTP Sent</span>;
    if (status === 'simulated') return <span className="badge badge-warn">Simulated</span>;
    if (status === 'saved-offline') return <span className="badge">Local Only</span>;
    return <span className="badge badge-red">{status || 'Logged'}</span>;
  };

  return (
    <div className="admin-shell">
      {/* Sidebar */}
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <Link to="/home">
            <BrandLogo compact onDark />
          </Link>
          <div className="mono text-muted" style={{ fontSize: '0.64rem', letterSpacing: '0.18em', marginTop: '0.45rem' }}>
            ADMINISTRATION
          </div>
        </div>

        <div className="admin-nav-label">Main Menu</div>
        <nav className="admin-nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                className={`admin-nav-btn ${tab === item.id ? 'active' : ''}`}
                onClick={() => setTab(item.id)}
              >
                <span className="admin-nav-left">
                  <Icon size={17} /> {item.label}
                </span>
                {typeof item.count === 'number' && (
                  <span className="admin-nav-count">{item.count}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="admin-sidebar-footer">
          <Link to="/" className="btn btn-ghost btn-sm" style={{ width: '100%' }}>
            View Live Site
          </Link>
          <button
            type="button"
            className="btn btn-outline-red btn-sm"
            style={{ width: '100%' }}
            onClick={handleLogout}
          >
            <LogOut size={15} /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="admin-main">
        <header className="admin-topbar">
          <div>
            <div className="mono text-muted" style={{ fontSize: '0.66rem', letterSpacing: '0.16em' }}>
              KOVAI CARS / ADMIN
            </div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.15rem' }}>
              {navItems.find((n) => n.id === tab)?.label}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <button type="button" className="btn btn-ghost btn-sm" onClick={refreshData}>
              <RefreshCw size={14} /> Refresh
            </button>
            <div className="badge badge-red">Administrator</div>
          </div>
        </header>

        <div className="admin-content">
          {tab === 'dashboard' && (
            <>
              <div className="admin-welcome">
                <div>
                  <div className="eyebrow" style={{ marginBottom: '0.35rem' }}>
                    Administration Panel
                  </div>
                  <h1 className="section-title" style={{ marginBottom: '0.35rem' }}>
                    Welcome Back, <span className="accent-red">Admin!</span>
                  </h1>
                  <p className="text-muted" style={{ margin: 0, fontSize: '0.92rem' }}>
                    Manage vehicle inventory, review live requests, and monitor SMTP delivery health.
                  </p>
                </div>
                <button type="button" className="btn btn-primary" onClick={() => setTab('cars')}>
                  Manage Inventory ↗
                </button>
              </div>

              <div className="stats-row">
                <div className="stat-card">
                  <div className="stat-icon"><Car size={22} /></div>
                  <div>
                    <div className="stat-value">{cars.length}</div>
                    <div className="stat-label">Total Cars</div>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon"><Mail size={22} /></div>
                  <div>
                    <div className="stat-value">{enquiries.length}</div>
                    <div className="stat-label">Customer Enquiries</div>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon"><Calendar size={22} /></div>
                  <div>
                    <div className="stat-value">{testDrives.length}</div>
                    <div className="stat-label">Test Drive Bookings</div>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon"><Tag size={22} /></div>
                  <div>
                    <div className="stat-value">{sellRequests.length}</div>
                    <div className="stat-label">Sell Car Requests</div>
                  </div>
                </div>
              </div>

              <div className="panel">
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '1.1rem',
                  }}
                >
                  <div>
                    <h2 style={{ fontFamily: 'var(--font-display)', margin: 0, fontSize: '1.2rem' }}>
                      Recent Vehicle Inventory
                    </h2>
                    <div className="text-muted" style={{ fontSize: '0.82rem' }}>
                      Showing first 5 vehicles in the live catalogue
                    </div>
                  </div>
                  <button type="button" className="btn btn-outline-red btn-sm" onClick={() => setTab('cars')}>
                    View All
                  </button>
                </div>

                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Vehicle</th>
                        <th>Brand</th>
                        <th>Year</th>
                        <th>Fuel</th>
                        <th>Price</th>
                      </tr>
                    </thead>
                    <tbody>
                      {cars.slice(0, 5).map((car) => (
                        <tr key={car.id}>
                          <td><strong>{car.name}</strong></td>
                          <td className="text-muted">{car.brand}</td>
                          <td className="mono">{car.year}</td>
                          <td><span className="badge">{car.fuel}</span></td>
                          <td className="mono accent-red" style={{ fontWeight: 600 }}>{formatINR(car.price)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {tab === 'cars' && (
            <div className="panel">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '1rem',
                  flexWrap: 'wrap',
                  marginBottom: '1.25rem',
                }}
              >
                <div>
                  <h2 style={{ fontFamily: 'var(--font-display)', margin: 0, fontSize: '1.4rem' }}>
                    Vehicle Management
                  </h2>
                  <p className="text-muted" style={{ margin: '0.2rem 0 0', fontSize: '0.86rem' }}>
                    Add, edit, or delete vehicles. Changes reflect immediately on the public site.
                  </p>
                </div>
                <button type="button" className="btn btn-primary btn-sm" onClick={openAddCar}>
                  <Plus size={16} /> Add New Car
                </button>
              </div>

              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Photo</th>
                      <th>Vehicle</th>
                      <th>Brand</th>
                      <th>Year</th>
                      <th>Fuel</th>
                      <th>Price</th>
                      <th>Tag</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cars.map((car) => (
                      <tr key={car.id}>
                        <td><img src={car.image} alt={car.name} className="table-thumb" /></td>
                        <td><strong>{car.name}</strong></td>
                        <td className="text-muted">{car.brand}</td>
                        <td className="mono">{car.year}</td>
                        <td>{car.fuel}</td>
                        <td className="mono" style={{ fontWeight: 600 }}>{formatINR(car.price)}</td>
                        <td><span className={`badge ${car.tag === 'Featured' ? 'badge-red' : ''}`}>{car.tag}</span></td>
                        <td>
                          <div style={{ display: 'flex', gap: '0.45rem' }}>
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              onClick={() => openEditCar(car)}
                            >
                              <Edit3 size={13} /> Edit
                            </button>
                            <button
                              type="button"
                              className="btn btn-outline-red btn-sm"
                              onClick={() => handleDeleteCar(car)}
                            >
                              <Trash2 size={13} /> Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'enquiries' && (
            <div className="panel">
              <h2 style={{ fontFamily: 'var(--font-display)', margin: '0 0 1.2rem', fontSize: '1.4rem' }}>
                Customer Enquiries ({enquiries.length})
              </h2>
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Request ID</th>
                      <th>Customer</th>
                      <th>Contact</th>
                      <th>Vehicle</th>
                      <th>Message</th>
                      <th>SMTP</th>
                      <th>Submitted</th>
                    </tr>
                  </thead>
                  <tbody>
                    {enquiries.length === 0 ? (
                      <tr><td colSpan="7" className="text-muted" style={{ textAlign: 'center', padding: '2rem' }}>No enquiries yet.</td></tr>
                    ) : (
                      enquiries.map((e) => (
                        <tr key={e.id}>
                          <td className="mono accent-red">{e.id}</td>
                          <td><strong>{e.name}</strong></td>
                          <td style={{ fontSize: '0.82rem' }}>
                            <div>{e.email}</div>
                            <div className="text-muted">{e.phone}</div>
                          </td>
                          <td>{e.carName || 'General'}</td>
                          <td className="text-muted" style={{ maxWidth: 260 }}>{e.message}</td>
                          <td>{renderSmtpBadge(e.smtpStatus)}</td>
                          <td className="mono text-muted" style={{ fontSize: '0.75rem' }}>{e.submittedAt}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'test-drives' && (
            <div className="panel">
              <h2 style={{ fontFamily: 'var(--font-display)', margin: '0 0 1.2rem', fontSize: '1.4rem' }}>
                Test Drive Bookings ({testDrives.length})
              </h2>
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Request ID</th>
                      <th>Customer</th>
                      <th>Selected Car</th>
                      <th>Date &amp; Time</th>
                      <th>SMTP</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {testDrives.length === 0 ? (
                      <tr><td colSpan="7" className="text-muted" style={{ textAlign: 'center', padding: '2rem' }}>No test drive bookings yet.</td></tr>
                    ) : (
                      testDrives.map((td) => (
                        <tr key={td.id}>
                          <td className="mono accent-red">{td.id}</td>
                          <td>
                            <strong>{td.name}</strong>
                            <div className="text-muted" style={{ fontSize: '0.78rem' }}>{td.phone} · {td.email}</div>
                          </td>
                          <td>{td.carName}</td>
                          <td className="mono" style={{ fontSize: '0.82rem' }}>
                            {td.date} · {td.time}
                          </td>
                          <td>{renderSmtpBadge(td.smtpStatus)}</td>
                          <td>
                            <span className={`badge ${td.status === 'Confirmed' ? 'badge-success' : 'badge-warn'}`}>
                              {td.status}
                            </span>
                          </td>
                          <td>
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              onClick={() => handleToggleDriveStatus(td)}
                            >
                              {td.status === 'Confirmed' ? 'Mark Pending' : 'Confirm'}
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'sell-requests' && (
            <div className="panel">
              <h2 style={{ fontFamily: 'var(--font-display)', margin: '0 0 1.2rem', fontSize: '1.4rem' }}>
                Sell Your Car Requests ({sellRequests.length})
              </h2>
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Request ID</th>
                      <th>Owner</th>
                      <th>Vehicle</th>
                      <th>Year / Fuel</th>
                      <th>Expected Price</th>
                      <th>SMTP</th>
                      <th>Submitted</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sellRequests.length === 0 ? (
                      <tr><td colSpan="7" className="text-muted" style={{ textAlign: 'center', padding: '2rem' }}>No sell requests yet.</td></tr>
                    ) : (
                      sellRequests.map((s) => (
                        <tr key={s.id}>
                          <td className="mono accent-red">{s.id}</td>
                          <td>
                            <strong>{s.name}</strong>
                            <div className="text-muted" style={{ fontSize: '0.78rem' }}>{s.phone}</div>
                          </td>
                          <td>{s.brand} {s.model}</td>
                          <td className="mono">{s.year} · {s.fuel}</td>
                          <td className="mono" style={{ fontWeight: 600 }}>{formatINR(s.expectedPrice)}</td>
                          <td>{renderSmtpBadge(s.smtpStatus)}</td>
                          <td className="mono text-muted" style={{ fontSize: '0.75rem' }}>{s.submittedAt}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'smtp' && (
            <div className="detail-grid">
              <div className="panel panel-accent">
                <div className="eyebrow">Backend Mail Transport</div>
                <h2 style={{ fontFamily: 'var(--font-display)', margin: '0 0 1rem', fontSize: '1.5rem' }}>
                  SMTP <span className="accent-red">Server Status</span>
                </h2>

                <div className="specs-grid">
                  <div className="spec-box">
                    <div className="spec-box-label">Mode</div>
                    <div className="spec-box-value">
                      {smtpStatus?.configured ? (
                        <span className="badge badge-success">Live SMTP</span>
                      ) : smtpStatus?.offline ? (
                        <span className="badge badge-warn">Backend Offline</span>
                      ) : (
                        <span className="badge badge-red">Simulated (.env needed)</span>
                      )}
                    </div>
                  </div>
                  <div className="spec-box">
                    <div className="spec-box-label">SMTP Host</div>
                    <div className="spec-box-value mono">{smtpStatus?.host || 'Checking...'}</div>
                  </div>
                  <div className="spec-box">
                    <div className="spec-box-label">Port / TLS</div>
                    <div className="spec-box-value mono">
                      {smtpStatus?.port || '-'} / {smtpStatus?.secure ? 'SSL/TLS' : 'STARTTLS'}
                    </div>
                  </div>
                  <div className="spec-box">
                    <div className="spec-box-label">Admin Recipient</div>
                    <div className="spec-box-value mono">{smtpStatus?.adminEmail || 'Not set'}</div>
                  </div>
                </div>

                {smtpVerifyResult && (
                  <div
                    className={`alert ${smtpVerifyResult.ok ? 'alert-success' : 'alert-warn'}`}
                    style={{ marginBottom: '1rem' }}
                  >
                    <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                    <span>{smtpVerifyResult.message || smtpVerifyResult.error}</span>
                  </div>
                )}

                <button
                  type="button"
                  className="btn btn-outline-red"
                  disabled={smtpBusy}
                  onClick={handleVerifySmtp}
                >
                  <RefreshCw size={15} /> {smtpBusy ? 'Checking...' : 'Verify SMTP Handshake'}
                </button>
              </div>

              <div className="panel panel-accent">
                <div className="eyebrow">Live Delivery Test</div>
                <h2 style={{ fontFamily: 'var(--font-display)', margin: '0 0 0.7rem', fontSize: '1.5rem' }}>
                  Send Test <span className="accent-red">Email</span>
                </h2>
                <p className="text-muted" style={{ fontSize: '0.88rem', margin: '0 0 1.25rem' }}>
                  Triggers <code>POST /api/smtp/test</code> through Nodemailer to verify real inbox
                  delivery using the credentials stored in your <code>.env</code> file.
                </p>

                {testSendResult && (
                  <div
                    className={`alert ${testSendResult.sent ? 'alert-success' : testSendResult.ok ? 'alert-info' : 'alert-error'}`}
                    style={{ marginBottom: '1rem' }}
                  >
                    <span>
                      {testSendResult.sent
                        ? `Success! Test email delivered (${testSendResult.messageId}).`
                        : testSendResult.note || testSendResult.error}
                    </span>
                  </div>
                )}

                <form onSubmit={handleSendTestMail} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div className="field">
                    <label htmlFor="smtp-test-to">Recipient Email (leave blank for ADMIN_EMAIL)</label>
                    <input
                      id="smtp-test-to"
                      type="email"
                      className="input"
                      placeholder="your-inbox@gmail.com"
                      value={testEmailTo}
                      onChange={(e) => setTestEmailTo(e.target.value)}
                    />
                  </div>
                  <button type="submit" className="btn btn-primary" disabled={smtpBusy}>
                    <Send size={16} /> Send Diagnostic Email
                  </button>
                </form>

                <div className="alert alert-info" style={{ marginTop: '1.25rem', fontSize: '0.8rem' }}>
                  <span>
                    To activate live SMTP locally: copy <code>.env.example</code> to{' '}
                    <code>.env</code>, fill in your Gmail App Password (or Outlook/Brevo/Zoho SMTP),
                    and run <code>npm run dev:all</code>.
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Add / Edit Car Modal */}
      {carModalOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-card" style={{ width: 'min(640px, 100%)' }}>
            <button
              type="button"
              className="modal-close"
              onClick={() => setCarModalOpen(false)}
              aria-label="Close car form"
            >
              <X size={18} />
            </button>
            <h3 className="section-title" style={{ fontSize: '1.5rem', marginBottom: '1.2rem' }}>
              {editingId ? 'Edit Vehicle' : 'Add New Vehicle'}
            </h3>

            <form onSubmit={handleSaveCar} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
              <div className="form-grid-2">
                <div className="field">
                  <label>Vehicle Name *</label>
                  <input className="input" required value={carForm.name} onChange={(e) => setCarForm({ ...carForm, name: e.target.value })} />
                </div>
                <div className="field">
                  <label>Brand *</label>
                  <input className="input" required value={carForm.brand} onChange={(e) => setCarForm({ ...carForm, brand: e.target.value })} />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="field">
                  <label>Model / Variant *</label>
                  <input className="input" required value={carForm.model} onChange={(e) => setCarForm({ ...carForm, model: e.target.value })} />
                </div>
                <div className="field">
                  <label>Year *</label>
                  <input className="input" type="number" required value={carForm.year} onChange={(e) => setCarForm({ ...carForm, year: e.target.value })} />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="field">
                  <label>Price (INR) *</label>
                  <input className="input" type="number" required value={carForm.price} onChange={(e) => setCarForm({ ...carForm, price: e.target.value })} />
                </div>
                <div className="field">
                  <label>Kilometres *</label>
                  <input className="input" type="number" required value={carForm.kilometres} onChange={(e) => setCarForm({ ...carForm, kilometres: e.target.value })} />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="field">
                  <label>Fuel Type</label>
                  <select className="select" value={carForm.fuel} onChange={(e) => setCarForm({ ...carForm, fuel: e.target.value })}>
                    <option value="Petrol">Petrol</option>
                    <option value="Diesel">Diesel</option>
                    <option value="Electric">Electric</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="CNG">CNG</option>
                  </select>
                </div>
                <div className="field">
                  <label>Transmission</label>
                  <select className="select" value={carForm.transmission} onChange={(e) => setCarForm({ ...carForm, transmission: e.target.value })}>
                    <option value="Automatic">Automatic</option>
                    <option value="Manual">Manual</option>
                  </select>
                </div>
              </div>

              <div className="form-grid-2">
                <div className="field">
                  <label>Body Type</label>
                  <select className="select" value={carForm.bodyType} onChange={(e) => setCarForm({ ...carForm, bodyType: e.target.value })}>
                    <option value="Sedan">Sedan</option>
                    <option value="SUV">SUV</option>
                    <option value="Hatchback">Hatchback</option>
                    <option value="Coupe">Coupe</option>
                  </select>
                </div>
                <div className="field">
                  <label>Tag</label>
                  <select className="select" value={carForm.tag} onChange={(e) => setCarForm({ ...carForm, tag: e.target.value })}>
                    <option value="Featured">Featured</option>
                    <option value="Popular">Popular</option>
                    <option value="Certified">Certified</option>
                    <option value="New Arrival">New Arrival</option>
                  </select>
                </div>
              </div>

              <div className="field">
                <label>Image URL</label>
                <input className="input" placeholder="https://..." value={carForm.image} onChange={(e) => setCarForm({ ...carForm, image: e.target.value })} />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
                <button type="button" className="btn btn-ghost" onClick={() => setCarModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingId ? 'Save Changes' : 'Add Vehicle'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
