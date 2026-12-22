import { Link } from 'react-router-dom';
import { ArrowRight, Phone, Mail, Quote, Star, Check } from 'lucide-react';
import Hero from '../components/Hero.jsx';
import Stats from '../components/Stats.jsx';
import Icon from '../components/Icon.jsx';
import SmartImage from '../components/SmartImage.jsx';
import HomeGallery from '../components/HomeGallery.jsx';
import {
  SITE, SERVICES, FEATURES, STEPS, TESTIMONIALS, GALLERY,
} from '../data/siteData.js';

export default function Home() {
  return (
    <>
      <Hero />
      <Stats />

      {/* ABOUT */}
      <section className="section about">
        <div className="container about-grid">
          <div className="about-media">
            <SmartImage src=" /images/imageabout.png" alt="Elegant table setting by MK Event Planners" className="about-img" />
            <div className="about-badge">
              <strong>8+</strong>
              <span>Years of serving<br />memorable events</span>
            </div>
          </div>
          <div className="about-copy">
            <p className="section-kicker">About us</p>
            <h2>Your Trusted Catering & Event Management Team</h2>
            <p>
             MK Event Planners provides catering, event management and decoration services across Islamabad and Rawalpindi. We arrange weddings, mehndi functions, corporate events and family gatherings, taking care of everything from food preparation to venue setup.
            </p>
            <ul className="check-list">
              <li><Check size={18} aria-hidden="true" /> Custom catering menus to suit your budget</li>
              <li><Check size={18} aria-hidden="true" /> Catering, decoration and portable washroom rentals</li>
              <li><Check size={18} aria-hidden="true" /> Clear pricing and personalised event planning</li>
            </ul>
            <Link to="/about" className="btn btn-dark">
              Learn more about us <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section className="section services">
        <div className="container">
          <div className="section-head">
            <p className="section-kicker">Complete Catering &</p>
            <h2>Event Management Services</h2>
          </div>
          <div className="services-grid">
            {SERVICES.map((s) => (
              <Link to={s.to} className="service-card" key={s.key}>
                <span className="service-icon"><Icon name={s.icon} size={30} strokeWidth={1.4} /></span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
                <span className="service-link">View details <ArrowRight size={16} aria-hidden="true" /></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="section why">
        <div className="container">
          <div className="section-head light">
            <p className="section-kicker">Why choose us</p>
            <h2>Good food, great people, no stress</h2>
          </div>
          <div className="why-grid">
            {FEATURES.map((f) => (
              <div className="why-item" key={f.title}>
                <span className="why-icon"><Icon name={f.icon} size={28} strokeWidth={1.4} /></span>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="section steps">
        <div className="container">
          <div className="section-head">
            <p className="section-kicker">How it works</p>
            <h2>Four simple steps to a perfect event</h2>
          </div>
          <ol className="steps-grid">
            {STEPS.map((s, i) => (
              <li className="step" key={s.title}>
                <span className="step-num">{i + 1}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* GALLERY */}
           <HomeGallery />
      {/* TESTIMONIALS */}
      <section className="section testimonials">
        <div className="container">
          <div className="section-head">
            <p className="section-kicker">Kind words</p>
            <h2>What our clients say</h2>
          </div>
          <div className="testi-grid">
            {TESTIMONIALS.map((t) => (
              <figure className="testi" key={t.name}>
                <Quote size={26} className="testi-quote" aria-hidden="true" />
                <div className="stars" aria-label="5 out of 5 stars">
                  {[0, 1, 2, 3, 4].map((n) => <Star key={n} size={16} fill="currentColor" aria-hidden="true" />)}
                </div>
                <blockquote>{t.text}</blockquote>
                <figcaption>
                  <strong>{t.name}</strong>
                  <span>{t.event}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* CONTACT CTA */}
      <section className="cta" id="contact">
        <div className="container cta-inner">
          <div>
            <h2>Planning an event? Let us make it memorable.</h2>
            <p>Call, message or email us with your date and guest count. We will reply with a clear quote.</p>
          </div>
          <div className="cta-actions">
            <a className="btn btn-gold" href={`tel:${SITE.phoneLink}`}>
              <Phone size={18} aria-hidden="true" /> {SITE.phone}
            </a>
            <a className="btn btn-ghost" href={`mailto:${SITE.email}`}>
              <Mail size={18} aria-hidden="true" /> Email us
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
