import React, { useState } from 'react';
import { CheckCircle2, MailCheck, ShieldCheck, Tag } from 'lucide-react';
import { addSellRequest, makeRequestId } from '../utils/storage';
import { submitSellCarRequest } from '../utils/api';

const FUEL_TYPES = ['Petrol', 'Diesel', 'Electric', 'Hybrid', 'CNG'];

export default function SellCarPage() {
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    brand: '',
    model: '',
    year: '2022',
    fuel: 'Petrol',
    expectedPrice: '',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);

    const requestId = makeRequestId('SELL');
    const submittedAt = new Date().toLocaleString('en-IN');

    const apiRes = await submitSellCarRequest({ ...form, requestId });

    const smtpStatus =
      apiRes.ok && apiRes.smtp?.sent
        ? 'sent'
        : apiRes.ok
        ? 'simulated'
        : apiRes.offline
        ? 'saved-offline'
        : 'failed';

    addSellRequest({
      id: requestId,
      name: form.name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      brand: form.brand.trim(),
      model: form.model.trim(),
      year: form.year,
      fuel: form.fuel,
      expectedPrice: form.expectedPrice,
      notes: form.notes.trim(),
      status: 'Pending',
      submittedAt,
      smtpStatus,
    });

    setSubmitting(false);
    setFeedback({
      requestId,
      sent: Boolean(apiRes.ok && apiRes.smtp?.sent),
      message:
        apiRes.ok && apiRes.smtp?.sent
          ? `Sell request (${requestId}) emailed to our valuation desk via SMTP!`
          : `Sell request (${requestId}) saved in our Admin Dashboard. ${
              apiRes.smtp?.note || apiRes.error || ''
            }`,
    });

    setForm({
      name: '',
      phone: '',
      email: '',
      brand: '',
      model: '',
      year: '2022',
      fuel: 'Petrol',
      expectedPrice: '',
      notes: '',
    });
  };

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="eyebrow">
            <Tag size={13} /> Fast Fair Valuation
          </div>
          <h1 className="display-title">
            Sell Your <span className="accent-red">Car</span>
          </h1>
          <p className="text-muted" style={{ maxWidth: 620, margin: '0.85rem 0 0' }}>
            Share your vehicle details for an instant valuation callback. Requests appear inside our
            Admin Dashboard and trigger an SMTP alert to our buyers.
          </p>
        </div>
      </section>

      <section className="section-tight" style={{ paddingBottom: '4.5rem' }}>
        <div className="container">
          <div className="detail-grid">
            <div className="panel panel-accent">
              <h2 className="section-title" style={{ fontSize: '1.55rem', marginBottom: '1.35rem' }}>
                Vehicle &amp; Owner <span className="accent-red">Details</span>
              </h2>

              {feedback && (
                <div
                  className={`alert ${feedback.sent ? 'alert-success' : 'alert-info'}`}
                  style={{ marginBottom: '1.25rem' }}
                >
                  <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                  <span>{feedback.message}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
                <div className="form-grid-2">
                  <div className="field">
                    <label htmlFor="s-name">Owner Name *</label>
                    <input
                      id="s-name"
                      className="input"
                      required
                      placeholder="Full name"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="s-phone">Phone Number *</label>
                    <input
                      id="s-phone"
                      className="input"
                      required
                      placeholder="10-digit mobile"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    />
                  </div>
                </div>

                <div className="field">
                  <label htmlFor="s-email">Email Address (for SMTP Auto-Reply)</label>
                  <input
                    id="s-email"
                    type="email"
                    className="input"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                </div>

                <div className="form-grid-2">
                  <div className="field">
                    <label htmlFor="s-brand">Car Brand *</label>
                    <input
                      id="s-brand"
                      className="input"
                      required
                      placeholder="e.g. Hyundai, BMW, Toyota"
                      value={form.brand}
                      onChange={(e) => setForm({ ...form, brand: e.target.value })}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="s-model">Model &amp; Variant *</label>
                    <input
                      id="s-model"
                      className="input"
                      required
                      placeholder="e.g. Creta SX (O)"
                      value={form.model}
                      onChange={(e) => setForm({ ...form, model: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-grid-2">
                  <div className="field">
                    <label htmlFor="s-year">Manufacturing Year *</label>
                    <input
                      id="s-year"
                      type="number"
                      min="1995"
                      max="2027"
                      className="input"
                      required
                      value={form.year}
                      onChange={(e) => setForm({ ...form, year: e.target.value })}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="s-fuel">Fuel Type *</label>
                    <select
                      id="s-fuel"
                      className="select"
                      value={form.fuel}
                      onChange={(e) => setForm({ ...form, fuel: e.target.value })}
                    >
                      {FUEL_TYPES.map((f) => (
                        <option key={f} value={f}>
                          {f}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="field">
                  <label htmlFor="s-price">Expected Price (INR) *</label>
                  <input
                    id="s-price"
                    type="number"
                    min="50000"
                    className="input"
                    required
                    placeholder="e.g. 1250000"
                    value={form.expectedPrice}
                    onChange={(e) => setForm({ ...form, expectedPrice: e.target.value })}
                  />
                </div>

                <div className="field">
                  <label htmlFor="s-notes">Condition Notes (Optional)</label>
                  <textarea
                    id="s-notes"
                    className="textarea"
                    style={{ minHeight: 90 }}
                    placeholder="Odometer reading, service history, single owner..."
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  />
                </div>

                <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
                  {submitting ? 'Submitting Request...' : 'Submit Car for Valuation'}
                </button>
              </form>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div className="feature-card">
                <div className="feature-icon">
                  <MailCheck size={24} />
                </div>
                <h3>Instant SMTP Notification</h3>
                <p>
                  Your vehicle details reach our procurement team&apos;s mailbox immediately—plus an
                  optional confirmation email sent straight to you.
                </p>
              </div>
              <div className="feature-card">
                <div className="feature-icon">
                  <ShieldCheck size={24} />
                </div>
                <h3>Zero Hidden Paperwork</h3>
                <p>
                  From RC transfer assistance to fair market pricing across Coimbatore, we handle
                  every step with full transparency.
                </p>
              </div>
              <div className="feature-card">
                <div className="feature-icon">
                  <Tag size={24} />
                </div>
                <h3>Same-Day Inspection</h3>
                <p>
                  Visit our showroom at No. 215, 2nd Floor, Shakthi Nagar, Near ICICI Bank,
                  Ganapathy, Coimbatore - 641006 or request an evaluator call at your convenience.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
