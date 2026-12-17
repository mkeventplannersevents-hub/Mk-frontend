import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, ClipboardList } from 'lucide-react';
import FlipBook from '../components/FlipBook.jsx';
import CtaBanner from '../components/CtaBanner.jsx';
import usePageMeta from '../usePageMeta.js';
import { API } from '../api.js';
import { SITE } from '../data/siteData.js';

export default function Menu() {
  usePageMeta(
    'Our Menu | Catering Menu and Packages | MK Event Planners',
    'Browse the MK Event Planners catering menu. Flip through our dishes and packages for weddings, corporate dinners and family events.'
  );

  const [pages, setPages] = useState([]);
  const [status, setStatus] = useState('loading'); // loading | ready | error

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${API}/api/menu`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error('Request failed');
        return res.json();
      })
      .then((data) => {
        setPages(data);
        setStatus('ready');
      })
      .catch((err) => {
        if (err.name !== 'AbortError') setStatus('error');
      });
    return () => controller.abort();
  }, []);

  return (
    <div className="menu-page-wrap">
      <section className="menu-head">
        <div className="container menu-head-inner">
          <span aria-hidden="true" />
          <div>
            <h1>Our Menu</h1>
            <p>Tap, drag a page corner or use the buttons to turn the pages.</p>
          </div>
          <Link to="/menu/custom" className="btn btn-gold menu-custom-btn">
            <ClipboardList size={18} aria-hidden="true" /> Select Custom Menu
          </Link>
        </div>
      </section>

      <section className="menu-section" aria-label="Menu book">
        <div className="container">
          {status === 'loading' && <p className="menu-state" role="status">Loading our menu...</p>}

          {status === 'error' && (
            <p className="menu-state" role="alert">
              We could not load the menu right now. Please refresh, or contact us on WhatsApp.
            </p>
          )}

          {status === 'ready' && pages.length === 0 && (
            <div className="menu-state">
              <h2>Our menu is being updated</h2>
              <p>Message us and we will send you the latest menu and packages.</p>
              <a
                className="btn btn-dark"
                href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent('Hello, please send me your menu and packages.')}`}
                target="_blank"
                rel="noreferrer"
              >
                <MessageCircle size={18} aria-hidden="true" /> Ask on WhatsApp
              </a>
            </div>
          )}

          {status === 'ready' && pages.length > 0 && <FlipBook pages={pages} />}
        </div>
      </section>

      <CtaBanner />
    </div>
  );
}