import { useEffect, useState } from 'react';
import PageHero from '../components/PageHero.jsx';
import PostCard from '../components/PostCard.jsx';
import CtaBanner from '../components/CtaBanner.jsx';
import usePageMeta from '../usePageMeta.js';
import { API } from '../api.js';
import { normalizePost } from '../data/blogPosts.js';

export default function Blog() {
  usePageMeta(
    'Blog | Catering, Decoration and Event Planning Tips | MK Event Planners',
    'Read practical tips on catering menus, event decoration, washroom rentals and planning your next event from the MK Event Planners team.'
  );

  const [all, setAll] = useState([]);
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [active, setActive] = useState('All');

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${API}/api/posts`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error('Request failed');
        return res.json();
      })
      .then((data) => {
        setAll(data.map(normalizePost));
        setStatus('ready');
      })
      .catch((err) => {
        if (err.name !== 'AbortError') setStatus('error');
      });
    return () => controller.abort();
  }, []);

  const categories = ['All', ...new Set(all.map((p) => p.category))];
  const posts = active === 'All' ? all : all.filter((p) => p.category === active);
  const [first, ...rest] = posts;
  const showFeatured = active === 'All' && first;

  return (
    <div className="blog-page">
      <PageHero
        crumb="Blog"
        title="Our Blog"
        intro="Tips, ideas and guides for planning food, decoration and events."
      />

      <section className="section" aria-label="Blog posts">
        <div className="container">
          {status === 'loading' && <p className="menu-state" role="status">Loading articles...</p>}
          {status === 'error' && (
            <p className="menu-state" role="alert">We could not load the articles right now. Please refresh the page.</p>
          )}
          {status === 'ready' && all.length === 0 && (
            <p className="menu-state">New articles are coming soon. Please check back later.</p>
          )}

          {status === 'ready' && all.length > 0 && (
            <>
              <div className="chips" role="group" aria-label="Filter posts by category">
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

              {showFeatured && <PostCard post={first} featured />}

              <div className="post-grid">
                {(showFeatured ? rest : posts).map((p) => (
                  <PostCard key={p.slug} post={p} />
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      <CtaBanner />
    </div>
  );
}