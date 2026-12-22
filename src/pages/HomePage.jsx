import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  Car,
  CheckCircle2,
  MailCheck,
  ShieldCheck,
  Tag,
} from 'lucide-react';
import { formatRentalPrice } from '../data/cars';
import { getCars } from '../utils/storage';
import SearchBar from '../components/SearchBar';
import CarCard from '../components/CarCard';
import TestDriveModal from '../components/TestDriveModal';

export default function HomePage() {
  const [cars, setCars] = useState(() => getCars());
  const [filters, setFilters] = useState({ brand: 'All', budget: 'All', fuel: 'All' });
  const [modalOpen, setModalOpen] = useState(false);
  const fleetRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const sync = () => setCars(getCars());
    window.addEventListener('kovai-storage-change', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('kovai-storage-change', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const brands = useMemo(() => [...new Set(cars.map((c) => c.brand))].sort(), [cars]);
  const spotlightCar = cars[0];

  const visibleCars = useMemo(() => {
    return cars.filter((car) => {
      if (filters.brand !== 'All' && car.brand !== filters.brand) return false;
      if (filters.fuel !== 'All' && car.fuel !== filters.fuel) return false;
      if (filters.budget === 'under-10' && car.price >= 1000000) return false;
      if (filters.budget === '10-20' && (car.price < 1000000 || car.price > 2000000)) return false;
      if (filters.budget === '20-40' && (car.price < 2000000 || car.price > 4000000)) return false;
      if (filters.budget === 'above-40' && car.price <= 4000000) return false;
      return true;
    });
  }, [cars, filters]);

  const handleSearch = () => {
    fleetRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <>
      {/* HERO SECTION (White bg, Yellow buttons, big heading) */}
      <section className="hero">
        <div className="container">
          <div className="hero-grid">
            <div>
              <div className="eyebrow">KCCars · Modern Car Rental</div>
              <h1 className="hero-headline">
                Find Your <span className="highlight-yellow">Perfect</span> Car
              </h1>
              <p className="hero-copy">
                Book clean, well-maintained sedans and SUVs across Coimbatore with transparent
                daily pricing, instant booking confirmation, and interactive 360° car inspection.
              </p>

              <div className="hero-cta-row">
                <a href="#rental-fleet" className="btn btn-primary btn-lg">
                  Explore Rental Fleet <ArrowRight size={17} />
                </a>
                <button
                  type="button"
                  className="btn btn-primary btn-lg"
                  onClick={() => setModalOpen(true)}
                >
                  <Calendar size={17} /> Book a Ride
                </button>
              </div>

              <div className="hero-stats">
                <div>
                  <div className="hero-stat-value">{cars.length}+</div>
                  <div className="hero-stat-label">Ready-to-Drive Cars</div>
                </div>
                <div>
                  <div className="hero-stat-value">100%</div>
                  <div className="hero-stat-label">Inspected &amp; Clean</div>
                </div>
                <div>
                  <div className="hero-stat-value">24/7</div>
                  <div className="hero-stat-label">SMTP Support</div>
                </div>
              </div>
            </div>

            {spotlightCar && (
              <div className="hero-visual-panel">
                <div className="hero-yellow-backdrop" aria-hidden="true" />
                <div className="hero-showcase-card">
                  <img
                    src={spotlightCar.image}
                    alt={spotlightCar.name}
                    className="hero-showcase-img"
                  />
                  <div className="hero-showcase-footer">
                    <div>
                      <div className="car-card-brand">{spotlightCar.brand} · Top Pick</div>
                      <div
                        style={{
                          fontFamily: 'var(--font-display)',
                          fontSize: '1.35rem',
                          fontWeight: 800,
                          color: '#000',
                        }}
                      >
                        {spotlightCar.name}
                      </div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.45rem' }}>
                      <span className="price-tag-yellow">
                        {formatRentalPrice(spotlightCar)} <small>/ day</small>
                      </span>
                      <Link to={`/car/${spotlightCar.id}`} className="mono" style={{ fontSize: '0.75rem', fontWeight: 700, textDecoration: 'underline' }}>
                        360° View →
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Search Bar */}
          <SearchBar
            brands={brands}
            value={filters}
            onChange={setFilters}
            onSearch={handleSearch}
          />
        </div>
      </section>

      {/* CAR CARDS (White cards with yellow price tags) */}
      <section className="section" ref={fleetRef} id="rental-fleet">
        <div className="container">
          <div className="section-header">
            <div>
              <div className="eyebrow">Available Right Now</div>
              <h2 className="section-title">Popular Rental Cars</h2>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              {(filters.brand !== 'All' || filters.budget !== 'All' || filters.fuel !== 'All') && (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setFilters({ brand: 'All', budget: 'All', fuel: 'All' })}
                >
                  Clear Filter
                </button>
              )}
              <Link to="/buy-cars" className="btn btn-primary btn-sm">
                View All Cars ({cars.length}) <ArrowRight size={14} />
              </Link>
            </div>
          </div>

          {visibleCars.length === 0 ? (
            <div className="panel" style={{ textAlign: 'center', padding: '3.5rem 2rem' }}>
              <Car size={36} style={{ marginInline: 'auto', marginBottom: '0.8rem' }} />
              <h3 style={{ fontFamily: 'var(--font-display)', margin: '0 0 0.5rem' }}>
                No cars match that filter
              </h3>
              <p className="text-muted" style={{ margin: '0 0 1.4rem' }}>
                Reset your filters or explore all {cars.length} vehicles in our KCCars fleet.
              </p>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => navigate('/buy-cars')}
              >
                Browse All Cars
              </button>
            </div>
          ) : (
            <div className="cars-grid">
              {visibleCars.slice(0, 6).map((car) => (
                <CarCard key={car.id} car={car} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* WHY KCCARS */}
      <section className="section section-alt">
        <div className="container">
          <div className="section-header">
            <div>
              <div className="eyebrow">Why Rent With Us</div>
              <h2 className="section-title">Simple. Transparent. Fast.</h2>
            </div>
          </div>

          <div className="features-grid">
            <div className="feature-card">
              <span className="feature-num">01</span>
              <div className="feature-icon">
                <CheckCircle2 size={24} />
              </div>
              <h3>No Hidden Charges</h3>
              <p>
                Clear yellow price tags on every vehicle. What you see per day is exactly what you
                plan for—zero surprises at pickup.
              </p>
            </div>

            <div className="feature-card">
              <span className="feature-num">02</span>
              <div className="feature-icon">
                <MailCheck size={24} />
              </div>
              <h3>Instant SMTP Alerts</h3>
              <p>
                Every booking, test drive request, and enquiry goes straight to our Coimbatore team
                via Nodemailer SMTP with auto-confirmation.
              </p>
            </div>

            <div className="feature-card">
              <span className="feature-num">03</span>
              <div className="feature-icon">
                <ShieldCheck size={24} />
              </div>
              <h3>360° Car Preview</h3>
              <p>
                Inspect our sedans and SUVs from every angle using the interactive 360° 3D viewer
                on both mobile and desktop before you book.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CALL TO ACTION */}
      <section className="section">
        <div className="container">
          <div className="cta-banner">
            <div style={{ maxWidth: 620 }}>
              <div className="eyebrow" style={{ background: '#000', color: '#FFCC00', borderColor: '#000' }}>
                <Tag size={13} /> Weekend &amp; Long-Term Deals
              </div>
              <h2 className="section-title" style={{ marginBottom: '0.55rem' }}>
                Ready to hit the road?
              </h2>
              <p style={{ margin: 0, color: '#27272A' }}>
                Reserve your preferred car in under a minute or reach our Ganapathy showroom desk
                for customized corporate and wedding rentals.
              </p>
            </div>
            <div style={{ display: 'flex', gap: '0.85rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-dark btn-lg"
                onClick={() => setModalOpen(true)}
              >
                <Calendar size={17} /> Reserve Now
              </button>
              <Link to="/contact" className="btn btn-ghost btn-lg">
                Contact Desk
              </Link>
            </div>
          </div>
        </div>
      </section>

      <TestDriveModal isOpen={modalOpen} onClose={() => setModalOpen(false)} cars={cars} />
    </>
  );
}
