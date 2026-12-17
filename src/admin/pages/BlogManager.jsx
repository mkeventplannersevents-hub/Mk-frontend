import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Pencil, Trash2, Eye, EyeOff, ExternalLink } from 'lucide-react';
import { apiFetch, optimizeImage } from '../../api.js';
import { useAdminAuth } from '../AdminAuth.jsx';
import { formatDate } from '../../data/blogPosts.js';

export default function BlogManager() {
  const { logout } = useAdminAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState(null);

  const handleError = useCallback((err) => {
    if (err.status === 401) logout();
    else setMsg({ type: 'error', text: err.message });
  }, [logout]);

  const load = useCallback(async () => {
    try {
      setPosts(await apiFetch('/api/admin/posts'));
    } catch (err) {
      handleError(err);
    } finally {
      setLoading(false);
    }
  }, [handleError]);

  useEffect(() => { load(); }, [load]);

  const togglePublish = async (post) => {
    setMsg(null);
    try {
      await apiFetch(`/api/admin/posts/${post._id}/publish`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ published: !post.published }),
      });
      await load();
    } catch (err) {
      handleError(err);
    }
  };

  const remove = async (post) => {
    if (!window.confirm(`Delete "${post.title}"? This cannot be undone.`)) return;
    setMsg(null);
    try {
      await apiFetch(`/api/admin/posts/${post._id}`, { method: 'DELETE' });
      setPosts((list) => list.filter((p) => p._id !== post._id));
    } catch (err) {
      handleError(err);
    }
  };

  return (
    <>
      <div className="adm-page-head">
        <div>
          <h1>Blog posts</h1>
          <p>Write, publish and manage the articles on your website.</p>
        </div>
        <Link className="btn btn-gold" to="/admin/blog/new">
          <Plus size={18} aria-hidden="true" /> New post
        </Link>
      </div>

      {msg && <p className={`adm-alert ${msg.type}`} role="alert">{msg.text}</p>}

      <section className="adm-card" aria-label="All posts">
        {loading && <p className="adm-hint">Loading...</p>}
        {!loading && posts.length === 0 && (
          <p className="adm-hint">No posts yet. Click "New post" to write your first article.</p>
        )}

        <ul className="adm-posts">
          {posts.map((p) => (
            <li key={p._id} className="adm-post">
              {p.imageUrl ? (
                <img src={optimizeImage(p.imageUrl, 200)} alt="" loading="lazy" />
              ) : (
                <span className="adm-post-noimg" aria-hidden="true" />
              )}
              <div className="adm-post-info">
                <strong>{p.title}</strong>
                <span className="adm-post-meta">
                  <span className={`adm-status ${p.published ? 'live' : 'draft'}`}>
                    {p.published ? 'Published' : 'Draft'}
                  </span>
                  <span>{p.category}</span>
                  <span>{formatDate(p.publishedAt || p.createdAt)}</span>
                </span>
              </div>
              <div className="adm-actions">
                <Link
                  to={`/admin/blog/${p._id}`} className="adm-icon-btn"
                  aria-label={`Edit ${p.title}`} title="Edit"
                >
                  <Pencil size={17} />
                </Link>
                {p.published && (
                  <Link
                    to={`/blog/${p.slug}`} target="_blank" className="adm-icon-btn"
                    aria-label={`View ${p.title} on the website`} title="View on website"
                  >
                    <ExternalLink size={17} />
                  </Link>
                )}
                <button
                  type="button" className="adm-icon-btn" onClick={() => togglePublish(p)}
                  aria-label={p.published ? `Unpublish ${p.title}` : `Publish ${p.title}`}
                  title={p.published ? 'Unpublish' : 'Publish'}
                >
                  {p.published ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
                <button
                  type="button" className="adm-icon-btn danger" onClick={() => remove(p)}
                  aria-label={`Delete ${p.title}`} title="Delete"
                >
                  <Trash2 size={17} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}