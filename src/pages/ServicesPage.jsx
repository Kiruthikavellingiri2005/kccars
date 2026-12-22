import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  Car,
  FileSearch,
  Headphones,
  ShieldCheck,
  Tag,
} from 'lucide-react';

const SERVICES = [
  {
    num: '01',
    icon: Car,
    title: 'Car Discovery',
    desc: 'Explore a curated showroom of sedans and SUVs using instant keyword search, five dynamic filters, and four sorting modes.',
  },
  {
    num: '02',
    icon: FileSearch,
    title: 'Vehicle Information',
    desc: 'Inspect full spec sheets on every vehicle detail page—kilometres driven, engine capacity, owner history, and showroom status.',
  },
  {
    num: '03',
    icon: ShieldCheck,
    title: 'Buying Assistance',
    desc: 'Guided support comparing models, budget brackets, and fuel types so you pick the right vehicle with zero guesswork.',
  },
  {
    num: '04',
    icon: Tag,
    title: 'Sell Your Car',
    desc: 'Submit your car details online for rapid procurement review and a competitive valuation offer.',
  },
  {
    num: '05',
    icon: Calendar,
    title: 'Test Drive Enquiry',
    desc: 'Reserve your preferred vehicle, date, and time slot through our instant modal booking workflow with Request ID tracking.',
  },
  {
    num: '06',
    icon: Headphones,
    title: 'Customer Support',
    desc: 'SMTP-powered direct enquiry desk ensuring every customer message hits our showroom team immediately.',
  },
];

export default function ServicesPage() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="eyebrow">Full-Spectrum Automotive Care</div>
          <h1 className="display-title">
            Our <span className="accent-red">Services</span>
          </h1>
          <p className="text-muted" style={{ maxWidth: 620, margin: '0.85rem 0 0' }}>
            From first discovery to final handover, Kovai Cars unites modern digital convenience
            with personal Coimbatore showroom hospitality.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="features-grid">
            {SERVICES.map((svc) => {
              const Icon = svc.icon;
              return (
                <div className="feature-card" key={svc.num}>
                  <span className="feature-num">{svc.num}</span>
                  <div className="feature-icon">
                    <Icon size={24} />
                  </div>
                  <h3>{svc.title}</h3>
                  <p>{svc.desc}</p>
                </div>
              );
            })}
          </div>

          <div className="cta-banner" style={{ marginTop: '3.5rem' }}>
            <div>
              <div className="eyebrow">Ready to Begin?</div>
              <h2 className="section-title">Talk to our showroom desk today.</h2>
            </div>
            <div style={{ display: 'flex', gap: '0.85rem', flexWrap: 'wrap' }}>
              <Link to="/buy-cars" className="btn btn-primary">
                Browse Cars <ArrowRight size={16} />
              </Link>
              <Link to="/contact" className="btn btn-ghost">
                Contact via SMTP
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
