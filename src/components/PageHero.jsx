import { Link } from 'react-router-dom';

export default function PageHero({ title, intro, crumb, image = '/images/hero.jpg' }) {
  return (
    <section className="hero page-hero" style={{ '--hero-img': `url('${image}')` }}>
      <div className="hero-bg" aria-hidden="true" />
      <div className="container page-hero-inner">
        <nav aria-label="Breadcrumb" className="breadcrumb">
          <Link to="/">Home</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{crumb}</span>
        </nav>
        <h1>{title}</h1>
        {intro && <p className="hero-sub">{intro}</p>}
        <span className="gold-rule" aria-hidden="true" />
      </div>
      <svg className="hero-curve" viewBox="0 0 1440 140" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="goldLinePage" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#a87f2f" />
            <stop offset="0.5" stopColor="#e3c27a" />
            <stop offset="1" stopColor="#b8893a" />
          </linearGradient>
        </defs>
        <path d="M0,95 C320,30 760,150 1440,22 L1440,140 L0,140 Z" fill="#0b2417" />
        <path d="M0,95 C320,30 760,150 1440,22" fill="none" stroke="url(#goldLinePage)" strokeWidth="4" />
      </svg>
    </section>
  );
}