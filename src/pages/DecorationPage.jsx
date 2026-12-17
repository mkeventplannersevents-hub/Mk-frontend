import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MessageCircle, Phone } from 'lucide-react';
import PostBody from '../components/PostBody.jsx';
import SmartImage from '../components/SmartImage.jsx';
import Lightbox from '../components/Lightbox.jsx';
import ComingSoon from './ComingSoon.jsx';
import usePageMeta from '../usePageMeta.js';
import { API, optimizeImage } from '../api.js';
import { SITE } from '../data/siteData.js';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Fades and slides content in as you scroll ---------- */
function Reveal({ as: Tag = 'div', direction = 'up', delay = 0, className = '', children }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (typeof IntersectionObserver === 'undefined' || prefersReducedMotion()) {
      setShown(true);
      return undefined;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Tag
      ref={ref}
      className={`reveal reveal-${direction} ${shown ? 'is-in' : ''} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </Tag>
  );
}

/* ---------- Floating gold sparkles ---------- */
const SPARKS = Array.from({ length: 18 }, (_, i) => ({
  left: (i * 53 + 7) % 100,
  size: 4 + ((i * 7) % 9),
  delay: (i * 0.9) % 9,
  duration: 8 + ((i * 3) % 8),
}));

function Sparkles() {
  return (
    <div className="deco-sparks" aria-hidden="true">
      {SPARKS.map((s, i) => (
        <span
          key={i}
          style={{
            left: `${s.left}%`,
            width: s.size,
            height: s.size,
            animationDelay: `-${s.delay}s`,
            animationDuration: `${s.duration}s`,
          }}
        />
      ))}
    </div>
  );
}

/* ---------- Scrolling ticker of keywords ---------- */
function Marquee({ words }) {
  if (!words || words.length === 0) return null;
  const base = words.length >= 8 ? words : Array.from({ length: Math.ceil(8 / words.length) }, () => words).flat();
  const group = (id) => (
    <div className="deco-marquee-group" key={id}>
      {base.map((w, i) => (
        <span className="deco-marquee-item" key={`${id}-${i}`}>{w}</span>
      ))}
    </div>
  );
  return (
    <div className="deco-marquee" aria-hidden="true">
      <div className="deco-marquee-track">{group('a')}{group('b')}</div>
    </div>
  );
}

/* ---------- Theme card with a 3D tilt ---------- */
function ThemeCard({ theme, index }) {
  const ref = useRef(null);
  const colors = theme.colors || [];
  const stops = colors.length > 1 ? colors : colors.length === 1 ? [colors[0], colors[0]] : null;

  const onMove = (e) => {
    const el = ref.current;
    if (!el || e.pointerType === 'touch' || prefersReducedMotion()) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty('--rx', `${(-y * 10).toFixed(2)}deg`);
    el.style.setProperty('--ry', `${(x * 12).toFixed(2)}deg`);
    el.style.setProperty('--gx', `${((x + 0.5) * 100).toFixed(1)}%`);
    el.style.setProperty('--gy', `${((y + 0.5) * 100).toFixed(1)}%`);
  };
  const reset = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
  };

  return (
    <Reveal as="li" delay={index * 110} direction="zoom" className="deco-theme-wrap">
      <article ref={ref} className="deco-theme" onPointerMove={onMove} onPointerLeave={reset}>
        <div
          className="deco-theme-media"
          style={stops ? { background: `linear-gradient(135deg, ${stops.join(', ')})` } : undefined}
        >
          {theme.imageUrl && (
            <SmartImage
              src={optimizeImage(theme.imageUrl, 900)}
              alt={`${theme.name} decoration theme`}
              className="deco-theme-img"
            />
          )}
        </div>
        <div className="deco-theme-shine" aria-hidden="true" />
        <div className="deco-theme-body">
          <h3>{theme.name}</h3>
          {theme.description && <p>{theme.description}</p>}
          {colors.length > 0 && (
            <ul className="deco-swatches" aria-label="Theme colors">
              {colors.map((c) => (
                <li key={c} style={{ background: c }} title={c} />
              ))}
            </ul>
          )}
        </div>
      </article>
    </Reveal>
  );
}

/* ---------- Before and after slider ---------- */
function BeforeAfter({ before, after, caption }) {
  const [pos, setPos] = useState(50);
  return (
    <div className="deco-ba">
      <div className="deco-ba-frame" style={{ '--pos': `${pos}%` }}>
        <img className="deco-ba-img" src={after} alt="The venue after decoration" loading="lazy" />
        <img className="deco-ba-img deco-ba-before" src={before} alt="The venue before decoration" loading="lazy" />
        <span className="deco-ba-tag before">Before</span>
        <span className="deco-ba-tag after">After</span>
        <span className="deco-ba-line" aria-hidden="true">
          <span className="deco-ba-knob">&#8596;</span>
        </span>
        <input
          className="deco-ba-range"
          type="range"
          min="0"
          max="100"
          value={pos}
          onChange={(e) => setPos(Number(e.target.value))}
          aria-label="Slide to compare the venue before and after decoration"
        />
      </div>
      {caption && <p className="deco-ba-cap">{caption}</p>}
    </div>
  );
}

/* ---------- Photo wall with filters and a large viewer ---------- */
function PhotoWall({ photos }) {
  const [active, setActive] = useState('All');
  const [openIndex, setOpenIndex] = useState(null);
  const lastFocus = useRef(null);

  const categories = ['All', ...new Set(photos.map((p) => p.category))];
  const shown = (active === 'All' ? photos : photos.filter((p) => p.category === active)).map((p) => ({
    id: p._id,
    src: optimizeImage(p.imageUrl, 1600),
    thumb: optimizeImage(p.imageUrl, 800),
    alt: p.alt || p.caption,
    caption: p.caption,
  }));

  const openPhoto = (i, e) => {
    lastFocus.current = e.currentTarget;
    setOpenIndex(i);
  };
  const closePhoto = () => {
    setOpenIndex(null);
    lastFocus.current?.focus();
  };

  return (
    <>
      {categories.length > 2 && (
        <div className="chips" role="group" aria-label="Filter photos by category">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              className={`chip ${active === c ? 'is-active' : ''}`}
              aria-pressed={active === c}
              onClick={() => setActive(c)}
            >
              {c}
            </button>
          ))}
        </div>
      )}

      <ul className="deco-wall" key={active}>
        {shown.map((p, i) => (
          <li key={p.id}>
            <button
              type="button"
              className="deco-tile"
              onClick={(e) => openPhoto(i, e)}
              aria-label={`View larger: ${p.caption}`}
            >
              <SmartImage src={p.thumb} alt={p.alt} />
              <span className="deco-tile-cap">{p.caption}</span>
            </button>
          </li>
        ))}
      </ul>

      {openIndex !== null && (
        <Lightbox items={shown} index={openIndex} onClose={closePhoto} onChange={setOpenIndex} />
      )}
    </>
  );
}

/* ---------- The page ---------- */
export default function DecorationPage() {
  const [data, setData] = useState(null);
  const [status, setStatus] = useState('loading'); // loading | ready | missing | error
  const rootRef = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${API}/api/decoration`, { signal: controller.signal })
      .then(async (res) => {
        if (res.status === 404) return setStatus('missing');
        if (!res.ok) throw new Error('Request failed');
        setData(await res.json());
        setStatus('ready');
        return undefined;
      })
      .catch((err) => {
        if (err.name !== 'AbortError') setStatus('error');
      });
    return () => controller.abort();
  }, []);

  usePageMeta(
    data ? `${data.page.title} | MK Event Planners` : 'Decoration | MK Event Planners',
    data?.page.intro || 'Stage, floral, lighting and table decoration from MK Event Planners.'
  );

  // Scroll progress bar and hero parallax
  useEffect(() => {
    if (status !== 'ready' || prefersReducedMotion()) return undefined;
    const root = rootRef.current;
    if (!root) return undefined;

    let waiting = false;
    const update = () => {
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      root.style.setProperty('--scroll', String(Math.round(y)));
      root.style.setProperty('--progress', max > 0 ? (y / max).toFixed(4) : '0');
      waiting = false;
    };
    const onScroll = () => {
      if (!waiting) {
        waiting = true;
        requestAnimationFrame(update);
      }
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [status]);

  if (status === 'loading') {
    return <p className="menu-state" role="status" style={{ padding: '120px 0' }}>Loading...</p>;
  }
  if (status === 'missing') return <ComingSoon />;
  if (status === 'error') {
    return (
      <p className="menu-state" role="alert" style={{ padding: '120px 0' }}>
        We could not load this page right now. Please refresh.
      </p>
    );
  }

  const { page, themes, photos } = data;
  const hasOverview = (page.overview || '').trim().length > 0 || page.highlights?.length > 0;
  const hasBeforeAfter = Boolean(page.beforeUrl && page.afterUrl);
  const whatsappLink = `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(
    `Hello ${SITE.name}, I would like to know more about your decoration services.`
  )}`;

  const onHeroMove = (e) => {
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
    el.style.setProperty('--my', `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
  };
  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <div className="deco-page" ref={rootRef}>
      <div className="deco-progress" aria-hidden="true" />

      {/* HERO */}
      <section
        className="deco-hero"
        style={{ '--hero-img': page.heroUrl ? `url('${optimizeImage(page.heroUrl, 2000)}')` : 'none' }}
        onPointerMove={onHeroMove}
      >
        <div className="deco-hero-bg" aria-hidden="true" />
        <div className="deco-hero-glow" aria-hidden="true" />
        <Sparkles />

        <div className="container deco-hero-copy">
          <p className="deco-eyebrow">Decoration</p>
          <h1>{page.title}</h1>
          {page.tagline && <p className="deco-shimmer">{page.tagline}</p>}
          {page.intro && <p className="deco-intro">{page.intro}</p>}
          <div className="deco-actions">
            <Link to="/contact" className="btn btn-gold">
              Get a free quote <ArrowRight size={18} aria-hidden="true" />
            </Link>
            {themes.length > 0 && (
              <button type="button" className="btn btn-ghost" onClick={() => scrollTo('deco-themes')}>
                Explore themes
              </button>
            )}
          </div>
        </div>

        <button type="button" className="deco-scroll" aria-label="Scroll down" onClick={() => scrollTo('deco-start')} />

        <svg className="hero-curve" viewBox="0 0 1440 140" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="decoLine" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor="#a87f2f" />
              <stop offset="0.5" stopColor="#f3dca0" />
              <stop offset="1" stopColor="#b8893a" />
            </linearGradient>
          </defs>
          <path d="M0,95 C320,30 760,150 1440,22 L1440,140 L0,140 Z" fill="#0b2417" />
          <path d="M0,95 C320,30 760,150 1440,22" fill="none" stroke="url(#decoLine)" strokeWidth="4" />
        </svg>
      </section>

      <Marquee words={page.marquee} />

      {/* OVERVIEW + WHAT WE DESIGN */}
      {hasOverview && (
        <section className="deco-section deco-cream" id="deco-start" aria-labelledby="deco-over-title">
          <div className="container">
            {(page.overview || '').trim() && (
              <div className="deco-overview-grid">
                <Reveal direction="left" className="deco-overview-head">
                  <p className="deco-kicker">Our approach</p>
                  <h2 className="deco-title" id="deco-over-title">
                    {page.overviewHeading || 'Designed around your story'}
                  </h2>
                </Reveal>
                <Reveal direction="right" delay={120}>
                  <div className="post-body"><PostBody text={page.overview} /></div>
                </Reveal>
              </div>
            )}

            {page.highlights?.length > 0 && (
              <ul className="deco-features">
                {page.highlights.map((h, i) => (
                  <Reveal as="li" key={i} delay={i * 90} className="deco-feature">
                    <span className="deco-feature-num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                    <h3>{h.title}</h3>
                    {h.text && <p>{h.text}</p>}
                  </Reveal>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}

      {/* THEMES */}
      {themes.length > 0 && (
        <section className="deco-section deco-dark" id="deco-themes" aria-labelledby="deco-themes-title">
          <Sparkles />
          <div className="container">
            <Reveal className="deco-head">
              <p className="deco-kicker">Signature looks</p>
              <h2 className="deco-title" id="deco-themes-title">Choose a theme, or create your own</h2>
            </Reveal>
            <ul className="deco-themes">
              {themes.map((t, i) => (
                <ThemeCard key={t._id} theme={t} index={i} />
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* BEFORE AND AFTER */}
      {hasBeforeAfter && (
        <section className="deco-section deco-cream" aria-labelledby="deco-ba-title">
          <div className="container">
            <Reveal className="deco-head">
              <p className="deco-kicker">The transformation</p>
              <h2 className="deco-title" id="deco-ba-title">See the difference decoration makes</h2>
            </Reveal>
            <Reveal direction="zoom" delay={100}>
              <BeforeAfter
                before={optimizeImage(page.beforeUrl, 1400)}
                after={optimizeImage(page.afterUrl, 1400)}
                caption={page.beforeAfterCaption}
              />
            </Reveal>
          </div>
        </section>
      )}

      {/* PHOTO WALL */}
      {photos.length > 0 && (
        <section className="deco-section" aria-labelledby="deco-wall-title">
          <div className="container">
            <Reveal className="deco-head">
              <p className="deco-kicker">Our work</p>
              <h2 className="deco-title" id="deco-wall-title">A look at our decoration</h2>
            </Reveal>
            <PhotoWall photos={photos} />
          </div>
        </section>
      )}

      {/* PROCESS */}
      {page.steps?.length > 0 && (
        <section className="deco-section deco-cream" aria-labelledby="deco-steps-title">
          <div className="container">
            <Reveal className="deco-head">
              <p className="deco-kicker">How it works</p>
              <h2 className="deco-title" id="deco-steps-title">From first idea to the final detail</h2>
            </Reveal>
            <ol className="deco-timeline">
              {page.steps.map((s, i) => (
                <Reveal as="li" key={i} direction={i % 2 === 0 ? 'left' : 'right'} className="deco-step">
                  <span className="deco-step-num" aria-hidden="true">{i + 1}</span>
                  <h3>{s.title}</h3>
                  {s.text && <p>{s.text}</p>}
                </Reveal>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* FAQ */}
      {page.faqs?.length > 0 && (
        <section className="deco-section" aria-labelledby="deco-faq-title">
          <div className="container">
            <Reveal className="deco-head">
              <p className="deco-kicker">Questions</p>
              <h2 className="deco-title" id="deco-faq-title">Frequently asked questions</h2>
            </Reveal>
            <div className="deco-faq">
              {page.faqs.map((f, i) => (
                <Reveal as="div" key={i} delay={i * 70}>
                  <details>
                    <summary>
                      {f.question}
                      <span className="deco-faq-plus" aria-hidden="true" />
                    </summary>
                    <p>{f.answer}</p>
                  </details>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CALL TO ACTION */}
      <section className="deco-cta" aria-labelledby="deco-cta-title">
        <Sparkles />
        <span className="deco-ring" aria-hidden="true" />
        <span className="deco-ring two" aria-hidden="true" />
        <Reveal className="container">
          <h2 id="deco-cta-title">Let’s design a setup your guests will never forget</h2>
          <p>Tell us your date, venue and the look you love. We will reply with a clear quote.</p>
          <div className="deco-actions">
            <Link to="/contact" className="btn btn-gold">
              Get a free quote <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <a className="btn btn-ghost" href={whatsappLink} target="_blank" rel="noreferrer">
              <MessageCircle size={18} aria-hidden="true" /> WhatsApp
            </a>
            <a className="btn btn-ghost" href={`tel:${SITE.phoneLink}`}>
              <Phone size={18} aria-hidden="true" /> Call us
            </a>
          </div>
        </Reveal>
      </section>
    </div>
  );
}