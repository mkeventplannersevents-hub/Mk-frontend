import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUp, ArrowDown, Trash2, Upload, LogOut } from 'lucide-react';
import usePageMeta from '../usePageMeta.js';
import { apiFetch, getToken, setToken, clearToken, optimizeImage } from '../api.js';

function Login({ onLogin }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const data = await apiFetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      setToken(data.token);
      onLogin();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="admin-card admin-login" onSubmit={submit}>
      <h1>Admin login</h1>
      <div className="field">
        <label htmlFor="admin-pass">Password</label>
        <input
          id="admin-pass" type="password" autoComplete="current-password"
          value={password} onChange={(e) => setPassword(e.target.value)}
        />
      </div>
      {error && <p className="err" role="alert">{error}</p>}
      <button className="btn btn-dark" type="submit" disabled={busy || !password}>
        {busy ? 'Checking...' : 'Log in'}
      </button>
    </form>
  );
}

function Dashboard({ onLogout }) {
  const [pages, setPages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [files, setFiles] = useState([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null); // { type: 'ok' | 'error', text }
  const fileInput = useRef(null);

  const handleError = useCallback((err) => {
    if (err.status === 401) onLogout();
    else setMsg({ type: 'error', text: err.message });
  }, [onLogout]);

  const load = useCallback(async () => {
    try {
      setPages(await apiFetch('/api/menu'));
    } catch (err) {
      handleError(err);
    } finally {
      setLoading(false);
    }
  }, [handleError]);

  useEffect(() => { load(); }, [load]);

  const upload = async (e) => {
    e.preventDefault();
    if (files.length === 0) return;
    setBusy(true);
    setMsg(null);
    try {
      const fd = new FormData();
      files.forEach((f) => fd.append('images', f));
      await apiFetch('/api/menu', { method: 'POST', body: fd });
      setMsg({ type: 'ok', text: `${files.length} page(s) uploaded.` });
      setFiles([]);
      if (fileInput.current) fileInput.current.value = '';
      await load();
    } catch (err) {
      handleError(err);
    } finally {
      setBusy(false);
    }
  };

  const move = async (i, dir) => {
    const j = i + dir;
    if (j < 0 || j >= pages.length) return;
    const next = [...pages];
    [next[i], next[j]] = [next[j], next[i]];
    setPages(next);
    try {
      await apiFetch('/api/menu/reorder', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: next.map((p) => p._id) }),
      });
    } catch (err) {
      handleError(err);
      load();
    }
  };

  const remove = async (page) => {
    if (!window.confirm('Delete this page from the menu?')) return;
    try {
      await apiFetch(`/api/menu/${page._id}`, { method: 'DELETE' });
      setPages((list) => list.filter((p) => p._id !== page._id));
    } catch (err) {
      handleError(err);
    }
  };

  const label = (i) => (i === 0 ? 'Front cover' : i === pages.length - 1 && pages.length > 1 ? 'Back cover' : `Page ${i + 1}`);

  return (
    <div className="admin-wrap">
      <div className="admin-top">
        <h1>Menu pages</h1>
        <button type="button" className="btn btn-outline" onClick={onLogout}>
          <LogOut size={16} aria-hidden="true" /> Log out
        </button>
      </div>

      <form className="admin-card" onSubmit={upload}>
        <h2>Upload new pages</h2>
        <p className="admin-help">
          Choose your Canva images (JPG, PNG or WebP, up to 10 MB each). Select them in order:
          front cover first, back cover last.
        </p>
        <input
          ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" multiple
          onChange={(e) => setFiles(Array.from(e.target.files || []))}
          aria-label="Choose menu images"
        />
        {files.length > 0 && <p className="admin-help">{files.length} file(s) selected.</p>}
        <button className="btn btn-gold" type="submit" disabled={busy || files.length === 0}>
          <Upload size={18} aria-hidden="true" /> {busy ? 'Uploading...' : 'Upload'}
        </button>
        {msg && <p className={msg.type === 'ok' ? 'form-note' : 'err'} role="status">{msg.text}</p>}
      </form>

      <div className="admin-card">
        <h2>Current menu ({pages.length} pages)</h2>
        {loading && <p>Loading...</p>}
        {!loading && pages.length === 0 && <p className="admin-help">No pages yet. Upload your first images above.</p>}
        <ol className="admin-list">
          {pages.map((p, i) => (
            <li key={p._id}>
              <img src={optimizeImage(p.imageUrl, 200)} alt={`${label(i)} preview`} />
              <strong>{label(i)}</strong>
              <div className="admin-actions">
                <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move ${label(i)} earlier`}>
                  <ArrowUp size={18} />
                </button>
                <button type="button" onClick={() => move(i, 1)} disabled={i === pages.length - 1} aria-label={`Move ${label(i)} later`}>
                  <ArrowDown size={18} />
                </button>
                <button type="button" className="danger" onClick={() => remove(p)} aria-label={`Delete ${label(i)}`}>
                  <Trash2 size={18} />
                </button>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

export default function AdminMenu() {
  usePageMeta('Admin | MK Event Planners', 'Private admin page.');
  const [loggedIn, setLoggedIn] = useState(Boolean(getToken()));

  // Tell Google not to index this page
  useEffect(() => {
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex, nofollow';
    document.head.appendChild(meta);
    return () => meta.remove();
  }, []);

  const logout = useCallback(() => {
    clearToken();
    setLoggedIn(false);
  }, []);

  return (
    <section className="admin-page">
      <div className="container">
        {loggedIn ? <Dashboard onLogout={logout} /> : <Login onLogin={() => setLoggedIn(true)} />}
      </div>
    </section>
  );
}