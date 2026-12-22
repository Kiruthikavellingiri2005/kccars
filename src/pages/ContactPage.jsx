import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, Clock, Mail, MailCheck, MapPin, Phone, Send } from 'lucide-react';
import { MAP_EMBED_URL, MAP_LINK_URL, SHOWROOM_INFO } from '../data/cars';
import { addEnquiry, makeRequestId } from '../utils/storage';
import { fetchSmtpStatus, submitContactEnquiry } from '../utils/api';

export default function ContactPage() {
  const [searchParams] = useSearchParams();
  const initialCar = searchParams.get('car') || '';

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    carName: initialCar,
    message: initialCar ? `Hi Kovai Cars team, I would like more details about the ${initialCar}.` : '',
  });
  const [smtpInfo, setSmtpInfo] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    fetchSmtpStatus().then(setSmtpInfo);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback(null);
    setSubmitting(true);

    const requestId = makeRequestId('ENQ');
    const submittedAt = new Date().toLocaleString('en-IN');

    const apiRes = await submitContactEnquiry({
      ...form,
      subject: form.carName ? `Vehicle Enquiry: ${form.carName}` : 'General Website Enquiry',
      requestId,
    });

    const smtpStatus =
      apiRes.ok && apiRes.smtp?.sent
        ? 'sent'
        : apiRes.ok
        ? 'simulated'
        : apiRes.offline
        ? 'saved-offline'
        : 'failed';

    addEnquiry({
      id: requestId,
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      carName: form.carName.trim() || 'General Enquiry',
      message: form.message.trim(),
      submittedAt,
      smtpStatus,
    });

    setSubmitting(false);
    setFeedback({
      type: apiRes.ok && apiRes.smtp?.sent ? 'success' : 'info',
      requestId,
      text:
        apiRes.ok && apiRes.smtp?.sent
          ? `Enquiry (${requestId}) delivered via SMTP to our showroom! ${
              apiRes.smtp.autoReplySent ? 'A confirmation email was also sent to your inbox.' : ''
            }`
          : apiRes.ok
          ? `Enquiry (${requestId}) saved to the Admin Dashboard. ${apiRes.smtp?.note || ''}`
          : `Enquiry (${requestId}) saved to the Admin Dashboard. Note: ${apiRes.error}`,
    });

    setForm({ name: '', email: '', phone: '', carName: '', message: '' });
  };

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="eyebrow">Direct SMTP Concierge</div>
          <h1 className="display-title">
            Contact <span className="accent-red">Kovai Cars</span>
          </h1>
          <p className="text-muted" style={{ maxWidth: 620, margin: '0.85rem 0 0' }}>
            Send us an enquiry about any vehicle, financing, or showroom appointment. Every message
            is saved for our admins and dispatched through our Node + Nodemailer SMTP server.
          </p>
        </div>
      </section>

      <section className="section-tight" style={{ paddingBottom: '4.5rem' }}>
        <div className="container">
          <div className="detail-grid">
            {/* Form */}
            <div className="panel panel-accent">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '1rem',
                  marginBottom: '1.4rem',
                  flexWrap: 'wrap',
                }}
              >
                <h2 className="section-title" style={{ fontSize: '1.55rem' }}>
                  Send an <span className="accent-red">Enquiry</span>
                </h2>
                {smtpInfo?.configured ? (
                  <span className="badge badge-success">
                    <MailCheck size={12} /> SMTP Live
                  </span>
                ) : (
                  <span className="badge badge-red">
                    <Mail size={12} /> SMTP Ready (.env)
                  </span>
                )}
              </div>

              {feedback && (
                <div
                  className={`alert ${feedback.type === 'success' ? 'alert-success' : 'alert-info'}`}
                  style={{ marginBottom: '1.25rem' }}
                >
                  <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                  <span>{feedback.text}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
                <div className="form-grid-2">
                  <div className="field">
                    <label htmlFor="c-name">Full Name *</label>
                    <input
                      id="c-name"
                      className="input"
                      required
                      placeholder="Your name"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="c-phone">Phone Number *</label>
                    <input
                      id="c-phone"
                      className="input"
                      required
                      placeholder="+91 98422 XXXXX"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-grid-2">
                  <div className="field">
                    <label htmlFor="c-email">Email Address *</label>
                    <input
                      id="c-email"
                      type="email"
                      className="input"
                      required
                      placeholder="you@example.com"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="c-car">Vehicle of Interest (Optional)</label>
                    <input
                      id="c-car"
                      className="input"
                      placeholder="e.g. BMW 3 Series"
                      value={form.carName}
                      onChange={(e) => setForm({ ...form, carName: e.target.value })}
                    />
                  </div>
                </div>

                <div className="field">
                  <label htmlFor="c-msg">Your Message *</label>
                  <textarea
                    id="c-msg"
                    className="textarea"
                    required
                    placeholder="Ask about availability, pricing, exchange offers, or test drive slots..."
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                  />
                </div>

                <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
                  <Send size={17} /> {submitting ? 'Sending via SMTP...' : 'Send Enquiry'}
                </button>
              </form>
            </div>

            {/* Info & Map */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div className="panel">
                <div className="eyebrow" style={{ marginBottom: '0.6rem' }}>
                  Showroom Information
                </div>
                <div className="footer-contact-list" style={{ marginTop: 0 }}>
                  <div className="footer-contact-item" style={{ color: '#374151' }}>
                    <Phone size={18} style={{ color: '#000' }} />
                    <div>
                      <div style={{ color: '#000', fontWeight: 700 }}>Phone</div>
                      <span>{SHOWROOM_INFO.phone}</span>
                    </div>
                  </div>
                  <div className="footer-contact-item" style={{ color: '#374151' }}>
                    <Mail size={18} style={{ color: '#000' }} />
                    <div>
                      <div style={{ color: '#000', fontWeight: 700 }}>Email</div>
                      <span>{SHOWROOM_INFO.email}</span>
                    </div>
                  </div>
                  <div className="footer-contact-item" style={{ color: '#374151' }}>
                    <MapPin size={18} style={{ color: '#000' }} />
                    <div>
                      <div style={{ color: '#000', fontWeight: 700 }}>Showroom Address</div>
                      <span>{SHOWROOM_INFO.address}</span>
                    </div>
                  </div>
                  <div className="footer-contact-item" style={{ color: '#374151' }}>
                    <Clock size={18} style={{ color: '#000' }} />
                    <div>
                      <div style={{ color: '#000', fontWeight: 700 }}>Working Hours</div>
                      <span>{SHOWROOM_INFO.hours}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="footer-map-card">
                <div className="footer-map-header">
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontWeight: 600 }}>
                    <span className="pulse-dot" /> {SHOWROOM_INFO.locationName}
                  </span>
                  <a
                    href={MAP_LINK_URL}
                    target="_blank"
                    rel="noreferrer"
                    style={{ color: 'var(--yellow)', fontFamily: 'var(--font-mono)', fontSize: '0.7rem', fontWeight: 700 }}
                  >
                    Directions ↗
                  </a>
                </div>
                <div className="footer-map-frame" style={{ height: 270 }}>
                  <iframe
                    title="Showroom Location Map"
                    src={MAP_EMBED_URL}
                    width="400"
                    height="300"
                    style={{ border: 0 }}
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="strict-origin-when-cross-origin"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
