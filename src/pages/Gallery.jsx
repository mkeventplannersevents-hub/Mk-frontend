import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import PageHero from '../components/PageHero.jsx';
import SmartImage from '../components/SmartImage.jsx';
import Lightbox from '../components/Lightbox.jsx';
import CtaBanner from '../components/CtaBanner.jsx';
import usePageMeta from '../usePageMeta.js';
import { API, optimizeImage } from '../api.js';

export default function Gallery() {
  usePageMeta(
    'Gallery | Wedding, Catering and Decoration Photos | MK Event Planners',
    'See photos of weddings, catering, decoration, washroom rentals and corporate events completed by MK Event Planners.'
  );

  const [all, setAll] = useState([]);
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [active, setActive] = useState('All');
  const [openIndex, setOpenIndex] = useState(null);
  const lastFocus = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${API}/api/gallery`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error('Request failed');
        return res.json();
      })
      .then((data) => {
        setAll(
          data.map((g) => ({
            id: g._id,
            src: optimizeImage(g.imageUrl, 1600),
            thumb: optimizeImage(g.imageUrl, 700),
            alt: g.alt || g.caption,
            caption: g.caption,
            category: g.category,
          }))
        );
        setStatus('ready');
      })
      .catch((err) => {
        if (err.name !== 'AbortError') setStatus('error');
      });
    return () => controller.abort();
  }, []);

  const categories = ['All', ...new Set(all.map((g) => g.category))];
  const items = active === 'All' ? all : all.filter((g) => g.category === active);
  const count = (c) => (c === 'All' ? all.length : all.filter((g) => g.category === c).length);

  const openPhoto = (i, e) => {
    lastFocus.current = e.currentTarget;
    setOpenIndex(i);
  };
  const closePhoto = () => {
    setOpenIndex(null);
    lastFocus.current?.focus(); // give focus back to the photo that was opened
  };

  return (
    <div className="gallery-page">
      <PageHero
        crumb="Gallery"
        title="Our Gallery"
        intro="A look at the weddings, food, decoration and events we have been part of."
      />

      <section className="section" aria-label="Photo gallery">
        <div className="container">
          {status === 'loading' && <p className="menu-state" role="status">Loading photos...</p>}
          {status === 'error' && (
            <p className="menu-state" role="alert">We could not load the photos right now. Please refresh the page.</p>
          )}
          {status === 'ready' && all.length === 0 && (
            <p className="menu-state">New photos are coming soon. Please check back later.</p>
          )}

          {status === 'ready' && all.length > 0 && (
            <>
              <div className="chips" role="group" aria-label="Filter photos by category">
                {categories.map((c) => (
                  <button
                    key={c}
                    type="button"
                    className={`chip ${active === c ? 'is-active' : ''}`}
                    aria-pressed={active === c}
                    onClick={() => setActive(c)}
                  >
                    {c} <span className="chip-count">{count(c)}</span>
                  </button>
                ))}
              </div>

              <ul className="g-grid">
                {items.map((item, i) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      className="g-tile"
                      onClick={(e) => openPhoto(i, e)}
                      aria-label={`View larger: ${item.caption}`}
                    >
                      <SmartImage src={item.thumb} alt={item.alt} className="g-img" />
                      <span className="g-cap">{item.caption}</span>
                    </button>
                  </li>
                ))}
              </ul>

              <div className="center">
                <p className="g-note">Want something like this for your event?</p>
                <Link to="/contact" className="btn btn-dark">
                  Get a free quote <ArrowRight size={18} aria-hidden="true" />
                </Link>
              </div>
            </>
          )}
        </div>
      </section>

      <CtaBanner />

      {openIndex !== null && (
        <Lightbox items={items} index={openIndex} onClose={closePhoto} onChange={setOpenIndex} />
      )}
    </div>
  );
}