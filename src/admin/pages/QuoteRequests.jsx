import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { SITE } from '../../data/siteData.js';
import {
  ChevronDown, Printer, Check, RotateCcw, Trash2, Phone, MessageCircle, Mail, MapPin, CalendarDays, Users,
} from 'lucide-react';
import { apiFetch } from '../../api.js';
import { useAdminAuth } from '../AdminAuth.jsx';

const STATUS_FILTERS = [
  { id: 'new', label: 'New' },
  { id: 'done', label: 'Done' },
  { id: 'all', label: 'All' },
];
const KIND_FILTERS = [
  { id: 'all', label: 'All types' },
  { id: 'menu', label: 'Custom menu' },
  { id: 'contact', label: 'Contact form' },
];

// Older requests have no "source", they all came from the custom menu
const kindOf = (r) => (r.source === 'contact' ? 'contact' : 'menu');

const when = (iso) =>
  new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

const dayOnly = (iso) => {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
};

// Pakistani numbers: 0300 1234567 becomes 923001234567 for WhatsApp
const whatsappNumber = (phone) => {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('92')) return digits;
  if (digits.startsWith('0')) return `92${digits.slice(1)}`;
  return digits;
};

const groupItems = (items) => {
  const groups = [];
  items.forEach((item) => {
    let g = groups.find((x) => x.section === item.section);
    if (!g) {
      g = { section: item.section, items: [] };
      groups.push(g);
    }
    g.items.push(item.name);
  });
  return groups;
};

const locationText = (r) => [r.locationType, r.locationDetails].filter(Boolean).join(', ') || 'Not given';

const subtitle = (r) =>
  kindOf(r) === 'contact'
    ? [r.eventType, (r.services || []).join(', ')].filter(Boolean).join(' · ') || 'Contact form request'
    : `${r.eventType} · ${r.locationType} · ${r.items.length} dishes`;

/* What comes out of the printer. It is rendered outside the admin layout. */
/* What comes out of the printer. It is rendered outside the admin layout. */
const Box = () => <span className="ps-box" aria-hidden="true" />;

const FOLLOW_UP = ['Customer contacted', 'Menu confirmed', 'Quote sent', 'Advance received', 'Deal confirmed', 'Event completed'];

function PrintSheet({ r }) {
  const contact = kindOf(r) === 'contact';
  const dishGroups = groupItems(r.items);
  const rows = (pairs) =>
    pairs
      .filter(([, value]) => value)
      .map(([label, value]) => (
        <div className="ps-row" key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ));

  return createPortal(
    <div className="ps-sheet">
      <header className="ps-head">
        <div className="ps-brand">
          <strong>{SITE.name}</strong>
          <span>Catering Services</span>
        </div>
        <div className="ps-doc">
          <span className="ps-doc-title">{contact ? 'Contact form request' : 'Custom menu request'}</span>
          <span className="ps-ref">{r.ref}</span>
        </div>
      </header>

      <div className="ps-meta">
        <div><span>Received</span><strong>{when(r.createdAt)}</strong></div>
        <div><span>Status</span><strong>{r.status === 'done' ? 'Done' : 'New'}</strong></div>
        <div>
          <span>{contact ? 'Services wanted' : 'Dishes selected'}</span>
          <strong>{contact ? r.services?.length || 0 : r.items.length}</strong>
        </div>
      </div>

      <div className="ps-two">
        <section className="ps-card">
          <h2>Customer</h2>
          <dl>{rows([['Name', r.name], ['Phone', r.phone], ['Email', r.email]])}</dl>
        </section>
        <section className="ps-card">
          <h2>Event</h2>
          <dl>
            {rows([
              ['Type', r.eventType],
              ['Date', dayOnly(r.eventDate)],
              ['Guests', r.guests ? String(r.guests) : ''],
              ['Location', locationText(r)],
            ])}
          </dl>
        </section>
      </div>

      {r.notes && (
        <section className="ps-card">
          <h2>Customer notes</h2>
          <p>{r.notes}</p>
        </section>
      )}

      {contact && r.services?.length > 0 && (
        <section className="ps-card">
          <h2>Services wanted</h2>
          <ul className="ps-tags">
            {r.services.map((s, i) => <li key={i}>{s}</li>)}
          </ul>
        </section>
      )}

      {dishGroups.length > 0 && (
        <section className="ps-card">
          <h2>Selected dishes ({r.items.length})</h2>
          <div className="ps-menu">
            {dishGroups.map((g) => (
              <div className="ps-sec" key={g.section}>
                <h3>{g.section} <small>({g.items.length})</small></h3>
                <ul>{g.items.map((n, i) => <li key={i}>{n}</li>)}</ul>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="ps-card ps-follow">
        <h2>Team follow-up</h2>
        <ul className="ps-checks">
          {FOLLOW_UP.map((t) => <li key={t}><Box /> {t}</li>)}
        </ul>
        <div className="ps-lines">
          <div><span>Quote amount</span><i /></div>
          <div><span>Handled by</span><i /></div>
          <div><span>Date</span><i /></div>
        </div>
        <div className="ps-remarks">
          <span>Remarks</span>
          <i /><i />
        </div>
      </section>

      <footer className="ps-foot">
        <span>{SITE.name} · {SITE.phone} · {SITE.email}</span>
        <span>Printed on {when(new Date().toISOString())}</span>
      </footer>
    </div>,
    document.body
  );
}

export default function QuoteRequests() {
  const { logout } = useAdminAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('new');
  const [kind, setKind] = useState('all');
  const [openId, setOpenId] = useState(null);
  const [printReq, setPrintReq] = useState(null);
  const [error, setError] = useState('');

  const handleError = useCallback((err) => {
    if (err.status === 401) logout();
    else setError(err.message);
  }, [logout]);

  const load = useCallback(async () => {
    try {
      setRequests(await apiFetch('/api/admin/quotes'));
      setError('');
    } catch (err) {
      handleError(err);
    } finally {
      setLoading(false);
    }
  }, [handleError]);

  useEffect(() => { load(); }, [load]);

  // Open the print window once the sheet is on the page, and clean up afterwards
  useEffect(() => {
    if (!printReq) return undefined;
    const t = setTimeout(() => window.print(), 80);
    const done = () => setPrintReq(null);
    window.addEventListener('afterprint', done);
    return () => {
      clearTimeout(t);
      window.removeEventListener('afterprint', done);
    };
  }, [printReq]);

  const setStatus = async (r, status) => {
    setError('');
    try {
      const updated = await apiFetch(`/api/admin/quotes/${r._id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      setRequests((list) => list.map((x) => (x._id === r._id ? updated : x)));
    } catch (err) {
      handleError(err);
    }
  };

  const remove = async (r) => {
    if (!window.confirm(`Delete request ${r.ref} from ${r.name}? This cannot be undone.`)) return;
    try {
      await apiFetch(`/api/admin/quotes/${r._id}`, { method: 'DELETE' });
      setRequests((list) => list.filter((x) => x._id !== r._id));
    } catch (err) {
      handleError(err);
    }
  };

  const ofKind = requests.filter((r) => kind === 'all' || kindOf(r) === kind);
  const statusCount = (id) => (id === 'all' ? ofKind.length : ofKind.filter((r) => r.status === id).length);
  const kindCount = (id) => (id === 'all' ? requests.length : requests.filter((r) => kindOf(r) === id).length);
  const shown = filter === 'all' ? ofKind : ofKind.filter((r) => r.status === filter);

  return (
    <>
      <div className="adm-page-head">
        <div>
          <h1>Quote requests</h1>
          <p>Requests from the contact form and from customers who built their own menu.</p>
        </div>
      </div>

      {error && <p className="adm-alert error" role="alert">{error}</p>}

      <div className="chips adm-chips" role="group" aria-label="Filter by status">
        {STATUS_FILTERS.map((f) => (
          <button
            key={f.id} type="button" className={`chip ${filter === f.id ? 'is-active' : ''}`}
            aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}
          >
            {f.label} <span className="chip-count">{statusCount(f.id)}</span>
          </button>
        ))}
      </div>
      <div className="chips adm-chips" role="group" aria-label="Filter by type">
        {KIND_FILTERS.map((f) => (
          <button
            key={f.id} type="button" className={`chip ${kind === f.id ? 'is-active' : ''}`}
            aria-pressed={kind === f.id} onClick={() => setKind(f.id)}
          >
            {f.label} <span className="chip-count">{kindCount(f.id)}</span>
          </button>
        ))}
      </div>

      {loading && <p className="adm-hint">Loading...</p>}
      {!loading && shown.length === 0 && (
        <p className="adm-card adm-hint">
          {filter === 'new' ? 'No new requests right now.' : 'Nothing to show here yet.'}
        </p>
      )}

      <ul className="adm-qlist">
        {shown.map((r) => {
          const open = openId === r._id;
          const contact = kindOf(r) === 'contact';
          return (
            <li key={r._id} className={`adm-q ${r.status}`}>
              <button
                type="button" className="adm-q-head" aria-expanded={open} aria-controls={`q-${r._id}`}
                onClick={() => setOpenId(open ? null : r._id)}
              >
                <span className="adm-q-ref">{r.ref}</span>
                <span className="adm-q-main">
                  <strong>{r.name} <span className={`adm-q-kind ${contact ? 'contact' : 'menu'}`}>{contact ? 'Contact form' : 'Custom menu'}</span></strong>
                  <small>{subtitle(r)}</small>
                </span>
                <span className={`adm-status ${r.status === 'new' ? 'draft' : 'live'}`}>{r.status === 'new' ? 'New' : 'Done'}</span>
                <span className="adm-q-date">{when(r.createdAt)}</span>
                <ChevronDown size={18} className="adm-q-chev" aria-hidden="true" />
              </button>

              {open && (
                <div className="adm-q-body" id={`q-${r._id}`}>
                  <div className="adm-q-info">
                    <div>
                      <h3>Contact</h3>
                      <p><Phone size={15} aria-hidden="true" /> <a href={`tel:${r.phone}`}>{r.phone}</a></p>
                      {r.email && <p><Mail size={15} aria-hidden="true" /> <a href={`mailto:${r.email}`}>{r.email}</a></p>}
                    </div>
                    <div>
                      <h3>Event</h3>
                      <p>{r.eventType || 'Type not given'}</p>
                      {r.eventDate && <p><CalendarDays size={15} aria-hidden="true" /> {dayOnly(r.eventDate)}</p>}
                      {r.guests && <p><Users size={15} aria-hidden="true" /> {r.guests} guests</p>}
                    </div>
                    <div>
                      <h3>Location</h3>
                      <p><MapPin size={15} aria-hidden="true" /> {locationText(r)}</p>
                    </div>
                  </div>

                  {r.notes && (
                    <div className="adm-q-notes">
                      <h3>Notes from the customer</h3>
                      <p>{r.notes}</p>
                    </div>
                  )}

                  {contact && r.services?.length > 0 && (
                    <>
                      <h3 className="adm-q-dishes-title">Services wanted</h3>
                      <ul className="adm-q-services">
                        {r.services.map((s, i) => <li key={i}>{s}</li>)}
                      </ul>
                    </>
                  )}

                  {r.items.length > 0 && (
                    <>
                      <h3 className="adm-q-dishes-title">Selected dishes ({r.items.length})</h3>
                      <div className="adm-q-dishes">
                        {groupItems(r.items).map((g) => (
                          <section key={g.section}>
                            <h4>{g.section}</h4>
                            <ul>{g.items.map((n, i) => <li key={i}>{n}</li>)}</ul>
                          </section>
                        ))}
                      </div>
                    </>
                  )}

                  <div className="adm-q-actions">
                    <button type="button" className="btn btn-outline" onClick={() => setPrintReq(r)}>
                      <Printer size={16} aria-hidden="true" /> Print
                    </button>
                    <a
                      className="btn btn-outline" target="_blank" rel="noreferrer"
                      href={`https://wa.me/${whatsappNumber(r.phone)}?text=${encodeURIComponent(`Hello ${r.name}, this is MK Event Planners about your quote request ${r.ref}.`)}`}
                    >
                      <MessageCircle size={16} aria-hidden="true" /> WhatsApp
                    </a>
                    {r.status === 'new' ? (
                      <button type="button" className="btn btn-gold" onClick={() => setStatus(r, 'done')}>
                        <Check size={16} aria-hidden="true" /> Mark as done
                      </button>
                    ) : (
                      <button type="button" className="btn btn-outline" onClick={() => setStatus(r, 'new')}>
                        <RotateCcw size={16} aria-hidden="true" /> Reopen
                      </button>
                    )}
                    <button type="button" className="adm-q-delete" onClick={() => remove(r)}>
                      <Trash2 size={16} aria-hidden="true" /> Delete
                    </button>
                  </div>
                  {r.status === 'done' && r.doneAt && <p className="adm-hint">Marked done on {when(r.doneAt)}</p>}
                </div>
              )}
            </li>
          );
        })}
      </ul>

      {printReq && <PrintSheet r={printReq} />}
    </>
  );
}