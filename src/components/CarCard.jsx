import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Fuel, Settings2, Users } from 'lucide-react';
import { formatRentalPrice } from '../data/cars';

export default function CarCard({ car }) {
  return (
    <article className="car-card">
      <Link to={`/car/${car.id}`} className="car-card-media" aria-label={`View ${car.name}`}>
        <img src={car.image} alt={car.name} loading="lazy" />
        <span className="badge car-card-tag">{car.tag || 'Available'}</span>
        <span className="price-tag-yellow car-card-price-float">
          {formatRentalPrice(car)} <small>/ day</small>
        </span>
      </Link>

      <div className="car-card-body">
        <div>
          <div className="car-card-brand">
            {car.brand} · {car.year}
          </div>
          <Link to={`/car/${car.id}`}>
            <h3 className="car-card-title">{car.name}</h3>
          </Link>
        </div>

        <div className="car-card-specs">
          <span className="spec-pill">
            <Fuel size={14} /> {car.fuel}
          </span>
          <span className="spec-pill">
            <Settings2 size={14} /> {car.transmission}
          </span>
          <span className="spec-pill">
            <Users size={14} /> {car.seatingCapacity || 5} Seats
          </span>
        </div>

        <div className="car-card-footer">
          <div>
            <span className="car-price-sub">Daily Rental</span>
            <span className="car-price">{formatRentalPrice(car)}</span>
          </div>
          <Link to={`/car/${car.id}`} className="btn btn-primary btn-sm">
            Rent Now <ArrowUpRight size={14} />
          </Link>
        </div>
      </div>
    </article>
  );
}
