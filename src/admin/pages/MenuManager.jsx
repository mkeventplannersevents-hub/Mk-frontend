import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Trash2, UploadCloud, X, ExternalLink } from 'lucide-react';
import { apiFetch, optimizeImage } from '../../api.js';
import { useAdminAuth } from '../AdminAuth.jsx';

const MAX_MB = 10;
const MAX_FILES = 30;
const BATCH = 4; // images sent per request, keeps uploads reliable

const sameFile = (a, b) => a.name === b.name && a.size === b.size;

export default function MenuManager() {
  const { logout } = useAdminAuth();
  const [pages, setPages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [files, setFiles] = useState([]);
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(null);
  const [msg, setMsg] = useState(null); // { type: 'ok' | 'error' | 'warn', text }

  const handleError = useCallback((err) => {
    if (err.status === 401) logout();
    else setMsg({ type: 'error', text: err.message });
  }, [logout]);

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

  // Previews of the chosen files
  const previews = useMemo(
    () => files.map((f) => ({ name: f.name, url: URL.createObjectURL(f) })),
    [files]
  );
  useEffect(() => () => previews.forEach((p) => URL.revokeObjectURL(p.url)), [previews]);

  const addFiles = (list) => {
    const incoming = Array.from(list || []);
    const problems = [];
    const valid = incoming.filter((f) => {
      if (!/^image\/(jpeg|png|webp)$/.test(f.type)) {
        problems.push(`${f.name}: only JPG, PNG or WebP`);
        return false;
      }
      if (f.size > MAX_MB * 1024 * 1024) {
        problems.push(`${f.name}: bigger than ${MAX_MB} MB`);
        return false;
      }
      return true;
    });

    setFiles((current) => {
      const merged = [...current];
      valid.forEach((f) => { if (!merged.some((m) => sameFile(m, f))) merged.push(f); });
      // Natural name order: 1, 2, 10 (not 1, 10, 2)
      merged.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
      if (merged.length > MAX_FILES) {
        problems.push(`You can upload up to ${MAX_FILES} images at a time.`);
        return merged.slice(0, MAX_FILES);
      }
      return merged;
    });

    setMsg(problems.length ? { type: 'warn', text: problems.join(' · ') } : null);
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    addFiles(e.dataTransfer.files);
  };

  const upload = async () => {
    if (files.length === 0) return;
    setBusy(true);
    setMsg(null);
    setProgress({ done: 0, total: files.length });
    try {
      for (let i = 0; i < files.length; i += BATCH) {
        const fd = new FormData();
        files.slice(i, i + BATCH).forEach((f) => fd.append('images', f));
        await apiFetch('/api/menu', { method: 'POST', body: fd });
        setProgress({ done: Math.min(i + BATCH, files.length), total: files.length });
      }
      setMsg({ type: 'ok', text: `${files.length} page(s) uploaded successfully.` });
      setFiles([]);
    } catch (err) {
      handleError(err);
    } finally {
      await load();
      setBusy(false);
      setProgress(null);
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

  const remove = async (page, i) => {
    if (!window.confirm(`Delete ${label(i)} from the menu? This cannot be undone.`)) return;
    try {
      await apiFetch(`/api/menu/${page._id}`, { method: 'DELETE' });
      setPages((list) => list.filter((p) => p._id !== page._id));
    } catch (err) {
      handleError(err);
    }
  };

  const label = (i) => {
    if (i === 0) return 'Front cover';
    if (i === pages.length - 1 && pages.length > 1) return 'Back cover';
    return `Page ${i + 1}`;
  };

  return (
    <>
      <div className="adm-page-head">
        <div>
          <h1>Menu book</h1>
          <p>Upload your Canva pages and arrange them in order.</p>
        </div>
        <Link className="btn btn-outline" to="/menu" target="_blank">
          <ExternalLink size={16} aria-hidden="true" /> View menu page
        </Link>
      </div>

      {/* UPLOAD */}
      <section className="adm-card" aria-labelledby="up-title">
        <h2 id="up-title">Upload new pages</h2>
        <p className="adm-hint">
          JPG, PNG or WebP, up to {MAX_MB} MB each. Images are uploaded in <strong>file name order</strong>, so
          name them 01, 02, 03... (front cover first, back cover last).
        </p>

        <input
          id="adm-files" className="adm-file-input" type="file" multiple
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => { addFiles(e.target.files); e.target.value = ''; }}
        />
        <label
          htmlFor="adm-files"
          className={`adm-drop ${dragging ? 'is-drag' : ''}`}
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
        >
          <UploadCloud size={34} aria-hidden="true" />
          <strong>Click to choose images, or drag them here</strong>
          <span>You can select many at once</span>
        </label>

        {previews.length > 0 && (
          <>
            <ul className="adm-previews">
              {previews.map((p, i) => (
                <li key={p.name + i}>
                  <img src={p.url} alt={p.name} />
                  <button
                    type="button" onClick={() => setFiles((f) => f.filter((_, k) => k !== i))}
                    aria-label={`Remove ${p.name}`} disabled={busy}
                  >
                    <X size={14} />
                  </button>
                  <span>{p.name}</span>
                </li>
              ))}
            </ul>

            <div className="adm-upload-row">
              <button type="button" className="btn btn-gold" onClick={upload} disabled={busy}>
                <UploadCloud size={18} aria-hidden="true" />
                {busy ? 'Uploading...' : `Upload ${files.length} image${files.length > 1 ? 's' : ''}`}
              </button>
              {!busy && (
                <button type="button" className="adm-link" onClick={() => setFiles([])}>Clear selection</button>
              )}
            </div>
          </>
        )}

        {progress && (
          <div className="adm-progress" role="status">
            <div><span style={{ width: `${(progress.done / progress.total) * 100}%` }} /></div>
            <small>{progress.done} of {progress.total} uploaded</small>
          </div>
        )}

        {msg && <p className={`adm-alert ${msg.type}`} role={msg.type === 'error' ? 'alert' : 'status'}>{msg.text}</p>}
      </section>

      {/* CURRENT PAGES */}
      <section className="adm-card" aria-labelledby="cur-title">
        <h2 id="cur-title">Current menu ({pages.length} pages)</h2>

        {pages.length > 1 && pages.length % 2 !== 0 && (
          <p className="adm-alert warn">
            You have an odd number of pages. For a perfect book (back cover on its own), use an even
            number: front cover + inside pages + back cover.
          </p>
        )}

        {loading && <p className="adm-hint">Loading...</p>}
        {!loading && pages.length === 0 && (
          <p className="adm-hint">No pages yet. Upload your first images above.</p>
        )}

        <ol className="adm-pages">
          {pages.map((p, i) => (
            <li key={p._id} className="adm-page-card">
              <span className="adm-badge">{label(i)}</span>
              <img src={optimizeImage(p.imageUrl, 360)} alt={`${label(i)} preview`} loading="lazy" />
              <div className="adm-actions">
                <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move ${label(i)} earlier`}>
                  <ArrowLeft size={17} />
                </button>
                <button type="button" onClick={() => move(i, 1)} disabled={i === pages.length - 1} aria-label={`Move ${label(i)} later`}>
                  <ArrowRight size={17} />
                </button>
                <button type="button" className="danger" onClick={() => remove(p, i)} aria-label={`Delete ${label(i)}`}>
                  <Trash2 size={17} />
                </button>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}