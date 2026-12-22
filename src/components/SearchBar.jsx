import React from 'react';
import { Search } from 'lucide-react';

export default function SearchBar({ brands, value, onChange, onSearch }) {
  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch();
  };

  return (
    <form className="search-bar-shell" onSubmit={handleSubmit}>
      <div className="search-bar-grid">
        <div className="field">
          <label htmlFor="home-brand">Brand</label>
          <select
            id="home-brand"
            className="select"
            value={value.brand}
            onChange={(e) => onChange({ ...value, brand: e.target.value })}
          >
            <option value="All">All Brands</option>
            {brands.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="home-budget">Budget Range</label>
          <select
            id="home-budget"
            className="select"
            value={value.budget}
            onChange={(e) => onChange({ ...value, budget: e.target.value })}
          >
            <option value="All">Any Budget</option>
            <option value="under-10">Under ₹10 Lakh</option>
            <option value="10-20">₹10 – ₹20 Lakh</option>
            <option value="20-40">₹20 – ₹40 Lakh</option>
            <option value="above-40">Above ₹40 Lakh</option>
          </select>
        </div>

        <div className="field">
          <label htmlFor="home-fuel">Fuel Type</label>
          <select
            id="home-fuel"
            className="select"
            value={value.fuel}
            onChange={(e) => onChange({ ...value, fuel: e.target.value })}
          >
            <option value="All">All Fuels</option>
            <option value="Petrol">Petrol</option>
            <option value="Diesel">Diesel</option>
            <option value="Electric">Electric</option>
            <option value="Hybrid">Hybrid</option>
            <option value="CNG">CNG</option>
          </select>
        </div>

        <button type="submit" className="btn btn-primary" style={{ height: '46px' }}>
          <Search size={16} /> Search Collection
        </button>
      </div>
    </form>
  );
}
