import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Check, ChevronDown, MessageCircle } from 'lucide-react';
import PageHero from '../components/PageHero.jsx';
import PostBody from '../components/PostBody.jsx';
import SmartImage from '../components/SmartImage.jsx';
import Lightbox from '../components/Lightbox.jsx';
import CtaBanner from '../components/CtaBanner.jsx';
import ComingSoon from './ComingSoon.jsx';
import usePageMeta from '../usePageMeta.js';
import { API, optimizeImage } from '../api.js';
import { SITE } from '../data/siteData.js';

export default function ServicePage() {
  const { key } = useParams();
  const [page, setPage] = useState(null);
  const [status, setStatus] = useState('loading'); // loading | ready | missing | error
  const [openIndex, setOpenIndex] = useState(null);
  const lastFocus = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    setStatus('loading');
    setPage(null);
    setOpenIndex(null);

    fetch(`${API}/api/services/${encodeURIComponent(key)}`, { signal: controller.signal })
      .then(async (res) => {
        if (res.status === 404) return setStatus('missing');
        if (!res.ok) throw new Error('Request failed');
        setPage(await res.json());
        setStatus('ready');
        return undefined;
      })
      .catch((err) => {
        if (err.name !== 'AbortError') setStatus('error');
      });

    return () => controller.abort();
  }, [key]);

  usePageMeta(
    page ? `${page.title} | MK Event Planners` : 'Services | MK Event Planners',
    page?.intro || 'Catering, events, decoration and washroom rental from MK Event Planners.'
  );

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

  const hasText = (page.overview || '').trim().length > 0;
  const photos = (page.photos || []).map((p) => ({
    id: p._id,
    src: optimizeImage(p.imageUrl, 1600),
    thumb: optimizeImage(p.imageUrl, 700),
    alt: p.alt || p.caption,
    caption: p.caption,
  }));
  const whatsappLink = `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(
    `Hello ${SITE.name}, I would like to know more about your ${page.title} service.`
  )}`;

  const openPhoto = (i, e) => {
    lastFocus.current = e.currentTarget;
    setOpenIndex(i);
  };
  const closePhoto = () => {
    setOpenIndex(null);
    lastFocus.current?.focus();
  };

  return (
    <div className="service-page">
      <PageHero crumb={page.title} title={page.title} intro={page.intro} />

      {(hasText || page.coverUrl) && (
        <section className="section" aria-label={`About our ${page.title} service`}>
          <div className={`container svc-overview ${page.coverUrl ? '' : 'no-img'}`}>
            <div>
              <div className="post-body">
                <PostBody text={page.overview || ''} />
              </div>
              <div className="svc-actions">
                <Link to="/contact" className="btn btn-dark">
                  Get a free quote <ArrowRight size={18} aria-hidden="true" />
                </Link>
                <a className="btn btn-outline" href={whatsappLink} target="_blank" rel="noreferrer">
                  <MessageCircle size={18} aria-hidden="true" /> Chat on WhatsApp
                </a>
              </div>
            </div>
            {page.coverUrl && (
              <SmartImage
                src={optimizeImage(page.coverUrl, 1000)}
                alt={`${page.title} by MK Event Planners`}
                className="svc-cover"
              />
            )}
          </div>
        </section>
      )}

      {page.offerings?.length > 0 && (
        <section className="section services" aria-labelledby="svc-off-title">
          <div className="container">
            <div className="section-head">
              <p className="section-kicker">{page.title}</p>
              <h2 id="svc-off-title">{page.offeringsHeading}</h2>
            </div>
            <div className="svc-cards"> 
              {page.offerings.map((o, i) => (
                <article className="svc-card" key={i}>
                  <span className="svc-card-icon"><Check size={20} aria-hidden="true" /></span>
                  <h3>{o.title}</h3>
                  {o.text && <p>{o.text}</p>}
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {page.points?.length > 0 && (
        <section className="section svc-why" aria-labelledby="svc-why-title">
          <div className="container svc-why-grid">
            <div>
              <p className="section-kicker">{page.title}</p>
              <h2 id="svc-why-title">Why Choose MK Event Planners?</h2>
              <p className="svc-why-intro">Professional event services, reliable arrangements and attention to detail, making every occasion seamless and memorable.</p>
            </div>
            <ul className="svc-points">
              {page.points.map((p, i) => (
                <li key={i}><Check aria-hidden="true" /> <span>{p}</span></li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {photos.length > 0 && (
        <section className="section" aria-labelledby="svc-photos-title">
          <div className="container">
            <div className="section-head">
              <p className="section-kicker">Our work</p>
              <h2 id="svc-photos-title">{page.title} photos</h2>
            </div>
            <ul className="g-grid">
              {photos.map((item, i) => (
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
          </div>
        </section>
      )}

      {page.faqs?.length > 0 && (
        <section className="section services" aria-labelledby="svc-faq-title">
          <div className="container">
            <div className="section-head">
              <p className="section-kicker">Questions</p>
              <h2 id="svc-faq-title">Frequently asked questions</h2>
            </div>
            <div className="svc-faq">
              {page.faqs.map((f, i) => (
                <details key={i}>
                  <summary>
                    {f.question}
                    <ChevronDown size={20} className="chev" aria-hidden="true" />
                  </summary>
                  <p>{f.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      )}

      <CtaBanner />

      {openIndex !== null && (
        <Lightbox items={photos} index={openIndex} onClose={closePhoto} onChange={setOpenIndex} />
      )}
    </div>
  );
}
