import React, { useState } from 'react';
import { Calendar, CheckCircle2, MailCheck, X } from 'lucide-react';
import { addTestDrive, makeRequestId } from '../utils/storage';
import { submitTestDriveBooking } from '../utils/api';

const TIME_SLOTS = ['10:00 AM', '11:30 AM', '02:00 PM', '04:00 PM', '05:30 PM'];

export default function TestDriveModal({ isOpen, onClose, cars, defaultCar = '' }) {
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    carName: defaultCar || cars[0]?.name || '',
    date: '',
    time: TIME_SLOTS[0],
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const resetAndClose = () => {
    setResult(null);
    setError('');
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.name.trim() || !form.phone.trim() || !form.email.trim() || !form.date) {
      setError('Please fill in your name, phone, email, and preferred date.');
      return;
    }

    setSubmitting(true);
    const requestId = makeRequestId('TD');
    const submittedAt = new Date().toLocaleString('en-IN');

    const apiRes = await submitTestDriveBooking({ ...form, requestId });

    const smtpStatus =
      apiRes.ok && apiRes.smtp?.sent
        ? 'sent'
        : apiRes.ok
        ? 'simulated'
        : apiRes.offline
        ? 'saved-offline'
        : 'failed';

    addTestDrive({
      id: requestId,
      name: form.name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      carName: form.carName,
      date: form.date,
      time: form.time,
      notes: form.notes.trim(),
      status: 'Pending',
      submittedAt,
      smtpStatus,
    });

    setSubmitting(false);
    setResult({
      requestId,
      carName: form.carName,
      date: form.date,
      time: form.time,
      smtpStatus,
      smtpNote:
        apiRes.smtp?.sent
          ? `Confirmation email dispatched via SMTP (${apiRes.smtp.messageId}).`
          : apiRes.smtp?.note || apiRes.error || 'Booking saved locally in your Admin Dashboard.',
    });
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Book a Test Drive">
      <div className="modal-card">
        <button type="button" className="modal-close" onClick={resetAndClose} aria-label="Close modal">
          <X size={18} />
        </button>

        {result ? (
          <div style={{ textAlign: 'center', padding: '1rem 0' }}>
            <div
              className="feature-icon"
              style={{ marginInline: 'auto', width: 64, height: 64, borderRadius: '50%' }}
            >
              <CheckCircle2 size={32} />
            </div>
            <div className="eyebrow" style={{ marginTop: '0.5rem' }}>
              Request Logged
            </div>
            <h3 className="section-title" style={{ fontSize: '1.75rem', marginBottom: '0.6rem' }}>
              Test Drive Booked!
            </h3>
            <p className="text-muted" style={{ fontSize: '0.94rem', marginBottom: '1.35rem' }}>
              Your request for the <strong style={{ color: '#000' }}>{result.carName}</strong> on{' '}
              <strong style={{ color: '#000' }}>{result.date}</strong> at{' '}
              <strong style={{ color: '#000' }}>{result.time}</strong> is pending confirmation.
            </p>
            <div
              className="spec-box"
              style={{ display: 'inline-block', padding: '0.75rem 1.5rem', marginBottom: '1.25rem' }}
            >
              <span className="spec-box-label">Request ID</span>
              <div className="spec-box-value mono accent-red">{result.requestId}</div>
            </div>
            <div
              className={`alert ${result.smtpStatus === 'sent' ? 'alert-success' : 'alert-info'}`}
              style={{ textAlign: 'left', marginBottom: '1.4rem' }}
            >
              <MailCheck size={18} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{result.smtpNote}</span>
            </div>
            <button type="button" className="btn btn-primary" onClick={resetAndClose}>
              Done
            </button>
          </div>
        ) : (
          <>
            <div className="eyebrow">
              <Calendar size={13} /> Private Driving Experience
            </div>
            <h3 className="section-title" style={{ fontSize: '1.65rem', marginBottom: '0.45rem' }}>
              Book a <span className="accent-red">Test Drive</span>
            </h3>
            <p className="text-muted" style={{ fontSize: '0.88rem', margin: '0 0 1.4rem' }}>
              Saved to the Admin Dashboard and dispatched straight to our showroom via SMTP.
            </p>

            {error && (
              <div className="alert alert-error" style={{ marginBottom: '1rem' }}>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="form-grid-2">
                <div className="field">
                  <label htmlFor="td-name">Full Name *</label>
                  <input
                    id="td-name"
                    className="input"
                    required
                    placeholder="e.g. Karthik R"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label htmlFor="td-phone">Phone Number *</label>
                  <input
                    id="td-phone"
                    className="input"
                    required
                    placeholder="10-digit mobile"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="field">
                  <label htmlFor="td-email">Email Address *</label>
                  <input
                    id="td-email"
                    type="email"
                    className="input"
                    required
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label htmlFor="td-car">Selected Vehicle *</label>
                  <select
                    id="td-car"
                    className="select"
                    value={form.carName}
                    onChange={(e) => setForm({ ...form, carName: e.target.value })}
                  >
                    {cars.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name} ({c.year})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-grid-2">
                <div className="field">
                  <label htmlFor="td-date">Preferred Date *</label>
                  <input
                    id="td-date"
                    type="date"
                    className="input"
                    required
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label htmlFor="td-time">Preferred Time *</label>
                  <select
                    id="td-time"
                    className="select"
                    value={form.time}
                    onChange={(e) => setForm({ ...form, time: e.target.value })}
                  >
                    {TIME_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="field">
                <label htmlFor="td-notes">Additional Notes (Optional)</label>
                <input
                  id="td-notes"
                  className="input"
                  placeholder="Home doorstep test drive, trade-in inquiry, etc."
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                />
              </div>

              <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
                {submitting ? 'Dispatching Booking...' : 'Confirm Test Drive Request'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
