import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import SmartImage from './SmartImage.jsx';
import Lightbox from './Lightbox.jsx';
import { API, optimizeImage } from '../api.js';
import { GALLERY } from '../data/siteData.js';

const MAX_PHOTOS = 6;

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Fades the section in once it scrolls into view
function useInView() {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (typeof IntersectionObserver === 'undefined' || prefersReducedMotion()) {
      setSeen(true);
      return undefined;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, seen];
}

// The old built-in photos, used only until you add photos in the admin panel
const FALLBACK = GALLERY.map((g) => ({ src: g.src, thumb: g.src, alt: g.alt, caption: g.alt, category: '' }));

export default function HomeGallery() {
  const [photos, setPhotos] = useState(FALLBACK);
  const [openIndex, setOpenIndex] = useState(null);
  const lastFocus = useRef(null);
  const [headRef, headSeen] = useInView();
  const [gridRef, gridSeen] = useInView();

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${API}/api/gallery`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error('Request failed');
        return res.json();
      })
      .then((data) => {
        if (!Array.isArray(data) || data.length === 0) return;
        // Photos starred in the admin panel, or the newest ones if none are starred
        const starred = data.filter((g) => g.featured);
        const chosen = (starred.length > 0 ? starred : data).slice(0, MAX_PHOTOS);
        setPhotos(
          chosen.map((g) => ({
            src: optimizeImage(g.imageUrl, 1600),
            thumb: optimizeImage(g.imageUrl, 900),
            alt: g.alt || g.caption,
            caption: g.caption,
            category: g.category,
          }))
        );
      })
      .catch(() => { /* keep the built-in photos */ });
    return () => controller.abort();
  }, []);

  const open = (i, e) => {
    lastFocus.current = e.currentTarget;
    setOpenIndex(i);
  };
  const close = () => {
    setOpenIndex(null);
    lastFocus.current?.focus();
  };

  return (
    <section className="section hg" aria-labelledby="hg-title">
      <span className="hg-blob a" aria-hidden="true" />
      <span className="hg-blob b" aria-hidden="true" />
      <div className="container">
        <div ref={headRef} className={`section-head hg-head ${headSeen ? 'is-in' : ''}`}>
          <p className="section-kicker">Our work</p>
          <h2 id="hg-title">Moments we have helped create</h2>
        </div>

        <ul ref={gridRef} className={`hg-grid ${gridSeen ? 'is-in' : ''}`}>
          {photos.map((p, i) => (
            <li key={`${p.src}-${i}`} className={`hg-item hg${i + 1}`} style={{ '--i': i }}>
              <button
                type="button"
                className="hg-tile"
                onClick={(e) => open(i, e)}
                aria-label={`View larger: ${p.caption}`}
              >
                <SmartImage src={p.thumb} alt={p.alt} className="hg-img" />
                {p.category && <span className="hg-tag">{p.category}</span>}
                <span className="hg-cap">{p.caption}</span>
              </button>
            </li>
          ))}
        </ul>

        <div className="center hg-more">
          <Link to="/gallery" className="btn btn-outline">
            See full gallery <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </div>

      {openIndex !== null && <Lightbox items={photos} index={openIndex} onClose={close} onChange={setOpenIndex} />}
    </section>
  );
}