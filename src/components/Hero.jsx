import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import BrandMark from './BrandMark.jsx';

export default function Hero() {
  return (
    <section className="hero" style={{ '--hero-img': "url('/images/hero.jpg')" }}>
      <div className="hero-bg" aria-hidden="true" />
      <div className="container hero-inner">
        <div className="hero-copy">
          <p className="eyebrow">PREMIUM CATERING SERVICES</p>
          <h1>
            Delicious Food
            <br />
            Beautiful Events
          </h1>
          <p className="hero-sub">
            We create memorable moments with exceptional food and flawless service.
          </p>
          <span className="gold-rule" aria-hidden="true" />
          <Link to="/#contact" className="btn btn-gold">
            Get in Touch <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>

        <div className="hero-brand">
          <BrandMark src="/images/logo-white.png" light className="hero-logo" />
          <p className="hero-tagline">Good Food &nbsp;·&nbsp; Great People &nbsp;·&nbsp; Memorable Moments</p>
        </div>
      </div>

      {/* Curved gold line at the bottom, like the design */}
      <svg className="hero-curve" viewBox="0 0 1440 140" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="goldLine" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#a87f2f" />
            <stop offset="0.5" stopColor="#e3c27a" />
            <stop offset="1" stopColor="#b8893a" />
          </linearGradient>
        </defs>
        <path d="M0,95 C320,30 760,150 1440,22 L1440,140 L0,140 Z" fill="#0b2417" />
        <path d="M0,95 C320,30 760,150 1440,22" fill="none" stroke="url(#goldLine)" strokeWidth="4" />
      </svg>
    </section>
  );
}
