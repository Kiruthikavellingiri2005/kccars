import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Clock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import BrandLogo from './BrandLogo';
import { MAP_EMBED_URL, MAP_LINK_URL, SHOWROOM_INFO } from '../data/cars';
import { fetchSmtpStatus } from '../utils/api';

export default function Footer() {
  const [smtp, setSmtp] = useState(null);

  useEffect(() => {
    let active = true;
    fetchSmtpStatus().then((data) => {
      if (active) setSmtp(data);
    });
    return () => {
      active = false;
    };
  }, []);

  const smtpBadge = smtp?.configured ? (
    <span className="badge badge-success">SMTP Live ({smtp.host})</span>
  ) : smtp?.offline ? (
    <span className="badge badge-warn">SMTP Server Standby</span>
  ) : (
    <span className="badge badge-yellow">SMTP Ready</span>
  );

  return (
    <footer className="site-footer">
      <div className="footer-top-strip">
        <div className="container footer-top-inner">
          <div>
            <h3 className="section-title" style={{ fontSize: '1.5rem', marginBottom: '0.2rem' }}>
              Find your next ride with <span style={{ color: 'var(--yellow)' }}>KCCars</span>
            </h3>
            <p className="text-muted" style={{ margin: 0, fontSize: '0.9rem' }}>
              Clean cars, yellow-tag pricing, instant booking confirmation.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.85rem', flexWrap: 'wrap', alignItems: 'center' }}>
            {smtpBadge}
            <Link to="/contact" className="btn btn-primary btn-sm">
              <Mail size={15} /> Contact Us
            </Link>
          </div>
        </div>
      </div>

      <div className="container">
        <div className="footer-grid">
          {/* Column 1: Brand & Contact */}
          <div>
            <Link to="/home">
              <BrandLogo onDark />
            </Link>
            <p className="text-muted" style={{ fontSize: '0.9rem', marginTop: '1rem', maxWidth: 320 }}>
              KCCars is Coimbatore&apos;s modern car rental platform—offering verified sedans and
              SUVs with transparent pricing and instant SMTP support.
            </p>

            <div className="footer-contact-list">
              <div className="footer-contact-item">
                <MapPin size={16} />
                <span>{SHOWROOM_INFO.address}</span>
              </div>
              <div className="footer-contact-item">
                <Phone size={16} />
                <a href={`tel:${SHOWROOM_INFO.phone.replace(/\s+/g, '')}`}>{SHOWROOM_INFO.phone}</a>
              </div>
              <div className="footer-contact-item">
                <Mail size={16} />
                <a href={`mailto:${SHOWROOM_INFO.email}`}>{SHOWROOM_INFO.email}</a>
              </div>
              <div className="footer-contact-item">
                <Clock size={16} />
                <span>{SHOWROOM_INFO.hours}</span>
              </div>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h4 className="footer-heading">Quick Links</h4>
            <ul className="footer-links">
              <li>
                <Link to="/home">
                  Home <ArrowUpRight size={13} />
                </Link>
              </li>
              <li>
                <Link to="/buy-cars">
                  All Rental Cars <ArrowUpRight size={13} />
                </Link>
              </li>
              <li>
                <Link to="/sell-car">
                  List / Sell Car <ArrowUpRight size={13} />
                </Link>
              </li>
              <li>
                <Link to="/services">
                  Services <ArrowUpRight size={13} />
                </Link>
              </li>
              <li>
                <Link to="/about">
                  About Us <ArrowUpRight size={13} />
                </Link>
              </li>
              <li>
                <Link to="/contact">
                  Contact <ArrowUpRight size={13} />
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Explore & Account */}
          <div>
            <h4 className="footer-heading">Explore</h4>
            <ul className="footer-links">
              <li>
                <Link to="/buy-cars?fuel=Diesel">Diesel Cars</Link>
              </li>
              <li>
                <Link to="/buy-cars?fuel=Petrol">Petrol Cars</Link>
              </li>
              <li>
                <Link to="/buy-cars?bodyType=SUV">SUV Rentals</Link>
              </li>
              <li>
                <Link to="/buy-cars?bodyType=Sedan">Luxury Sedans</Link>
              </li>
              <li>
                <Link to="/login">
                  <UserCheck size={14} style={{ color: 'var(--yellow)' }} /> Login / Sign Up
                </Link>
              </li>
              <li>
                <Link to="/admin-login">
                  <ShieldCheck size={14} style={{ color: 'var(--yellow)' }} /> Admin Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Exact Google Maps Embed */}
          <div>
            <h4 className="footer-heading">Showroom Location</h4>
            <div className="footer-map-card">
              <div className="footer-map-header">
                <span style={{ fontWeight: 700 }}>{SHOWROOM_INFO.locationName}</span>
                <a
                  href={MAP_LINK_URL}
                  target="_blank"
                  rel="noreferrer"
                  style={{ color: 'var(--yellow)', fontFamily: 'var(--font-mono)', fontSize: '0.7rem', fontWeight: 700 }}
                >
                  Directions ↗
                </a>
              </div>
              <div className="footer-map-frame">
                <iframe
                  title="KCCars Showroom — Trend Code Technology, Ganapathy, Coimbatore"
                  src={MAP_EMBED_URL}
                  width="400"
                  height="300"
                  style={{ border: 0 }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="strict-origin-when-cross-origin"
                />
              </div>
              <div
                style={{
                  padding: '0.65rem 1rem',
                  fontSize: '0.76rem',
                  color: '#D4D4D8',
                  borderTop: '1px solid rgba(255,255,255,0.1)',
                }}
              >
                {SHOWROOM_INFO.address}
              </div>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} <strong>KCCars</strong> · All Rights Reserved · Coimbatore, Tamil Nadu
          </span>
          <span className="mono" style={{ fontSize: '0.74rem', color: 'var(--yellow)' }}>
            Yellow &amp; White Modern Car Rental
          </span>
        </div>
      </div>
    </footer>
  );
}
