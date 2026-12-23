import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin } from 'lucide-react';
import BrandMark from './BrandMark.jsx';
import { SITE, SERVICES } from '../data/siteData.js';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <BrandMark src="/images/logo-white.png" light className="footer-logo" />
          <p>Good food, great people and memorable moments for every celebration.</p>
        </div>

        <div>
          <h3>Quick links</h3>
          <ul>
            <li><Link to="/">Home</Link></li>
            <li><Link to="/about">About</Link></li>
            <li><Link to="/blog">Blog</Link></li>
            <li><Link to="/gallery">Gallery</Link></li>
            <li><Link to="/menu">Menu</Link></li>
            <li><Link to="/#contact">Contact</Link></li>
          </ul>
        </div>

        <div>
          <h3>Services</h3>
          <ul>
            {SERVICES.map((s) => (
              <li key={s.key}><Link to={s.to}>{s.title}</Link></li>
            ))}
          </ul>
        </div>

        <div>
          <h3>Contact</h3>
          <ul className="footer-contact">
            <li><Phone size={16} aria-hidden="true" /> <a href={`tel:${SITE.phoneLink}`}>{SITE.phone}</a></li>
            <li><Mail size={16} aria-hidden="true" /> <a href={`mailto:${SITE.email}`}>{SITE.email}</a></li>
            <li><MapPin size={16} aria-hidden="true" /> <span>{SITE.address}</span></li>
          </ul>
        </div>
      </div>
      <div className="footer-bottom">
        <div className="container">© {new Date().getFullYear()} {SITE.name}. All rights reserved by (Absoltix Solutions).</div>
      </div>
    </footer>
  );
}
