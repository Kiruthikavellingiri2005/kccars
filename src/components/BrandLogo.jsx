import React from 'react';
import { Car } from 'lucide-react';

export default function BrandLogo({ compact = false, onDark = false }) {
  return (
    <span className={`kc-logo ${onDark ? 'on-dark' : ''}`}>
      <span className="kc-logo-icon" aria-hidden="true">
        <Car size={compact ? 20 : 22} strokeWidth={2.4} />
      </span>
      <span>
        <span>
          <span className="kc-logo-text-black">KC</span>
          <span className="kc-logo-text-yellow">Cars</span>
        </span>
        {!compact && <span className="kc-logo-sub">Car Rental · Coimbatore</span>}
      </span>
    </span>
  );
}
