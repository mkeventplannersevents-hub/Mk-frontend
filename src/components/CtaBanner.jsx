import { Phone, Mail } from 'lucide-react';
import { SITE } from '../data/siteData.js';

export default function CtaBanner() {
  return (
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
  );
}