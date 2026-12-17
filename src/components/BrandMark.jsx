import { useState } from 'react';

// Shows your logo image. If the file is missing, shows a text logo instead.
export default function BrandMark({ src, light = false, className = '' }) {
  const [failed, setFailed] = useState(false);

  if (!failed) {
    return (
      <img
        src={src}
        alt="MK Event Planners – Catering Services"
        className={`brand-img ${className}`}
        onError={() => setFailed(true)}
      />
    );
  }

  return (
    <div className={`brand-fallback ${light ? 'is-light' : ''} ${className}`}>
      <span className="brand-mk">MK</span>
      <span className="brand-text">
        <span>
          <strong>mk</strong>eventplanners
        </span>
        <small>CATERING SERVICES</small>
      </span>
    </div>
  );
}
