import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Phone } from 'lucide-react';
import SmartImage from '../components/SmartImage.jsx';
import PostCard from '../components/PostCard.jsx';
import PostBody from '../components/PostBody.jsx';
import CtaBanner from '../components/CtaBanner.jsx';
import usePageMeta from '../usePageMeta.js';
import { API } from '../api.js';
import { formatDate, normalizePost } from '../data/blogPosts.js';
import { SITE } from '../data/siteData.js';

export default function BlogPost() {
  const { slug } = useParams();
  const [post, setPost] = useState(null);
  const [others, setOthers] = useState([]);
  const [status, setStatus] = useState('loading'); // loading | ready | missing | error

  useEffect(() => {
    const controller = new AbortController();
    setStatus('loading');
    setPost(null);

    Promise.all([
      fetch(`${API}/api/posts/${encodeURIComponent(slug)}`, { signal: controller.signal }),
      fetch(`${API}/api/posts`, { signal: controller.signal }),
    ])
      .then(async ([one, list]) => {
        if (one.status === 404) {
          setStatus('missing');
          return;
        }
        if (!one.ok) throw new Error('Request failed');
        setPost(normalizePost(await one.json()));
        setOthers(list.ok ? (await list.json()).map(normalizePost) : []);
        setStatus('ready');
      })
      .catch((err) => {
        if (err.name !== 'AbortError') setStatus('error');
      });

    return () => controller.abort();
  }, [slug]);

  usePageMeta(
    post ? `${post.title} | MK Event Planners` : 'Blog | MK Event Planners',
    post ? post.excerpt : 'Tips and guides from MK Event Planners.'
  );

  if (status === 'loading') {
    return <p className="menu-state" role="status" style={{ padding: '120px 0' }}>Loading article...</p>;
  }

  if (status !== 'ready') {
    return (
      <section className="coming-soon">
        <div className="container">
          <h1>{status === 'missing' ? 'Post not found' : 'Something went wrong'}</h1>
          <p>
            {status === 'missing'
              ? 'This article does not exist or has moved.'
              : 'We could not load this article. Please try again.'}
          </p>
          <Link to="/blog" className="btn btn-dark">Back to Blog</Link>
        </div>
      </section>
    );
  }

  const rest = others.filter((p) => p.slug !== post.slug);
  const related = [...rest]
    .sort((a, b) => (b.category === post.category) - (a.category === post.category))
    .slice(0, 2);
  const recent = rest.slice(0, 3);

  return (
    <div className="blog-page">
      <section className="hero page-hero" style={{ '--hero-img': "url('/images/hero.jpg')" }}>
        <div className="hero-bg" aria-hidden="true" />
        <div className="container page-hero-inner">
          <nav aria-label="Breadcrumb" className="breadcrumb">
            <Link to="/">Home</Link>
            <span aria-hidden="true">/</span>
            <Link to="/blog">Blog</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{post.category}</span>
          </nav>
          <h1 className="post-title">{post.title}</h1>
          <p className="post-hero-meta">
            <time dateTime={post.date}>{formatDate(post.date)}</time> · {post.readTime}
          </p>
        </div>
        <svg className="hero-curve" viewBox="0 0 1440 140" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0,95 C320,30 760,150 1440,22 L1440,140 L0,140 Z" fill="#0b2417" />
          <path d="M0,95 C320,30 760,150 1440,22" fill="none" stroke="#c9a24b" strokeWidth="4" />
        </svg>
      </section>

      <section className="section post-section">
        <div className="container post-layout">
          <article className="post-article">
            <SmartImage src={post.image} alt={post.title} className="post-cover" />
            <div className="post-body">
              <PostBody text={post.body} />
            </div>
            <Link to="/blog" className="btn btn-outline post-back">
              <ArrowLeft size={18} aria-hidden="true" /> Back to all posts
            </Link>
          </article>

          <aside className="post-aside" aria-label="Sidebar">
            <div className="aside-card">
              <h2>Need help with your event?</h2>
              <p>Talk to our team and get a clear quote.</p>
              <a className="btn btn-gold" href={`tel:${SITE.phoneLink}`}>
                <Phone size={18} aria-hidden="true" /> Call us
              </a>
            </div>
            {recent.length > 0 && (
              <div className="aside-card">
                <h2>Recent posts</h2>
                <ul className="aside-list">
                  {recent.map((p) => (
                    <li key={p.slug}>
                      <Link to={`/blog/${p.slug}`}>{p.title}</Link>
                      <time dateTime={p.date}>{formatDate(p.date)}</time>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </aside>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section services" aria-labelledby="related-title">
          <div className="container">
            <div className="section-head">
              <p className="section-kicker">Keep reading</p>
              <h2 id="related-title">Related articles</h2>
            </div>
            <div className="post-grid two">
              {related.map((p) => <PostCard key={p.slug} post={p} />)}
            </div>
            <div className="center">
              <Link to="/blog" className="btn btn-outline">
                View all posts <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      )}

      <CtaBanner />
    </div>
  );
}