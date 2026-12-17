import { useEffect, useRef } from 'react';
import { Check } from 'lucide-react';

// Little coloured dots that burst out of the tick mark
const BURST = Array.from({ length: 12 }, (_, i) => {
  const angle = (i / 12) * Math.PI * 2;
  const far = i % 2 === 0 ? 74 : 54;
  return {
    x: `${Math.round(Math.cos(angle) * far)}px`,
    y: `${Math.round(Math.sin(angle) * far)}px`,
    color: ['#c9a24b', '#e3c27a', '#14452c', '#a87f2f'][i % 4],
  };
});

export default function SuccessPopup({ name, reference, onClose }) {
  const buttonRef = useRef(null);

  // Focus the button, stop the page behind from scrolling, close with Esc
  useEffect(() => {
    buttonRef.current?.focus();
    const old = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab') {
        e.preventDefault();
        buttonRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = old;
      document.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  return (
    <div className="sp-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="sp-modal" role="dialog" aria-modal="true" aria-labelledby="sp-title" aria-describedby="sp-text">
        <div className="sp-icon">
          <span className="sp-ring" aria-hidden="true" />
          <span className="sp-ring two" aria-hidden="true" />
          <svg className="sp-tick" viewBox="0 0 52 52" aria-hidden="true">
            <circle cx="26" cy="26" r="24" />
            <path d="M15 27 l8 8 l14 -17" />
          </svg>
          <span className="sp-burst" aria-hidden="true">
            {BURST.map((b, i) => (
              <i key={i} style={{ '--x': b.x, '--y': b.y, background: b.color, animationDelay: `${0.5 + (i % 3) * 0.05}s` }} />
            ))}
          </span>
        </div>

        <h2 id="sp-title">Thank you{name ? `, ${name}` : ''}!</h2>
        <p id="sp-text">
          We have received your request. Our team will get in touch with you soon.
        </p>
        {reference && (
          <p className="sp-ref">
            Your reference: <strong>{reference}</strong>
          </p>
        )}
        <button type="button" className="btn btn-gold sp-btn" onClick={onClose} ref={buttonRef}>
          <Check size={18} aria-hidden="true" /> Done
        </button>
      </div>
    </div>
  );
}