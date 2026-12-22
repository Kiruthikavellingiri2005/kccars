import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Compass, Eye, HeartHandshake } from 'lucide-react';
import { SHOWROOM_IMAGE } from '../data/cars';

export default function AboutPage() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="eyebrow">Coimbatore Roots · Bold Craft</div>
          <h1 className="display-title">
            About <span className="accent-red">Kovai Cars</span>
          </h1>
          <p className="text-muted" style={{ maxWidth: 640, margin: '0.85rem 0 0' }}>
            Built for drivers who refuse ordinary. We connect discerning buyers and sellers across
            Coimbatore through a striking digital platform backed by real-time SMTP communication.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="detail-grid" style={{ alignItems: 'center', marginBottom: '4rem' }}>
            <div>
              <div className="eyebrow">Our Story</div>
              <h2 className="section-title" style={{ marginBottom: '1.1rem' }}>
                Engineering trust in every <span className="accent-red">kilometre.</span>
              </h2>
              <p className="text-muted">
                Founded in Coimbatore, Tamil Nadu, Kovai Cars reimagines the automobile discovery
                experience. Instead of cluttered listings and unanswered calls, we built a focused
                showroom platform combining bold obsidian-and-crimson design, transparent vehicle
                specifications, and instant email dispatch.
              </p>
              <p className="text-muted">
                Whether you are upgrading to a luxury German sedan, searching for a dependable
                family SUV, or looking to sell your current car quickly, our platform keeps every
                request tracked inside our admin dashboard and delivered straight to our team&apos;s
                inbox via Nodemailer SMTP.
              </p>
              <Link to="/buy-cars" className="btn btn-primary" style={{ marginTop: '0.85rem' }}>
                Explore Our Fleet <ArrowRight size={16} />
              </Link>
            </div>
            <div className="detail-image-frame">
              <img src={SHOWROOM_IMAGE} alt="Dark automotive showroom with crimson accent lighting" />
            </div>
          </div>

          <div className="features-grid">
            <div className="feature-card">
              <span className="feature-num">01</span>
              <div className="feature-icon">
                <Compass size={24} />
              </div>
              <h3>Our Mission</h3>
              <p>
                To deliver a crystal-clear, fast, and rewarding car-buying and selling journey in
                Coimbatore with zero friction between online browsing and showroom visits.
              </p>
            </div>

            <div className="feature-card">
              <span className="feature-num">02</span>
              <div className="feature-icon">
                <Eye size={24} />
              </div>
              <h3>Our Vision</h3>
              <p>
                To become Tamil Nadu&apos;s benchmark digital automobile showroom where curated
                inventory, design craft, and instant responsiveness set the standard.
              </p>
            </div>

            <div className="feature-card">
              <span className="feature-num">03</span>
              <div className="feature-icon">
                <HeartHandshake size={24} />
              </div>
              <h3>Our Values</h3>
              <p>
                Transparency in every spec, respect for every customer&apos;s time, precision in
                curation, and relentless pride in automotive excellence.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
