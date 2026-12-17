import { useCallback, useEffect, useRef, useState } from 'react';
import { Pencil, Trash2, UploadCloud, X, ExternalLink, Check, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { apiFetch, optimizeImage } from '../../api.js';
import { useAdminAuth } from '../AdminAuth.jsx';

const MAX_MB = 10;
const MAX_FILES = 20;
const DEFAULT_CATS = ['Weddings', 'Catering and Food', 'Decoration', 'Washrooms', 'Corporate Events'];

// "wedding-stage_01.jpg" becomes "wedding stage 01"
const nameToCaption = (name) => name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim().slice(0, 120);

export default function GalleryManager() {
  const { logout } = useAdminAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const [category, setCategory] = useState('');
  const [queue, setQueue] = useState([]); // { id, file, url, caption, alt }
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(null);
  const [msg, setMsg] = useState(null); // { type: 'ok' | 'error' | 'warn', text }

  const [filter, setFilter] = useState('All');
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ category: '', caption: '', alt: '' });

  const queueRef = useRef([]);
  queueRef.current = queue;
  useEffect(() => () => queueRef.current.forEach((q) => URL.revokeObjectURL(q.url)), []);

  const handleError = useCallback((err) => {
    if (err.status === 401) logout();
    else setMsg({ type: 'error', text: err.message });
  }, [logout]);

  const load = useCallback(async () => {
    try {
      setItems(await apiFetch('/api/gallery'));
    } catch (err) {
      handleError(err);
    } finally {
      setLoading(false);
    }
  }, [handleError]);

  useEffect(() => { load(); }, [load]);

  const categories = [...new Set([...DEFAULT_CATS, ...items.map((i) => i.category)])];
  const usedCategories = [...new Set(items.map((i) => i.category))];
  const shown = filter === 'All' ? items : items.filter((i) => i.category === filter);

  /* ---------- choosing files ---------- */
  const addFiles = (list) => {
    const problems = [];
    const added = [];
    Array.from(list || []).forEach((f) => {
      if (!/^image\/(jpeg|png|webp)$/.test(f.type)) return problems.push(`${f.name}: only JPG, PNG or WebP`);
      if (f.size > MAX_MB * 1024 * 1024) return problems.push(`${f.name}: bigger than ${MAX_MB} MB`);
      added.push({
        id: `${f.name}-${f.size}-${f.lastModified}`,
        file: f,
        url: URL.createObjectURL(f),
        caption: nameToCaption(f.name),
        alt: '',
      });
    });

    setQueue((current) => {
      const fresh = added.filter((a) => !current.some((c) => c.id === a.id));
      added.filter((a) => !fresh.includes(a)).forEach((a) => URL.revokeObjectURL(a.url)); // duplicates
      const merged = [...current, ...fresh];
      if (merged.length > MAX_FILES) {
        fresh.slice(MAX_FILES - current.length).forEach((a) => URL.revokeObjectURL(a.url));
        problems.push(`You can upload up to ${MAX_FILES} photos at a time.`);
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

  const updateQueue = (id, field, value) =>
    setQueue((q) => q.map((item) => (item.id === id ? { ...item, [field]: value } : item)));

  const removeFromQueue = (id) => {
    setQueue((q) => {
      q.filter((i) => i.id === id).forEach((i) => URL.revokeObjectURL(i.url));
      return q.filter((i) => i.id !== id);
    });
  };

  const clearQueue = () => {
    queue.forEach((i) => URL.revokeObjectURL(i.url));
    setQueue([]);
  };

  /* ---------- uploading ---------- */
  const upload = async () => {
    setMsg(null);
    if (!category.trim()) return setMsg({ type: 'error', text: 'Please choose or type a category first.' });
    if (queue.some((q) => !q.caption.trim())) {
      return setMsg({ type: 'error', text: 'Every photo needs a caption.' });
    }

    setBusy(true);
    setProgress({ done: 0, total: queue.length });
    const remaining = [];
    let done = 0;
    let lastError = '';

    for (const item of queue) {
      try {
        const fd = new FormData();
        fd.append('image', item.file);
        fd.append('category', category.trim());
        fd.append('caption', item.caption.trim());
        fd.append('alt', item.alt.trim());
        await apiFetch('/api/admin/gallery', { method: 'POST', body: fd });
        URL.revokeObjectURL(item.url);
        done += 1;
      } catch (err) {
        if (err.status === 401) {
          logout();
          return;
        }
        remaining.push(item);
        lastError = err.message;
      }
      setProgress({ done: done + remaining.length, total: queue.length });
    }

    setQueue(remaining);
    await load();
    setBusy(false);
    setProgress(null);

    if (remaining.length === 0) setMsg({ type: 'ok', text: `${done} photo(s) uploaded successfully.` });
    else setMsg({ type: 'error', text: `${done} uploaded, ${remaining.length} failed: ${lastError}. The failed photos are still in the list, so you can try again.` });
  };

  /* ---------- editing and deleting ---------- */
  const startEdit = (item) => {
    setEditingId(item._id);
    setEditForm({ category: item.category, caption: item.caption, alt: item.alt });
    setMsg(null);
  };

  const saveEdit = async () => {
    try {
      const updated = await apiFetch(`/api/admin/gallery/${editingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editForm),
      });
      setItems((list) => list.map((i) => (i._id === updated._id ? { ...i, ...updated } : i)));
      setEditingId(null);
    } catch (err) {
      handleError(err);
    }
  };

    const toggleFeatured = async (item) => {
    try {
      const result = await apiFetch(`/api/admin/gallery/${item._id}/featured`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ featured: !item.featured }),
      });
      setItems((list) => list.map((i) => (i._id === item._id ? { ...i, featured: result.featured } : i)));
    } catch (err) {
      handleError(err);
    }
  };
  const remove = async (item) => {
    if (!window.confirm(`Delete "${item.caption}" from the gallery? This cannot be undone.`)) return;
    try {
      await apiFetch(`/api/admin/gallery/${item._id}`, { method: 'DELETE' });
      setItems((list) => list.filter((i) => i._id !== item._id));
    } catch (err) {
      handleError(err);
    }
  };

  // If the chosen filter has no photos left, go back to "All"
  useEffect(() => {
    if (filter !== 'All' && !usedCategories.includes(filter)) setFilter('All');
  }, [filter, usedCategories]);

  return (
    <>
      <div className="adm-page-head">
        <div>
          <h1>Gallery</h1>
          <p>Upload event photos and organise them by category.</p>
        </div>
        <Link className="btn btn-outline" to="/gallery" target="_blank">
          <ExternalLink size={16} aria-hidden="true" /> View gallery page
        </Link>
      </div>

      {/* UPLOAD */}
      <section className="adm-card" aria-labelledby="gup-title">
        <h2 id="gup-title">Upload photos</h2>

        <div className="field">
          <label htmlFor="g-cat">Category for these photos <span className="req">*</span></label>
          <input
            id="g-cat" type="text" list="g-cat-list" maxLength={40} placeholder="Choose or type a new category"
            value={category} onChange={(e) => setCategory(e.target.value)}
          />
          <datalist id="g-cat-list">
            {categories.map((c) => <option key={c} value={c} />)}
          </datalist>
          <small className="adm-hint">Typing a new name creates a new category on the gallery page automatically.</small>
        </div>

        <input
          id="g-files" className="adm-file-input" type="file" multiple
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => { addFiles(e.target.files); e.target.value = ''; }}
        />
        <label
          htmlFor="g-files"
          className={`adm-drop ${dragging ? 'is-drag' : ''}`}
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
        >
          <UploadCloud size={34} aria-hidden="true" />
          <strong>Click to choose photos, or drag them here</strong>
          <span>JPG, PNG or WebP, up to {MAX_MB} MB each, {MAX_FILES} at a time</span>
        </label>

        {queue.length > 0 && (
          <>
            <p className="adm-hint">
              Write a short caption for each photo. The description is optional: it helps Google and
              screen readers, and uses the caption when left empty.
            </p>
            <ul className="adm-queue">
              {queue.map((q) => (
                <li key={q.id}>
                  <img src={q.url} alt="" />
                  <div className="adm-queue-fields">
                    <input
                      type="text" maxLength={120} value={q.caption} aria-label={`Caption for ${q.file.name}`}
                      placeholder="Caption, for example: Green and gold wedding stage"
                      onChange={(e) => updateQueue(q.id, 'caption', e.target.value)}
                    />
                    <input
                      type="text" maxLength={200} value={q.alt} aria-label={`Description for ${q.file.name}`}
                      placeholder="Description of the photo (optional)"
                      onChange={(e) => updateQueue(q.id, 'alt', e.target.value)}
                    />
                  </div>
                  <button
                    type="button" className="adm-icon-btn" onClick={() => removeFromQueue(q.id)}
                    disabled={busy} aria-label={`Remove ${q.file.name}`}
                  >
                    <X size={17} />
                  </button>
                </li>
              ))}
            </ul>

            <div className="adm-upload-row">
              <button type="button" className="btn btn-gold" onClick={upload} disabled={busy}>
                <UploadCloud size={18} aria-hidden="true" />
                {busy ? 'Uploading...' : `Upload ${queue.length} photo${queue.length > 1 ? 's' : ''}`}
              </button>
              {!busy && <button type="button" className="adm-link" onClick={clearQueue}>Clear all</button>}
            </div>
          </>
        )}

        {progress && (
          <div className="adm-progress" role="status">
            <div><span style={{ width: `${(progress.done / progress.total) * 100}%` }} /></div>
            <small>{progress.done} of {progress.total} done</small>
          </div>
        )}

        {msg && <p className={`adm-alert ${msg.type}`} role={msg.type === 'error' ? 'alert' : 'status'}>{msg.text}</p>}
      </section>

      {/* CURRENT PHOTOS */}
      <section className="adm-card" aria-labelledby="gcur-title">
        <h2 id="gcur-title">All photos ({items.length})</h2>

        {usedCategories.length > 1 && (
          <div className="chips adm-chips" role="group" aria-label="Filter by category">
            {['All', ...usedCategories].map((c) => (
              <button
                key={c} type="button" className={`chip ${filter === c ? 'is-active' : ''}`}
                aria-pressed={filter === c} onClick={() => setFilter(c)}
              >
                {c}
              </button>
            ))}
          </div>
        )}

        {loading && <p className="adm-hint">Loading...</p>}
        {!loading && items.length === 0 && <p className="adm-hint">No photos yet. Upload your first photos above.</p>}

        <ul className="adm-gal">
          {shown.map((item) => (
            <li key={item._id} className="adm-gal-card">
              <img src={optimizeImage(item.imageUrl, 400)} alt={item.alt} loading="lazy" />

              {editingId === item._id ? (
                <div className="adm-gal-edit">
                  <input
                    type="text" list="g-cat-list" maxLength={40} aria-label="Category"
                    value={editForm.category} onChange={(e) => setEditForm((f) => ({ ...f, category: e.target.value }))}
                  />
                  <input
                    type="text" maxLength={120} aria-label="Caption"
                    value={editForm.caption} onChange={(e) => setEditForm((f) => ({ ...f, caption: e.target.value }))}
                  />
                  <input
                    type="text" maxLength={200} aria-label="Description"
                    value={editForm.alt} onChange={(e) => setEditForm((f) => ({ ...f, alt: e.target.value }))}
                  />
                  <div className="adm-actions">
                    <button type="button" className="adm-icon-btn" onClick={saveEdit} aria-label="Save changes" title="Save">
                      <Check size={17} />
                    </button>
                    <button type="button" className="adm-icon-btn" onClick={() => setEditingId(null)} aria-label="Cancel" title="Cancel">
                      <X size={17} />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="adm-gal-info">
                  <span className="adm-badge-static">{item.category}</span>
                  <strong>{item.caption}</strong>
                  <div className="adm-actions">
                                        <button
                      type="button" className={`adm-icon-btn adm-star ${item.featured ? 'on' : ''}`}
                      onClick={() => toggleFeatured(item)} aria-pressed={!!item.featured}
                      aria-label={item.featured ? `Remove ${item.caption} from the home page` : `Show ${item.caption} on the home page`}
                      title={item.featured ? 'Shown on the home page' : 'Show on the home page'}
                    >
                      <Star size={17} fill={item.featured ? 'currentColor' : 'none'} />
                    </button>
                    <button type="button" className="adm-icon-btn" onClick={() => startEdit(item)} aria-label={`Edit ${item.caption}`} title="Edit">
                      <Pencil size={17} />
                    </button>
                    <button type="button" className="adm-icon-btn danger" onClick={() => remove(item)} aria-label={`Delete ${item.caption}`} title="Delete">
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}