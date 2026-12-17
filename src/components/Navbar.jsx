import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ChevronDown, Menu, X } from 'lucide-react';
import BrandMark from './BrandMark.jsx';
import Icon from './Icon.jsx';
import { NAV_LINKS, SERVICES } from '../data/siteData.js';

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const dropRef = useRef(null);
  const location = useLocation();

  // Close menus when the page changes
  useEffect(() => {
    setMenuOpen(false);
    setServicesOpen(false);
  }, [location.pathname, location.hash]);

  // Close dropdown on outside click / Escape
  useEffect(() => {
    const onClick = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target)) setServicesOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setServicesOpen(false);
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="navbar-logo" aria-label="MK Event Planners home">
          <BrandMark src="/images/logo.png" />
        </Link>

        <nav className={`nav-links ${menuOpen ? 'is-open' : ''}`} aria-label="Main navigation">
          {NAV_LINKS.map((link) =>
            link.dropdown ? (
              <div
                key={link.label}
                className={`nav-dropdown ${servicesOpen ? 'is-open' : ''}`}
                ref={dropRef}
                onMouseEnter={() => window.innerWidth > 960 && setServicesOpen(true)}
                onMouseLeave={() => window.innerWidth > 960 && setServicesOpen(false)}
              >
                <button
                  type="button"
                  className="nav-link nav-dropdown-btn"
                  aria-expanded={servicesOpen}
                  aria-haspopup="true"
                  onClick={() => setServicesOpen((v) => !v)}
                >
                  {link.label}
                  <ChevronDown size={16} className="chev" aria-hidden="true" />
                </button>
                <div className="dropdown-panel" role="menu">
                  {SERVICES.map((s) => (
                    <Link key={s.key} to={s.to} className="dropdown-item" role="menuitem">
                      <span className="dropdown-icon">
                        <Icon name={s.icon} size={18} />
                      </span>
                      {s.title}
                    </Link>
                  ))}
                </div>
              </div>
            ) : link.to.includes('#') ? (
              <Link key={link.label} to={link.to} className="nav-link">
                {link.label}
              </Link>
            ) : (
              <NavLink
                key={link.label}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                {link.label}
              </NavLink>
            )
          )}
          <Link to="/#contact" className="btn btn-dark nav-cta-mobile">
            Book Now
          </Link>
        </nav>

        <Link to="/#contact" className="btn btn-dark nav-cta">
          Book Now
        </Link>

        <button
          type="button"
          className="menu-toggle"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((v) => !v)}
        >
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>
    </header>
  );
}
