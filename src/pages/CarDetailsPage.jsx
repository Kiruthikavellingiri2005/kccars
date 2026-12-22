import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Box, Calendar, Image, Info, Mail, ShieldCheck } from 'lucide-react';
import { formatINR, formatRentalPrice } from '../data/cars';
import { getCars } from '../utils/storage';
import TestDriveModal from '../components/TestDriveModal';
import Car360Viewer from '../components/Car360Viewer';

export default function CarDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [cars, setCars] = useState(() => getCars());
  const [modalOpen, setModalOpen] = useState(false);
  const [viewMode, setViewMode] = useState('360');

  useEffect(() => {
    const sync = () => setCars(getCars());
    window.addEventListener('kovai-storage-change', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('kovai-storage-change', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const car = cars.find((c) => String(c.id) === String(id));

  if (!car) {
    return (
      <section className="page-hero" style={{ minHeight: '70vh', display: 'grid', placeItems: 'center' }}>
        <div className="container" style={{ textAlign: 'center' }}>
          <h1 className="display-title" style={{ marginBottom: '1rem' }}>
            Vehicle Not <span className="accent-red">Found</span>
          </h1>
          <p className="text-muted" style={{ marginBottom: '2rem' }}>
            This vehicle may have been sold or removed by the administrator.
          </p>
          <Link to="/buy-cars" className="btn btn-primary">
            Back to Catalogue
          </Link>
        </div>
      </section>
    );
  }

  const specs = [
    { label: 'Brand', value: car.brand },
    { label: 'Model', value: car.model },
    { label: 'Year', value: car.year },
    { label: 'Fuel Type', value: car.fuel },
    { label: 'Transmission', value: car.transmission },
    { label: 'Body Type', value: car.bodyType || 'Sedan' },
    { label: 'Kilometres Driven', value: `${Number(car.kilometres || 0).toLocaleString('en-IN')} km` },
    { label: 'Engine Capacity', value: car.engineCapacity || '1995 cc' },
    { label: 'Seating Capacity', value: `${car.seatingCapacity || 5} Seats` },
    { label: 'Owner Type', value: car.ownerType || 'First Owner' },
    { label: 'Colour', value: car.colour || 'Obsidian Black' },
    { label: 'Showroom Status', value: car.tag || 'Available' },
  ];

  return (
    <section style={{ paddingTop: 'calc(var(--nav-height) + 2.5rem)', paddingBottom: '4.5rem' }}>
      <div className="container">
        <Link
          to="/buy-cars"
          className="btn btn-ghost btn-sm"
          style={{ marginBottom: '1.75rem' }}
        >
          <ArrowLeft size={15} /> Back to Buy Cars
        </Link>

        <div className="detail-grid">
          <div>
            <div className="viewer-mode-tabs" role="tablist" aria-label="Vehicle media mode">
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === '360'}
                className={`viewer-mode-tab ${viewMode === '360' ? 'active' : ''}`}
                onClick={() => setViewMode('360')}
              >
                <Box size={16} /> 360° Interactive 3D View
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'photo'}
                className={`viewer-mode-tab ${viewMode === 'photo' ? 'active' : ''}`}
                onClick={() => setViewMode('photo')}
              >
                <Image size={16} /> Studio Photo
              </button>
            </div>

            {viewMode === '360' ? (
              <Car360Viewer car={car} />
            ) : (
              <div className="detail-image-frame">
                <img src={car.image} alt={car.name} />
                <span
                  className="badge badge-red"
                  style={{ position: 'absolute', top: '1.1rem', left: '1.1rem' }}
                >
                  <span className="pulse-dot" /> {car.tag || 'Featured'}
                </span>
              </div>
            )}

            <div className="panel" style={{ marginTop: '1.5rem' }}>
              <div className="eyebrow" style={{ marginBottom: '0.45rem' }}>
                Vehicle Overview
              </div>
              <p className="text-muted" style={{ margin: 0, fontSize: '0.98rem' }}>
                {car.description ||
                  `Well-maintained ${car.year} ${car.brand} ${car.model} available for inspection and test drive at our Coimbatore showroom.`}
              </p>
            </div>

            <div className="alert alert-info" style={{ marginTop: '1.1rem' }}>
              <Info size={18} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>
                <strong>Note:</strong> Vehicle specifications and pricing shown here are sample
                records managed through the Kovai Cars showroom catalogue.
              </span>
            </div>
          </div>

          <div className="panel panel-accent">
            <div className="car-card-brand">{car.brand} · {car.year}</div>
            <h1 className="section-title" style={{ marginTop: '0.3rem', marginBottom: '0.5rem' }}>
              {car.name}
            </h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flexWrap: 'wrap', marginBottom: '0.4rem' }}>
              <span className="price-tag-yellow" style={{ fontSize: '1.35rem', padding: '0.48rem 1rem' }}>
                {formatRentalPrice(car)} <small>/ day</small>
              </span>
              <span className="mono text-muted" style={{ fontSize: '0.84rem' }}>
                Guide Value: {formatINR(car.price)}
              </span>
            </div>
            <div className="text-muted" style={{ fontSize: '0.82rem', marginBottom: '1.35rem' }}>
              Clean &amp; inspected · Instant booking confirmation via SMTP
            </div>

            <div className="specs-grid">
              {specs.map((s) => (
                <div className="spec-box" key={s.label}>
                  <div className="spec-box-label">{s.label}</div>
                  <div className="spec-box-value">{s.value}</div>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '1.6rem' }}>
              <button
                type="button"
                className="btn btn-primary btn-lg"
                onClick={() => navigate(`/contact?car=${encodeURIComponent(car.name)}`)}
              >
                <Mail size={17} /> Enquire Now via SMTP
              </button>
              <button
                type="button"
                className="btn btn-outline-red btn-lg"
                onClick={() => setModalOpen(true)}
              >
                <Calendar size={17} /> Request Test Drive
              </button>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.45rem',
                  fontSize: '0.78rem',
                  color: 'var(--text-muted)',
                  marginTop: '0.3rem',
                }}
              >
                <ShieldCheck size={14} className="accent-red" /> Instant email confirmation via Nodemailer SMTP
              </div>
            </div>
          </div>
        </div>
      </div>

      <TestDriveModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        cars={cars}
        defaultCar={car.name}
      />
    </section>
  );
}
