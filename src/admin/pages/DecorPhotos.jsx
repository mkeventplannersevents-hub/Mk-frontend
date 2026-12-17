import { useState } from 'react';
import { UploadCloud, Pencil, Trash2, Check, X } from 'lucide-react';
import { apiFetch, optimizeImage } from '../../api.js';
import { useAdminAuth } from '../AdminAuth.jsx';

const MAX_MB = 10;
const MAX_FILES = 20;
const SUGGESTED = ['Stage', 'Entrance', 'Tables', 'Floral', 'Lighting'];

// "gold-stage_01.jpg" becomes "gold stage 01"
const nameToCaption = (name) => name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim().slice(0, 120);

export default function DecorPhotos({ photos, onChange }) {
  const { logout } = useAdminAuth();
  const [category, setCategory] = useState('');
  const [files, setFiles] = useState([]);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(null);
  const [msg, setMsg] = useState(null); // { type, text }
  const [filter, setFilter] = useState('All');
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ category: '', caption: '' });

  const handleError = (err) => {
    if (err.status === 401) logout();
    else setMsg({ type: 'error', text: err.message });
  };

  const used = [...new Set(photos.map((p) => p.category))];
  const suggestions = [...new Set([...SUGGESTED, ...used])];
  const shown = filter === 'All' || !used.includes(filter) ? photos : photos.filter((p) => p.category === filter);

  const pick = (e) => {
    const chosen = Array.from(e.target.files || []);
    e.target.value = '';
    const problems = [];
    const ok = chosen.filter((f) => {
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
    const merged = [...files, ...ok].slice(0, MAX_FILES);
    if (files.length + ok.length > MAX_FILES) problems.push(`Up to ${MAX_FILES} photos at a time.`);
    setFiles(merged);
    setMsg(problems.length ? { type: 'warn', text: problems.join(' · ') } : null);
  };

  const upload = async () => {
    setMsg(null);
    if (!category.trim()) return setMsg({ type: 'error', text: 'Please choose or type a category first.' });

    setBusy(true);
    setProgress({ done: 0, total: files.length });
    const failed = [];
    let done = 0;
    let lastError = '';

    for (const file of files) {
      try {
        const fd = new FormData();
        fd.append('image', file);
        fd.append('category', category.trim());
        fd.append('caption', nameToCaption(file.name) || 'Decoration');
        await apiFetch('/api/admin/decoration/photos', { method: 'POST', body: fd });
        done += 1;
      } catch (err) {
        if (err.status === 401) {
          logout();
          return undefined;
        }
        failed.push(file);
        lastError = err.message;
      }
      setProgress({ done: done + failed.length, total: files.length });
    }

    setFiles(failed);
    setBusy(false);
    setProgress(null);
    onChange();
    setMsg(
      failed.length === 0
        ? { type: 'ok', text: `${done} photo(s) uploaded. You can edit the captions below.` }
        : { type: 'error', text: `${done} uploaded, ${failed.length} failed: ${lastError}. The failed photos are still selected, so you can try again.` }
    );
    return undefined;
  };

  const startEdit = (p) => {
    setEditingId(p._id);
    setEditForm({ category: p.category, caption: p.caption });
    setMsg(null);
  };

  const saveEdit = async () => {
    try {
      await apiFetch(`/api/admin/decoration/photos/${editingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editForm),
      });
      setEditingId(null);
      onChange();
    } catch (err) {
      handleError(err);
    }
  };

  const remove = async (p) => {
    if (!window.confirm(`Delete "${p.caption}"? This cannot be undone.`)) return;
    try {
      await apiFetch(`/api/admin/decoration/photos/${p._id}`, { method: 'DELETE' });
      onChange();
    } catch (err) {
      handleError(err);
    }
  };

  return (
    <>
      <section className="adm-card" aria-labelledby="ph-up">
        <h2 id="ph-up">Upload photos</h2>
        <div className="field">
          <label htmlFor="ph-cat">Category for these photos <span className="req">*</span></label>
          <input
            id="ph-cat" type="text" list="ph-cat-list" maxLength={40} placeholder="Choose or type a category"
            value={category} onChange={(e) => setCategory(e.target.value)}
          />
          <datalist id="ph-cat-list">{suggestions.map((c) => <option key={c} value={c} />)}</datalist>
          <small className="adm-hint">Categories become filter buttons on the page. The caption starts as the file name, and you can edit it after uploading.</small>
        </div>

        <input id="ph-files" className="adm-file-input" type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={pick} />
        <label htmlFor="ph-files" className="adm-drop">
          <UploadCloud size={32} aria-hidden="true" />
          <strong>Click to choose photos</strong>
          <span>JPG, PNG or WebP, up to {MAX_MB} MB each, {MAX_FILES} at a time</span>
        </label>

        {files.length > 0 && (
          <div className="adm-upload-row">
            <button type="button" className="btn btn-gold" onClick={upload} disabled={busy}>
              <UploadCloud size={18} aria-hidden="true" /> {busy ? 'Uploading...' : `Upload ${files.length} photo${files.length > 1 ? 's' : ''}`}
            </button>
            {!busy && <button type="button" className="adm-link" onClick={() => setFiles([])}>Clear selection</button>}
          </div>
        )}

        {progress && (
          <div className="adm-progress" role="status">
            <div><span style={{ width: `${(progress.done / progress.total) * 100}%` }} /></div>
            <small>{progress.done} of {progress.total} done</small>
          </div>
        )}
        {msg && <p className={`adm-alert ${msg.type}`} role={msg.type === 'error' ? 'alert' : 'status'}>{msg.text}</p>}
      </section>

      <section className="adm-card" aria-labelledby="ph-list">
        <h2 id="ph-list">All photos ({photos.length})</h2>

        {used.length > 1 && (
          <div className="chips adm-chips" role="group" aria-label="Filter by category">
            {['All', ...used].map((c) => (
              <button key={c} type="button" className={`chip ${filter === c ? 'is-active' : ''}`} aria-pressed={filter === c} onClick={() => setFilter(c)}>
                {c}
              </button>
            ))}
          </div>
        )}

        {photos.length === 0 && <p className="adm-hint">No photos yet.</p>}

        <ul className="adm-gal">
          {shown.map((p) => (
            <li key={p._id} className="adm-gal-card">
              <img src={optimizeImage(p.imageUrl, 400)} alt={p.alt || p.caption} loading="lazy" />
              {editingId === p._id ? (
                <div className="adm-gal-edit">
                  <input type="text" list="ph-cat-list" maxLength={40} aria-label="Category" value={editForm.category} onChange={(e) => setEditForm((f) => ({ ...f, category: e.target.value }))} />
                  <input type="text" maxLength={120} aria-label="Caption" value={editForm.caption} onChange={(e) => setEditForm((f) => ({ ...f, caption: e.target.value }))} />
                  <div className="adm-actions">
                    <button type="button" className="adm-icon-btn" onClick={saveEdit} aria-label="Save changes" title="Save"><Check size={17} /></button>
                    <button type="button" className="adm-icon-btn" onClick={() => setEditingId(null)} aria-label="Cancel" title="Cancel"><X size={17} /></button>
                  </div>
                </div>
              ) : (
                <div className="adm-gal-info">
                  <span className="adm-badge-static">{p.category}</span>
                  <strong>{p.caption}</strong>
                  <div className="adm-actions">
                    <button type="button" className="adm-icon-btn" onClick={() => startEdit(p)} aria-label={`Edit ${p.caption}`} title="Edit"><Pencil size={17} /></button>
                    <button type="button" className="adm-icon-btn danger" onClick={() => remove(p)} aria-label={`Delete ${p.caption}`} title="Delete"><Trash2 size={17} /></button>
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