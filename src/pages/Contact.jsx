import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Clock, MessageCircle, Send } from 'lucide-react';
import SuccessPopup from '../components/SuccessPopup.jsx';
import usePageMeta from '../usePageMeta.js';
import { apiFetch } from '../api.js';
import { SITE, SERVICES } from '../data/siteData.js';

const SERVICE_OPTIONS = ['Catering / Food', ...SERVICES.map((s) => s.title)];
const EVENT_TYPES = ['Wedding', 'Mehndi / Engagement', 'Birthday', 'Corporate event', 'Family function', 'Other'];

const EMPTY = {
  name: '',
  phone: '',
  services: [],
  eventType: '',
  date: '',
  guests: '',
  venue: '',
  details: '',
  website: '', // hidden field, only bots fill it in
};

export default function Contact() {
  usePageMeta(
    'Contact Us | Get a Free Quote | MK Event Planners',
    'Contact MK Event Planners for catering, decoration, event planning and washrooms on rent. Send your request and our team will get in touch with you soon.'
  );

  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState('');
  const [sent, setSent] = useState(null); // { ref, name }

  const today = new Date().toISOString().split('T')[0];

  const update = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((er) => ({ ...er, [name]: undefined }));
  };

  const toggleService = (service) => {
    setForm((f) => ({
      ...f,
      services: f.services.includes(service)
        ? f.services.filter((s) => s !== service)
        : [...f.services, service],
    }));
    setErrors((er) => ({ ...er, services: undefined }));
  };

  const validate = () => {
    const er = {};
    if (!form.name.trim()) er.name = 'Please enter your name.';
    if (form.phone.replace(/\D/g, '').length < 10) er.phone = 'Please enter a valid phone number.';
    if (form.services.length === 0) er.services = 'Please choose at least one service.';
    return er;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (busy) return;
    const er = validate();
    setErrors(er);
    if (Object.keys(er).length > 0) return;

    setBusy(true);
    setServerError('');
    try {
      const data = await apiFetch('/api/quotes/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name.trim(),
          phone: form.phone.trim(),
          services: form.services,
          eventType: form.eventType,
          eventDate: form.date,
          guests: form.guests,
          locationDetails: form.venue.trim(),
          notes: form.details.trim(),
          website: form.website,
        }),
      });
      setSent({ ref: data.ref, name: form.name.trim().split(' ')[0] });
    } catch (err) {
      setServerError(
        err.status ? err.message : 'We could not reach the server. Please check your internet connection and try again.'
      );
    } finally {
      setBusy(false);
    }
  };

  const closePopup = () => {
    setSent(null);
    setForm(EMPTY);
    setErrors({});
  };

  return (
    <div className="contact-page">
      {/* Simple heading, no banner picture */}
      <section className="contact-head">
        <div className="container">
          <nav aria-label="Breadcrumb" className="breadcrumb">
            <Link to="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">Contact</span>
          </nav>
          <h1>Contact Us</h1>
          <p>Tell us about your event and we will reply with a clear quote.</p>
        </div>
      </section>

      <section className="contact-main">
        <div className="container contact-grid">
          {/* LEFT: details */}
          <aside className="contact-info" aria-label="Contact details">
            <h2>Get in touch</h2>
            <p className="contact-lead">
              Prefer to talk directly? Call or message us. We reply as soon as we can.
            </p>

            <ul className="info-list">
              <li>
                <span className="info-icon"><Phone size={22} aria-hidden="true" /></span>
                <div>
                  <h3>Call us</h3>
                  <a href={`tel:${SITE.phoneLink}`}>{SITE.phone}</a>
                </div>
              </li>
              <li>
                <span className="info-icon"><MessageCircle size={22} aria-hidden="true" /></span>
                <div>
                  <h3>WhatsApp</h3>
                  <a href={`https://wa.me/${SITE.whatsapp}`} target="_blank" rel="noreferrer">
                    Chat with us
                  </a>
                </div>
              </li>
              <li>
                <span className="info-icon"><Mail size={22} aria-hidden="true" /></span>
                <div>
                  <h3>Email</h3>
                  <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
                </div>
              </li>
              <li>
                <span className="info-icon"><MapPin size={22} aria-hidden="true" /></span>
                <div>
                  <h3>Address</h3>
                  <span>{SITE.address}</span>
                </div>
              </li>
              <li>
                <span className="info-icon"><Clock size={22} aria-hidden="true" /></span>
                <div>
                  <h3>Working hours</h3>
                  <span>{SITE.hours}</span>
                </div>
              </li>
            </ul>
          </aside>

          {/* RIGHT: form */}
          <div className="form-card">
            <h2>Request a quote</h2>
            <p className="form-lead">
              Fill in the details below and press Get quote. Our team will get in touch with you soon.
            </p>

            <form onSubmit={handleSubmit} noValidate>
              <div className="form-row">
                <div className="field">
                  <label htmlFor="name">Full name <span className="req">*</span></label>
                  <input
                    id="name" name="name" type="text" autoComplete="name" maxLength={80}
                    value={form.name} onChange={update}
                    aria-invalid={!!errors.name} aria-describedby={errors.name ? 'name-err' : undefined}
                  />
                  {errors.name && <p className="err" id="name-err">{errors.name}</p>}
                </div>
                <div className="field">
                  <label htmlFor="phone">Phone number <span className="req">*</span></label>
                  <input
                    id="phone" name="phone" type="tel" autoComplete="tel" placeholder="03XX XXXXXXX" maxLength={30}
                    value={form.phone} onChange={update}
                    aria-invalid={!!errors.phone} aria-describedby={errors.phone ? 'phone-err' : undefined}
                  />
                  {errors.phone && <p className="err" id="phone-err">{errors.phone}</p>}
                </div>
              </div>

              <fieldset className="field services-field">
                <legend>Services you need <span className="req">*</span></legend>
                <div className="service-chips">
                  {SERVICE_OPTIONS.map((s) => (
                    <label key={s} className={`service-chip ${form.services.includes(s) ? 'is-on' : ''}`}>
                      <input
                        type="checkbox"
                        checked={form.services.includes(s)}
                        onChange={() => toggleService(s)}
                      />
                      {s}
                    </label>
                  ))}
                </div>
                {errors.services && <p className="err">{errors.services}</p>}
              </fieldset>

              <div className="form-row">
                <div className="field">
                  <label htmlFor="eventType">Type of event</label>
                  <select id="eventType" name="eventType" value={form.eventType} onChange={update}>
                    <option value="">Select event type</option>
                    {EVENT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="date">Event date</label>
                  <input id="date" name="date" type="date" min={today} value={form.date} onChange={update} />
                </div>
              </div>

              <div className="form-row">
                <div className="field">
                  <label htmlFor="guests">Number of guests</label>
                  <input
                    id="guests" name="guests" type="number" min="1" max="100000" inputMode="numeric" placeholder="e.g. 300"
                    value={form.guests} onChange={update}
                  />
                </div>
                <div className="field">
                  <label htmlFor="venue">Venue / city</label>
                  <input
                    id="venue" name="venue" type="text" placeholder="Where is the event?" maxLength={200}
                    value={form.venue} onChange={update}
                  />
                </div>
              </div>

              <div className="field">
                <label htmlFor="details">Anything else we should know?</label>
                <textarea
                  id="details" name="details" rows="4" maxLength={500}
                  placeholder="Menu preferences, budget, decoration style, special requests..."
                  value={form.details} onChange={update}
                />
              </div>

              {/* Hidden field: real visitors never see or fill it */}
              <div className="sp-hp" aria-hidden="true">
                <label htmlFor="website">Website</label>
                <input
                  id="website" name="website" type="text" tabIndex={-1} autoComplete="off"
                  value={form.website} onChange={update}
                />
              </div>

              {serverError && <p className="ct-error" role="alert">{serverError}</p>}

              <button type="submit" className="btn btn-gold form-submit" disabled={busy}>
                <Send size={18} aria-hidden="true" /> {busy ? 'Sending...' : 'Get quote'}
              </button>
            </form>
          </div>
        </div>
      </section>

      {sent && <SuccessPopup name={sent.name} reference={sent.ref} onClose={closePopup} />}
    </div>
  );
}