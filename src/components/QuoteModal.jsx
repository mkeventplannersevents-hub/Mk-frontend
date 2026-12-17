import { useEffect, useRef, useState } from 'react';
import { X, Send, Check } from 'lucide-react';
import { apiFetch } from '../api.js';

const EVENT_TYPES = [
  'Wedding / Reception', 'Mehndi / Mayun', 'Engagement', 'Birthday', 'Corporate event',
  'Family gathering', 'Hi Tea party', 'Other',
];
const LOCATIONS = ['My own house', 'Rooftop', 'Farm house', 'Marquee', 'Banquet hall', 'Other'];

const EMPTY = {
  name: '', phone: '', email: '', eventType: '', eventOther: '', locationType: '', locationDetails: '',
  eventDate: '', guests: '', notes: '', website: '',
};

function Field({ id, label, required, error, hint, children }) {
  return (
    <div className="field">
      <label htmlFor={id}>
        {label} {required && <span className="req">*</span>}
      </label>
      {children}
      {hint && !error && <small className="cm-hint">{hint}</small>}
      {error && <p className="err" id={`${id}-err`}>{error}</p>}
    </div>
  );
}

export default function QuoteModal({ items, onClose, onDone }) {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState('');
  const [sent, setSent] = useState(null); // { ref, name }
  const dialogRef = useRef(null);
  const firstRef = useRef(null);
  const doneRef = useRef(null);
  const today = new Date().toISOString().split('T')[0];

  // Focus the first field and stop the page behind from scrolling
  useEffect(() => {
    firstRef.current?.focus();
    const old = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = old;
    };
  }, []);

  useEffect(() => {
    if (sent) doneRef.current?.focus();
  }, [sent]);

  // Esc closes, and Tab stays inside the pop-up
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && !busy) {
        if (sent) onDone();
        else onClose();
      } else if (e.key === 'Tab' && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll(
            'button:not([disabled]), input:not([disabled]):not([tabindex="-1"]), select:not([disabled]), textarea:not([disabled])'
          )
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  });

  const set = (name, value) => {
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((er) => ({ ...er, [name]: undefined }));
  };

  const validate = () => {
    const e = {};
    if (form.name.trim().length < 2) e.name = 'Please enter your full name.';
    if (form.phone.replace(/\D/g, '').length < 10) e.phone = 'Please enter a valid phone number.';
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) {
      e.email = 'Please enter a valid email address.';
    }
    if (!form.eventType) e.eventType = 'Please select the type of event.';
    else if (form.eventType === 'Other' && !form.eventOther.trim()) e.eventOther = 'Please type your event type.';
    if (!form.locationType) e.locationType = 'Please select where the event will be.';
    else if (form.locationType === 'Other' && !form.locationDetails.trim()) e.locationDetails = 'Please type the location.';
    return e;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setBusy(true);
    setServerError('');
    try {
      const data = await apiFetch('/api/quotes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name.trim(),
          phone: form.phone.trim(),
          email: form.email.trim(),
          eventType: form.eventType === 'Other' ? form.eventOther.trim() : form.eventType,
          locationType: form.locationType,
          locationDetails: form.locationDetails.trim(),
          eventDate: form.eventDate,
          guests: form.guests,
          notes: form.notes.trim(),
          website: form.website,
          items: items.map((i) => ({ section: i.section, name: i.name })),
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

  return (
    <div className="cm-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget && !busy && !sent) onClose(); }}>
      <div
        className="cm-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cm-modal-title"
        ref={dialogRef}
      >
        {sent ? (
          <div className="cm-success">
            <svg className="cm-tick" viewBox="0 0 52 52" aria-hidden="true">
              <circle cx="26" cy="26" r="24" />
              <path d="M15 27 l8 8 l14 -17" />
            </svg>
            <h2 id="cm-modal-title">Thank you, {sent.name}!</h2>
            <p>
              We have received your custom menu request. Our team will get in touch with you shortly.
              Please sit tight, we are already looking forward to cooking for you.
            </p>
            <p className="cm-ref">
              Your reference: <strong>{sent.ref}</strong>
            </p>
            <p className="cm-sent-count">{items.length} dishes in your request</p>
            <button type="button" className="btn btn-gold" onClick={onDone} ref={doneRef}>
              <Check size={18} aria-hidden="true" /> Done
            </button>
          </div>
        ) : (
          <>
            <header className="cm-modal-head">
              <div>
                <h2 id="cm-modal-title">Get your quote</h2>
                <p>
                  {items.length} dish{items.length === 1 ? '' : 'es'} selected. Tell us a little about your event.
                </p>
              </div>
              <button type="button" className="cm-modal-x" onClick={onClose} aria-label="Close" disabled={busy}>
                <X size={20} />
              </button>
            </header>

            <form onSubmit={submit} noValidate className="cm-form">
              <div className="form-row">
                <Field id="q-name" label="Full name" required error={errors.name}>
                  <input
                    id="q-name" ref={firstRef} type="text" autoComplete="name" maxLength={80} value={form.name}
                    onChange={(e) => set('name', e.target.value)}
                    aria-invalid={!!errors.name} aria-describedby={errors.name ? 'q-name-err' : undefined}
                  />
                </Field>
                <Field id="q-phone" label="Phone number" required error={errors.phone}>
                  <input
                    id="q-phone" type="tel" autoComplete="tel" inputMode="tel" maxLength={30} placeholder="03XX XXXXXXX"
                    value={form.phone} onChange={(e) => set('phone', e.target.value)}
                    aria-invalid={!!errors.phone} aria-describedby={errors.phone ? 'q-phone-err' : undefined}
                  />
                </Field>
              </div>

              <div className="form-row">
                <Field id="q-event" label="Type of event" required error={errors.eventType}>
                  <select
                    id="q-event" value={form.eventType} onChange={(e) => set('eventType', e.target.value)}
                    aria-invalid={!!errors.eventType} aria-describedby={errors.eventType ? 'q-event-err' : undefined}
                  >
                    <option value="">Select event type</option>
                    {EVENT_TYPES.map((t) => <option key={t} value={t}>{t === 'Other' ? 'Other (type your own)' : t}</option>)}
                  </select>
                </Field>
                {form.eventType === 'Other' ? (
                  <Field id="q-event-other" label="Your event type" required error={errors.eventOther}>
                    <input
                      id="q-event-other" type="text" maxLength={60} placeholder="For example: Anniversary"
                      value={form.eventOther} onChange={(e) => set('eventOther', e.target.value)}
                      aria-invalid={!!errors.eventOther} aria-describedby={errors.eventOther ? 'q-event-other-err' : undefined}
                    />
                  </Field>
                ) : (
                  <Field id="q-date" label="Event date" hint="Optional">
                    <input id="q-date" type="date" min={today} value={form.eventDate} onChange={(e) => set('eventDate', e.target.value)} />
                  </Field>
                )}
              </div>

              <div className="form-row">
                <Field id="q-loc" label="Where is the event?" required error={errors.locationType}>
                  <select
                    id="q-loc" value={form.locationType} onChange={(e) => set('locationType', e.target.value)}
                    aria-invalid={!!errors.locationType} aria-describedby={errors.locationType ? 'q-loc-err' : undefined}
                  >
                    <option value="">Select a location</option>
                    {LOCATIONS.map((l) => <option key={l} value={l}>{l === 'Other' ? 'Other (type below)' : l}</option>)}
                  </select>
                </Field>
                <Field
                  id="q-loc-details"
                  label={form.locationType === 'Other' ? 'Type the location' : 'Area, city or venue name'}
                  required={form.locationType === 'Other'}
                  error={errors.locationDetails}
                  hint={form.locationType === 'Other' ? undefined : 'Optional'}
                >
                  <input
                    id="q-loc-details" type="text" maxLength={200} value={form.locationDetails}
                    onChange={(e) => set('locationDetails', e.target.value)}
                    aria-invalid={!!errors.locationDetails} aria-describedby={errors.locationDetails ? 'q-loc-details-err' : undefined}
                  />
                </Field>
              </div>

              <div className="form-row">
                {form.eventType === 'Other' && (
                  <Field id="q-date2" label="Event date" hint="Optional">
                    <input id="q-date2" type="date" min={today} value={form.eventDate} onChange={(e) => set('eventDate', e.target.value)} />
                  </Field>
                )}
                <Field id="q-guests" label="Number of guests" hint="Optional">
                  <input
                    id="q-guests" type="number" min="1" max="100000" inputMode="numeric" placeholder="For example: 300"
                    value={form.guests} onChange={(e) => set('guests', e.target.value)}
                  />
                </Field>
                <Field id="q-email" label="Email" error={errors.email} hint="Optional">
                  <input
                    id="q-email" type="email" autoComplete="email" maxLength={120} value={form.email}
                    onChange={(e) => set('email', e.target.value)}
                    aria-invalid={!!errors.email} aria-describedby={errors.email ? 'q-email-err' : undefined}
                  />
                </Field>
              </div>

              <Field id="q-notes" label="Anything else we should know?" hint="Optional">
                <textarea
                  id="q-notes" rows="3" maxLength={500} value={form.notes}
                  placeholder="Special requests, dishes you want changed, timing..."
                  onChange={(e) => set('notes', e.target.value)}
                />
              </Field>

              {/* Hidden field: real visitors never see or fill it */}
              <div className="cm-hp" aria-hidden="true">
                <label htmlFor="q-website">Website</label>
                <input
                  id="q-website" type="text" name="website" tabIndex={-1} autoComplete="off"
                  value={form.website} onChange={(e) => set('website', e.target.value)}
                />
              </div>

              {serverError && <p className="cm-server-error" role="alert">{serverError}</p>}

              <button type="submit" className="btn btn-gold cm-submit" disabled={busy}>
                <Send size={18} aria-hidden="true" /> {busy ? 'Sending...' : 'Send my request'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}