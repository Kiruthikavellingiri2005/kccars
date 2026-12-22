import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { getCars } from '../utils/storage';
import CarCard from '../components/CarCard';

export default function BuyCarsPage() {
  const [cars, setCars] = useState(() => getCars());
  const [searchParams] = useSearchParams();

  const [query, setQuery] = useState('');
  const [brand, setBrand] = useState(searchParams.get('brand') || 'All');
  const [fuel, setFuel] = useState(searchParams.get('fuel') || 'All');
  const [transmission, setTransmission] = useState('All');
  const [bodyType, setBodyType] = useState(searchParams.get('bodyType') || 'All');
  const [budget, setBudget] = useState('All');
  const [sortBy, setSortBy] = useState('default');

  useEffect(() => {
    const sync = () => setCars(getCars());
    window.addEventListener('kovai-storage-change', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('kovai-storage-change', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const options = useMemo(
    () => ({
      brands: [...new Set(cars.map((c) => c.brand))].sort(),
      fuels: [...new Set(cars.map((c) => c.fuel))].sort(),
      transmissions: [...new Set(cars.map((c) => c.transmission))].sort(),
      bodyTypes: [...new Set(cars.map((c) => c.bodyType))].sort(),
    }),
    [cars]
  );

  const filteredCars = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = cars.filter((car) => {
      if (q) {
        const hay = `${car.name} ${car.brand} ${car.model}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (brand !== 'All' && car.brand !== brand) return false;
      if (fuel !== 'All' && car.fuel !== fuel) return false;
      if (transmission !== 'All' && car.transmission !== transmission) return false;
      if (bodyType !== 'All' && car.bodyType !== bodyType) return false;
      if (budget === 'under-10' && car.price >= 1000000) return false;
      if (budget === '10-20' && (car.price < 1000000 || car.price > 2000000)) return false;
      if (budget === '20-40' && (car.price < 2000000 || car.price > 4000000)) return false;
      if (budget === 'above-40' && car.price <= 4000000) return false;
      return true;
    });

    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.price - a.price);
    if (sortBy === 'year-desc') return [...list].sort((a, b) => b.year - a.year);
    return list;
  }, [cars, query, brand, fuel, transmission, bodyType, budget, sortBy]);

  const handleReset = () => {
    setQuery('');
    setBrand('All');
    setFuel('All');
    setTransmission('All');
    setBodyType('All');
    setBudget('All');
    setSortBy('default');
  };

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="eyebrow">Full Inventory Catalogue</div>
          <h1 className="display-title">
            Buy <span className="accent-red">Curated Cars</span>
          </h1>
          <p className="text-muted" style={{ maxWidth: 620, margin: '0.85rem 0 0' }}>
            Filter instantaneously by keyword, brand, fuel type, transmission, body style, or
            budget range. All filter options update automatically from live showroom inventory.
          </p>
        </div>
      </section>

      <section className="section-tight" style={{ paddingBottom: '4rem' }}>
        <div className="container">
          <div className="catalogue-toolbar">
            <div className="field">
              <label htmlFor="cat-search">Keyword Search</label>
              <div style={{ position: 'relative' }}>
                <Search
                  size={15}
                  style={{
                    position: 'absolute',
                    left: '0.8rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--text-muted)',
                  }}
                />
                <input
                  id="cat-search"
                  className="input"
                  style={{ paddingLeft: '2.35rem' }}
                  placeholder="Search BMW, Creta, Sedan..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="cat-brand">Brand</label>
              <select id="cat-brand" className="select" value={brand} onChange={(e) => setBrand(e.target.value)}>
                <option value="All">All Brands</option>
                {options.brands.map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="cat-fuel">Fuel</label>
              <select id="cat-fuel" className="select" value={fuel} onChange={(e) => setFuel(e.target.value)}>
                <option value="All">All Fuels</option>
                {options.fuels.map((f) => (
                  <option key={f} value={f}>{f}</option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="cat-trans">Transmission</label>
              <select
                id="cat-trans"
                className="select"
                value={transmission}
                onChange={(e) => setTransmission(e.target.value)}
              >
                <option value="All">All</option>
                {options.transmissions.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="cat-body">Body Type</label>
              <select
                id="cat-body"
                className="select"
                value={bodyType}
                onChange={(e) => setBodyType(e.target.value)}
              >
                <option value="All">All Styles</option>
                {options.bodyTypes.map((bt) => (
                  <option key={bt} value={bt}>{bt}</option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="cat-budget">Budget</label>
              <select id="cat-budget" className="select" value={budget} onChange={(e) => setBudget(e.target.value)}>
                <option value="All">Any Budget</option>
                <option value="under-10">Under ₹10 Lakh</option>
                <option value="10-20">₹10 – ₹20 Lakh</option>
                <option value="20-40">₹20 – ₹40 Lakh</option>
                <option value="above-40">Above ₹40 Lakh</option>
              </select>
            </div>

            <button
              type="button"
              className="btn btn-ghost"
              style={{ height: 46 }}
              onClick={handleReset}
            >
              <RotateCcw size={15} /> Reset
            </button>
          </div>

          <div className="catalogue-meta">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <SlidersHorizontal size={16} className="accent-red" />
              <span className="mono" style={{ fontSize: '0.88rem' }}>
                Showing <strong style={{ color: '#000' }}>{filteredCars.length}</strong> of{' '}
                {cars.length} vehicles
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
              <label htmlFor="cat-sort" className="mono text-muted" style={{ fontSize: '0.72rem', textTransform: 'uppercase' }}>
                Sort:
              </label>
              <select
                id="cat-sort"
                className="select"
                style={{ width: 'auto', minWidth: 190, padding: '0.52rem 0.85rem' }}
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="default">Default Order</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="year-desc">Newest Year First</option>
              </select>
            </div>
          </div>

          {filteredCars.length === 0 ? (
            <div className="panel" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
              <h3 style={{ fontFamily: 'var(--font-display)', margin: '0 0 0.5rem' }}>
                No matching vehicles found
              </h3>
              <p className="text-muted" style={{ margin: '0 0 1.4rem' }}>
                Try broadening your keyword or clearing one of the active filters.
              </p>
              <button type="button" className="btn btn-primary btn-sm" onClick={handleReset}>
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="cars-grid">
              {filteredCars.map((car) => (
                <CarCard key={car.id} car={car} />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
