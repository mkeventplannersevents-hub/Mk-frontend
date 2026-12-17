// import { Link } from 'react-router-dom';
// import { ArrowRight, Check, Target, Eye } from 'lucide-react';
// import PageHero from '../components/PageHero.jsx';
// import Stats from '../components/Stats.jsx';
// import Icon from '../components/Icon.jsx';
// import SmartImage from '../components/SmartImage.jsx';
// import CtaBanner from '../components/CtaBanner.jsx';
// import usePageMeta from '../usePageMeta.js';
// import { ABOUT, VALUES, TEAM, MILESTONES } from '../data/siteData.js';

// export default function About() {
//   usePageMeta(
//     'About Us | MK Event Planners',
//     'Learn about MK Event Planners: our story, mission, team and the catering, decoration and washroom rental services we provide.'
//   );

//   return (
//     <>
//       <PageHero
//         crumb="About"
//         title="About MK Event Planners"
//         intro="Good food, great people and memorable moments, since day one."
//       />
//       <Stats />

//       {/* STORY */}
//       <section className="section about" aria-labelledby="story-title">
//         <div className="container about-grid">
//           <div className="about-media about-collage">
//             <SmartImage src="/images/about-1.jpg" alt="Catering table set up by MK Event Planners" className="about-img" />
//             <SmartImage src="/images/about-2.jpg" alt="Our chefs preparing food for an event" className="about-img-small" />
//           </div>
//           <div className="about-copy">
//             <p className="section-kicker">Our story</p>
//             <h2 id="story-title">{ABOUT.heading}</h2>
//             {ABOUT.story.map((p) => (
//               <p key={p} className="story-p">{p}</p>
//             ))}
//             <ul className="check-list">
//               {ABOUT.points.map((pt) => (
//                 <li key={pt}><Check size={18} aria-hidden="true" /> {pt}</li>
//               ))}
//             </ul>
//             <Link to="/#contact" className="btn btn-dark">
//               Talk to our team <ArrowRight size={18} aria-hidden="true" />
//             </Link>
//           </div>
//         </div>
//       </section>

//       {/* MISSION / VISION */}
//       <section className="section mv" aria-label="Mission and vision">
//         <div className="container mv-grid">
//           <article className="mv-card">
//             <span className="mv-icon"><Target size={30} strokeWidth={1.4} aria-hidden="true" /></span>
//             <h2>Our mission</h2>
//             <p>{ABOUT.mission}</p>
//           </article>
//           <article className="mv-card">
//             <span className="mv-icon"><Eye size={30} strokeWidth={1.4} aria-hidden="true" /></span>
//             <h2>Our vision</h2>
//             <p>{ABOUT.vision}</p>
//           </article>
//         </div>
//       </section>

//       {/* VALUES */}
//       <section className="section why" aria-labelledby="values-title">
//         <div className="container">
//           <div className="section-head light">
//             <p className="section-kicker">What we stand for</p>
//             <h2 id="values-title">The values behind every event</h2>
//           </div>
//           <div className="why-grid">
//             {VALUES.map((v) => (
//               <div className="why-item" key={v.title}>
//                 <span className="why-icon"><Icon name={v.icon} size={28} strokeWidth={1.4} /></span>
//                 <h3>{v.title}</h3>
//                 <p>{v.text}</p>
//               </div>
//             ))}
//           </div>
//         </div>
//       </section>

//       {/* JOURNEY */}
//       <section className="section" aria-labelledby="journey-title">
//         <div className="container">
//           <div className="section-head">
//             <p className="section-kicker">Our journey</p>
//             <h2 id="journey-title">How we have grown</h2>
//           </div>
//           <ol className="timeline">
//             {MILESTONES.map((m) => (
//               <li className="timeline-item" key={m.year}>
//                 <span className="timeline-year">{m.year}</span>
//                 <h3>{m.title}</h3>
//                 <p>{m.text}</p>
//               </li>
//             ))}
//           </ol>
//         </div>
//       </section>

//       {/* TEAM */}
//       <section className="section services" aria-labelledby="team-title">
//         <div className="container">
//           <div className="section-head">
//             <p className="section-kicker">Our team</p>
//             <h2 id="team-title">The people who make it happen</h2>
//           </div>
//           <div className="team-grid">
//             {TEAM.map((t) => (
//               <article className="team-card" key={t.role}>
//                 <SmartImage src={t.src} alt={`${t.name}, ${t.role} at MK Event Planners`} className="team-img" />
//                 <h3>{t.name}</h3>
//                 <p>{t.role}</p>
//               </article>
//             ))}
//           </div>
//         </div>
//       </section>

//       <CtaBanner />
//     </>
//   );
// }\\\



import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Target, Eye } from 'lucide-react';
import Icon from '../components/Icon.jsx';
import SmartImage from '../components/SmartImage.jsx';
import CtaBanner from '../components/CtaBanner.jsx';
import usePageMeta from '../usePageMeta.js';
import { API, optimizeImage } from '../api.js';
import { ABOUT_DEFAULTS } from '../data/aboutDefaults.js';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Tells us when something has scrolled into view ---------- */
function useInView(threshold = 0.15) {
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
      { threshold, rootMargin: '0px 0px -40px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, seen];
}

/* ---------- Fades and slides content in as you scroll ---------- */
function Reveal({ as: Tag = 'div', direction = 'up', delay = 0, className = '', children }) {
  const [ref, seen] = useInView(0.12);
  return (
    <Tag
      ref={ref}
      className={`ab-reveal ab-${direction} ${seen ? 'is-in' : ''} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </Tag>
  );
}

/* ---------- Numbers that count up ---------- */
function CountUp({ to, suffix, run }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!run) return undefined;
    if (prefersReducedMotion()) {
      setN(to);
      return undefined;
    }
    let raf;
    const start = performance.now();
    const duration = 1800;
    const tick = (t) => {
      const p = Math.min((t - start) / duration, 1);
      setN(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run, to]);
  return (
    <>
      {n.toLocaleString()}
      {suffix}
    </>
  );
}

/* ---------- Floating gold sparkles ---------- */
const SPARKS = Array.from({ length: 16 }, (_, i) => ({
  left: (i * 47 + 9) % 100,
  size: 4 + ((i * 5) % 8),
  delay: (i * 0.8) % 9,
  duration: 8 + ((i * 3) % 8),
}));

function Sparks() {
  return (
    <div className="ab-sparks" aria-hidden="true">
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

function StatsStrip({ stats }) {
  const [ref, seen] = useInView(0.3);
  if (!stats || stats.length === 0) return null;
  return (
    <section className={`ab-stats ${seen ? 'is-in' : ''}`} ref={ref} aria-label="Our numbers">
      <div className="container">
        <div className="ab-stats-card">
          {stats.map((s, i) => (
            <div className="ab-stat" key={i} style={{ transitionDelay: `${i * 120}ms` }}>
              <span className="ab-stat-icon"><Icon name={s.icon} size={26} strokeWidth={1.4} /></span>
              <strong><CountUp to={Number(s.value) || 0} suffix={s.suffix || ''} run={seen} /></strong>
              <span className="ab-stat-label">{s.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function About() {
  const [data, setData] = useState(null);
  const [status, setStatus] = useState('loading'); // loading | ready | fallback
  const rootRef = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${API}/api/about`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error('Request failed');
        return res.json();
      })
      .then((json) => {
        setData(json);
        setStatus('ready');
      })
      .catch((err) => {
        // If the server cannot be reached, still show the built-in text
        if (err.name !== 'AbortError') setStatus('fallback');
      });
    return () => controller.abort();
  }, []);

  // Until the admin saves the page once, the built-in text is shown
  const saved = data?.page || null;
  const page = saved || ABOUT_DEFAULTS;
  const team = saved ? data.team || [] : ABOUT_DEFAULTS.team;

  usePageMeta(
    'About Us | MK Event Planners',
    page.intro || 'Learn about MK Event Planners: our story, mission, team and services.'
  );

  // Scroll progress bar and hero parallax
  useEffect(() => {
    if (status === 'loading' || prefersReducedMotion()) return undefined;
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

  const story1 = page.story1Url ? optimizeImage(page.story1Url, 1000) : '/images/about-1.jpg';
  const story2 = page.story2Url ? optimizeImage(page.story2Url, 700) : '/images/about-2.jpg';
  const hasStory = page.storyHeading || page.storyParagraphs?.length > 0 || page.storyPoints?.length > 0;

  return (
    <div className="ab-page" ref={rootRef}>
      <div className="ab-progress" aria-hidden="true" />

      {/* HERO */}
      <section
        className="ab-hero"
        style={{ '--hero-img': page.heroUrl ? `url('${optimizeImage(page.heroUrl, 2000)}')` : 'none' }}
      >
        <div className="ab-hero-bg" aria-hidden="true" />
        <span className="ab-orb a" aria-hidden="true" />
        <span className="ab-orb b" aria-hidden="true" />
        <Sparks />
        <div className="container ab-hero-inner">
          <nav aria-label="Breadcrumb" className="breadcrumb">
            <Link to="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">About</span>
          </nav>
          <p className="ab-eyebrow">About us</p>
          <h1>{page.title}</h1>
          <span className="ab-underline" aria-hidden="true" />
          {page.intro && <p className="ab-intro">{page.intro}</p>}
        </div>
        <svg className="ab-curve" viewBox="0 0 1440 140" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="abLine" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor="#a87f2f" />
              <stop offset="0.5" stopColor="#f3dca0" />
              <stop offset="1" stopColor="#b8893a" />
            </linearGradient>
          </defs>
          <path d="M0,95 C320,30 760,150 1440,22 L1440,140 L0,140 Z" fill="#0b2417" />
          <path className="ab-curve-line" d="M0,95 C320,30 760,150 1440,22" fill="none" stroke="url(#abLine)" strokeWidth="4" />
        </svg>
      </section>

      <StatsStrip stats={page.stats} />

      {/* STORY */}
      {hasStory && (
        <section className="ab-section" aria-labelledby="ab-story-title">
          <div className="container ab-story">
            <Reveal direction="left" className="ab-collage">
              <span className="ab-ring" aria-hidden="true" />
              <SmartImage src={story1} alt="Catering table set up by MK Event Planners" className="ab-img" />
              <SmartImage src={story2} alt="Our team at work on an event" className="ab-img-small" />
            </Reveal>

            <div className="ab-story-copy">
              <Reveal>
                <p className="ab-kicker">Our story</p>
                {page.storyHeading && <h2 className="ab-title" id="ab-story-title">{page.storyHeading}</h2>}
              </Reveal>
              {page.storyParagraphs?.map((p, i) => (
                <Reveal as="p" key={i} delay={100 + i * 90} className="ab-p">{p}</Reveal>
              ))}
              {page.storyPoints?.length > 0 && (
                <ul className="ab-checks">
                  {page.storyPoints.map((pt, i) => (
                    <Reveal as="li" key={i} direction="right" delay={i * 110}>
                      <span className="ab-ticon"><Check size={15} strokeWidth={3} aria-hidden="true" /></span> {pt}
                    </Reveal>
                  ))}
                </ul>
              )}
              <Reveal delay={200}>
                <Link to="/contact" className="btn btn-dark">
                  Talk to our team <ArrowRight size={18} aria-hidden="true" />
                </Link>
              </Reveal>
            </div>
          </div>
        </section>
      )}

      {/* MISSION AND VISION */}
      {(page.mission || page.vision) && (
        <section className="ab-section ab-cream" aria-label="Mission and vision">
          <div className="container ab-mv">
            {page.mission && (
              <Reveal as="article" direction="left" className="ab-mv-card">
                <span className="ab-mv-icon"><Target size={30} strokeWidth={1.4} aria-hidden="true" /></span>
                <h2>Our mission</h2>
                <p>{page.mission}</p>
              </Reveal>
            )}
            {page.vision && (
              <Reveal as="article" direction="right" delay={120} className="ab-mv-card">
                <span className="ab-mv-icon"><Eye size={30} strokeWidth={1.4} aria-hidden="true" /></span>
                <h2>Our vision</h2>
                <p>{page.vision}</p>
              </Reveal>
            )}
          </div>
        </section>
      )}

      {/* VALUES */}
      {page.values?.length > 0 && (
        <section className="ab-section ab-dark" aria-labelledby="ab-values-title">
          <Sparks />
          <div className="container">
            <Reveal className="ab-head">
              <p className="ab-kicker">What we stand for</p>
              <h2 className="ab-title" id="ab-values-title">The values behind every event</h2>
            </Reveal>
            <ul className="ab-values">
              {page.values.map((v, i) => (
                <Reveal as="li" key={i} delay={i * 110} direction="zoom" className="ab-value">
                  <span className="ab-value-icon"><Icon name={v.icon} size={28} strokeWidth={1.4} /></span>
                  <h3>{v.title}</h3>
                  {v.text && <p>{v.text}</p>}
                </Reveal>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* JOURNEY */}
      {page.milestones?.length > 0 && (
        <section className="ab-section" aria-labelledby="ab-journey-title">
          <div className="container">
            <Reveal className="ab-head">
              <p className="ab-kicker">Our journey</p>
              <h2 className="ab-title" id="ab-journey-title">How we have grown</h2>
            </Reveal>
            <ol className="ab-tl">
              {page.milestones.map((m, i) => (
                <Reveal as="li" key={i} direction={i % 2 === 0 ? 'left' : 'right'} className="ab-tl-item">
                  <span className="ab-tl-year">{m.year}</span>
                  <div className="ab-tl-card">
                    <h3>{m.title}</h3>
                    {m.text && <p>{m.text}</p>}
                  </div>
                </Reveal>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* TEAM */}
      {team.length > 0 && (
        <section className="ab-section ab-cream" aria-labelledby="ab-team-title">
          <div className="container">
            <Reveal className="ab-head">
              <p className="ab-kicker">Our team</p>
              <h2 className="ab-title" id="ab-team-title">The people who make it happen</h2>
            </Reveal>
            <ul className="ab-team">
              {team.map((t, i) => (
                <Reveal as="li" key={t._id} delay={i * 100} className="ab-member">
                  <div className="ab-photo">
                    <SmartImage
                      src={t.imageUrl ? optimizeImage(t.imageUrl, 700) : ''}
                      alt={`${t.name}, ${t.role} at MK Event Planners`}
                    />
                  </div>
                  <h3>{t.name}</h3>
                  <p>{t.role}</p>
                </Reveal>
              ))}
            </ul>
          </div>
        </section>
      )}

      <CtaBanner />
    </div>
  );
}