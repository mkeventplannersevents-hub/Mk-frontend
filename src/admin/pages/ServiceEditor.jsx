import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import {
  ArrowUp, ArrowDown, Plus, Trash2, ImagePlus, ExternalLink, Heading2, List, Save,
} from 'lucide-react';
import { apiFetch, optimizeImage } from '../../api.js';
import { useAdminAuth } from '../AdminAuth.jsx';
import { SERVICE_META, SERVICE_DEFAULTS } from '../../data/serviceDefaults.js';

const MAX_MB = 10;
const LIMITS = { offerings: 12, points: 10, faqs: 12, photos: 12 };

const imageProblem = (file) => {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return 'Please choose a JPG, PNG or WebP image.';
  if (file.size > MAX_MB * 1024 * 1024) return `The image is bigger than ${MAX_MB} MB.`;
  return '';
};

const fromDoc = (d) => ({
  title: d.title || '',
  intro: d.intro || '',
  overview: d.overview || '',
  offeringsHeading: d.offeringsHeading || 'What we offer',
  offerings: d.offerings || [],
  points: d.points || [],
  faqs: d.faqs || [],
  published: Boolean(d.published),
});

function RowButtons({ index, count, label, onMove, onRemove }) {
  return (
    <div className="adm-row-actions">
      <button
        type="button" className="adm-icon-btn" onClick={() => onMove(-1)} disabled={index === 0}
        aria-label={`Move ${label} up`}
      >
        <ArrowUp size={16} />
      </button>
      <button
        type="button" className="adm-icon-btn" onClick={() => onMove(1)} disabled={index === count - 1}
        aria-label={`Move ${label} down`}
      >
        <ArrowDown size={16} />
      </button>
      <button type="button" className="adm-icon-btn danger" onClick={onRemove} aria-label={`Delete ${label}`}>
        <Trash2 size={16} />
      </button>
    </div>
  );
}

function Editor({ serviceKey }) {
  const meta = SERVICE_META[serviceKey];
  const { logout } = useAdminAuth();

  const [form, setForm] = useState(null);
  const [isNew, setIsNew] = useState(false);
  const [cover, setCover] = useState('');
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');

  const [photoFile, setPhotoFile] = useState(null);
  const [photoCaption, setPhotoCaption] = useState('');
  const [photoAlt, setPhotoAlt] = useState('');
  const overviewRef = useRef(null);

  const handleError = (err) => {
    if (err.status === 401) logout();
    else setError(err.message);
  };

  // Load the page (or start from the starter text if it was never saved)
  useEffect(() => {
    let alive = true;
    apiFetch(`/api/admin/services/${serviceKey}`)
      .then((d) => {
        if (!alive) return;
        setForm(fromDoc(d));
        setCover(d.coverUrl || '');
        setPhotos(d.photos || []);
      })
      .catch((err) => {
        if (!alive) return;
        if (err.status === 404) {
          setForm({ ...SERVICE_DEFAULTS[serviceKey], published: false });
          setIsNew(true);
        } else if (err.status === 401) logout();
        else setError(err.message);
      })
      .finally(() => alive && setLoading(false));
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serviceKey]);

  /* ---------- form helpers ---------- */
  const setField = (name, value) => setForm((f) => ({ ...f, [name]: value }));
  const setList = (name, fn) => setForm((f) => ({ ...f, [name]: fn(f[name]) }));
  const updateAt = (name, i, patch) =>
    setList(name, (l) => l.map((x, k) => (k !== i ? x : typeof x === 'string' ? patch : { ...x, ...patch })));
  const addTo = (name, item) => setList(name, (l) => [...l, item]);
  const removeAt = (name, i) => setList(name, (l) => l.filter((_, k) => k !== i));
  const moveAt = (name, i, d) =>
    setList(name, (l) => {
      const j = i + d;
      if (j < 0 || j >= l.length) return l;
      const next = [...l];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });

  // Put a formatting snippet where the cursor is
  const insert = (snippet) => {
    const el = overviewRef.current;
    const text = form.overview;
    const start = el ? el.selectionStart : text.length;
    const end = el ? el.selectionEnd : text.length;
    const before = text.slice(0, start);
    const after = text.slice(end);
    const prefix = before && !before.endsWith('\n\n') ? (before.endsWith('\n') ? '\n' : '\n\n') : '';
    setField('overview', `${before}${prefix}${snippet}${after}`);
    requestAnimationFrame(() => el?.focus());
  };

  /* ---------- saving ---------- */
  const saveContent = async () => {
    const doc = await apiFetch(`/api/admin/services/${serviceKey}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    setForm(fromDoc(doc));
    setIsNew(false);
    return doc;
  };

  const save = async () => {
    setError('');
    setMsg('');
    if (!form.title.trim()) return setError('Please enter a page title.');
    setSaving(true);
    try {
      const doc = await saveContent();
      setMsg(doc.published ? 'Saved. The page is live on your website.' : 'Saved as a draft. The page is hidden from visitors.');
    } catch (err) {
      handleError(err);
    } finally {
      setSaving(false);
    }
    return undefined;
  };

  // If the page was never saved, save the starter text first so it is not lost
  const ensureSaved = async () => {
    if (!isNew) return;
    if (!form.title.trim()) throw new Error('Please enter a page title first.');
    await saveContent();
  };

  /* ---------- main image ---------- */
  const uploadCover = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const problem = imageProblem(file);
    if (problem) return setError(problem);

    setError('');
    setMsg('');
    setBusy(true);
    try {
      await ensureSaved();
      const fd = new FormData();
      fd.append('image', file);
      const r = await apiFetch(`/api/admin/services/${serviceKey}/cover`, { method: 'POST', body: fd });
      setCover(r.coverUrl);
    } catch (err) {
      handleError(err);
    } finally {
      setBusy(false);
    }
    return undefined;
  };

  const removeCover = async () => {
    if (!window.confirm('Remove the main image?')) return;
    setBusy(true);
    try {
      await apiFetch(`/api/admin/services/${serviceKey}/cover`, { method: 'DELETE' });
      setCover('');
    } catch (err) {
      handleError(err);
    } finally {
      setBusy(false);
    }
  };

  /* ---------- photos ---------- */
  const onPhotoPick = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const problem = imageProblem(file);
    if (problem) return setError(problem);
    setError('');
    setPhotoFile(file);
    return undefined;
  };

  const addPhoto = async () => {
    setError('');
    setMsg('');
    if (!photoFile) return setError('Please choose a photo.');
    if (!photoCaption.trim()) return setError('Please write a caption for the photo.');

    setBusy(true);
    try {
      await ensureSaved();
      const fd = new FormData();
      fd.append('image', photoFile);
      fd.append('caption', photoCaption.trim());
      fd.append('alt', photoAlt.trim());
      const updated = await apiFetch(`/api/admin/services/${serviceKey}/photos`, { method: 'POST', body: fd });
      setPhotos(updated);
      setPhotoFile(null);
      setPhotoCaption('');
      setPhotoAlt('');
    } catch (err) {
      handleError(err);
    } finally {
      setBusy(false);
    }
    return undefined;
  };

  const removePhoto = async (photo) => {
    if (!window.confirm(`Delete "${photo.caption}"? This cannot be undone.`)) return;
    try {
      await apiFetch(`/api/admin/services/${serviceKey}/photos/${photo._id}`, { method: 'DELETE' });
      setPhotos((l) => l.filter((p) => p._id !== photo._id));
    } catch (err) {
      handleError(err);
    }
  };

  /* ---------- screen ---------- */
  if (loading) return <p className="adm-hint">Loading...</p>;
  if (!form) return <p className="adm-alert error" role="alert">{error || 'Could not load this page.'}</p>;

  return (
    <>
      <div className="adm-page-head">
        <div>
          <h1>{meta.label} page</h1>
          <p>Edit what visitors see on your {meta.label.toLowerCase()} page.</p>
        </div>
        {form.published && !isNew && (
          <Link className="btn btn-outline" to={`/services/${serviceKey}`} target="_blank">
            <ExternalLink size={16} aria-hidden="true" /> View page
          </Link>
        )}
      </div>

      {error && <p className="adm-alert error" role="alert">{error}</p>}

      {/* PAGE DETAILS */}
      <section className="adm-card" aria-labelledby="sv-basic">
        <h2 id="sv-basic">Page details</h2>

        <label className="adm-check">
          <input type="checkbox" checked={form.published} onChange={(e) => setField('published', e.target.checked)} />
          <span>
            <strong>Show this page on the website</strong>
            <small>Untick to keep it hidden while you work on it.</small>
          </span>
        </label>

        <div className="field">
          <label htmlFor="sv-title">Page title <span className="req">*</span></label>
          <input id="sv-title" type="text" maxLength={80} value={form.title} onChange={(e) => setField('title', e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="sv-intro">Short introduction</label>
          <textarea id="sv-intro" rows="3" maxLength={300} value={form.intro} onChange={(e) => setField('intro', e.target.value)} />
          <small className="adm-hint">{form.intro.length} / 300. Shown under the title and in Google results.</small>
        </div>
      </section>

      {/* MAIN IMAGE */}
      <section className="adm-card" aria-labelledby="sv-cover">
        <h2 id="sv-cover">Main image</h2>
        <p className="adm-hint">Shown next to the main text. A tall or square photo works best.</p>
        <input
          id="sv-cover-file" className="adm-file-input" type="file" accept="image/jpeg,image/png,image/webp"
          onChange={uploadCover} disabled={busy}
        />
        {cover ? (
          <div className="adm-cover">
            <img src={optimizeImage(cover, 700)} alt="Main image preview" />
            <div className="adm-cover-actions">
              <label htmlFor="sv-cover-file" className="btn btn-outline">{busy ? 'Uploading...' : 'Change'}</label>
              <button type="button" className="btn btn-outline" onClick={removeCover} disabled={busy}>
                <Trash2 size={16} aria-hidden="true" /> Remove
              </button>
            </div>
          </div>
        ) : (
          <label htmlFor="sv-cover-file" className="adm-drop">
            <ImagePlus size={30} aria-hidden="true" />
            <strong>{busy ? 'Uploading...' : 'Choose a main image'}</strong>
            <span>JPG, PNG or WebP, up to {MAX_MB} MB.</span>
          </label>
        )}
      </section>

      {/* MAIN TEXT */}
      <section className="adm-card" aria-labelledby="sv-text">
        <h2 id="sv-text">Main text</h2>
        <div className="adm-toolbar">
          <button type="button" onClick={() => insert('## Heading text')}>
            <Heading2 size={17} aria-hidden="true" /> Heading
          </button>
          <button type="button" onClick={() => insert('- First item\n- Second item')}>
            <List size={17} aria-hidden="true" /> Bullet list
          </button>
        </div>
        <textarea
          ref={overviewRef} className="adm-body" rows="12" value={form.overview}
          aria-label="Main text" onChange={(e) => setField('overview', e.target.value)}
        />
        <p className="adm-hint">
          Start a heading line with <code>##</code> and a list item with <code>-</code>. Leave a blank line
          between paragraphs.
        </p>
      </section>

      {/* SERVICE CARDS */}
      <section className="adm-card" aria-labelledby="sv-off">
        <h2 id="sv-off">Service cards</h2>
        <p className="adm-hint">Short cards that describe what you offer, for example the types of events.</p>
        <div className="field">
          <label htmlFor="sv-off-head">Section heading</label>
          <input id="sv-off-head" type="text" maxLength={80} value={form.offeringsHeading} onChange={(e) => setField('offeringsHeading', e.target.value)} />
        </div>
        <ul className="adm-rows">
          {form.offerings.map((o, i) => (
            <li className="adm-row" key={i}>
              <div className="adm-row-fields">
                <input
                  type="text" maxLength={80} value={o.title} placeholder="Title, for example: Weddings"
                  aria-label={`Card ${i + 1} title`} onChange={(e) => updateAt('offerings', i, { title: e.target.value })}
                />
                <textarea
                  rows="2" maxLength={400} value={o.text} placeholder="A short description"
                  aria-label={`Card ${i + 1} description`} onChange={(e) => updateAt('offerings', i, { text: e.target.value })}
                />
              </div>
              <RowButtons
                index={i} count={form.offerings.length} label={`card ${i + 1}`}
                onMove={(d) => moveAt('offerings', i, d)} onRemove={() => removeAt('offerings', i)}
              />
            </li>
          ))}
        </ul>
        <button
          type="button" className="btn btn-outline" disabled={form.offerings.length >= LIMITS.offerings}
          onClick={() => addTo('offerings', { title: '', text: '' })}
        >
          <Plus size={16} aria-hidden="true" /> Add a card
        </button>
      </section>

      {/* WHY CHOOSE US */}
      <section className="adm-card" aria-labelledby="sv-pts">
        <h2 id="sv-pts">Why choose us points</h2>
        <p className="adm-hint">Short points, one per line, shown with check marks on a green background.</p>
        <ul className="adm-rows">
          {form.points.map((p, i) => (
            <li className="adm-row" key={i}>
              <div className="adm-row-fields">
                <input
                  type="text" maxLength={150} value={p} aria-label={`Point ${i + 1}`}
                  onChange={(e) => updateAt('points', i, e.target.value)}
                />
              </div>
              <RowButtons
                index={i} count={form.points.length} label={`point ${i + 1}`}
                onMove={(d) => moveAt('points', i, d)} onRemove={() => removeAt('points', i)}
              />
            </li>
          ))}
        </ul>
        <button
          type="button" className="btn btn-outline" disabled={form.points.length >= LIMITS.points}
          onClick={() => addTo('points', '')}
        >
          <Plus size={16} aria-hidden="true" /> Add a point
        </button>
      </section>

      {/* FAQ */}
      <section className="adm-card" aria-labelledby="sv-faq">
        <h2 id="sv-faq">Frequently asked questions</h2>
        <p className="adm-hint">Answer the questions your customers ask most. Do not put prices here.</p>
        <ul className="adm-rows">
          {form.faqs.map((f, i) => (
            <li className="adm-row" key={i}>
              <div className="adm-row-fields">
                <input
                  type="text" maxLength={200} value={f.question} placeholder="Question"
                  aria-label={`Question ${i + 1}`} onChange={(e) => updateAt('faqs', i, { question: e.target.value })}
                />
                <textarea
                  rows="3" maxLength={1000} value={f.answer} placeholder="Answer"
                  aria-label={`Answer ${i + 1}`} onChange={(e) => updateAt('faqs', i, { answer: e.target.value })}
                />
              </div>
              <RowButtons
                index={i} count={form.faqs.length} label={`question ${i + 1}`}
                onMove={(d) => moveAt('faqs', i, d)} onRemove={() => removeAt('faqs', i)}
              />
            </li>
          ))}
        </ul>
        <button
          type="button" className="btn btn-outline" disabled={form.faqs.length >= LIMITS.faqs}
          onClick={() => addTo('faqs', { question: '', answer: '' })}
        >
          <Plus size={16} aria-hidden="true" /> Add a question
        </button>
      </section>

      {/* PHOTOS */}
      <section className="adm-card" aria-labelledby="sv-photos">
        <h2 id="sv-photos">Photos</h2>
        <p className="adm-hint">Up to {LIMITS.photos} photos, shown in a gallery on the page. Photos are saved as soon as you add them.</p>

        {photos.length > 0 && (
          <ul className="adm-gal">
            {photos.map((p) => (
              <li key={p._id} className="adm-gal-card">
                <img src={optimizeImage(p.imageUrl, 400)} alt={p.alt || p.caption} loading="lazy" />
                <div className="adm-gal-info">
                  <strong>{p.caption}</strong>
                  <div className="adm-actions">
                    <button
                      type="button" className="adm-icon-btn danger" onClick={() => removePhoto(p)}
                      aria-label={`Delete ${p.caption}`} title="Delete"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}

        {photos.length < LIMITS.photos && (
          <div className="adm-photo-add">
            <input
              id="sv-photo-file" className="adm-file-input" type="file"
              accept="image/jpeg,image/png,image/webp" onChange={onPhotoPick}
            />
            <label htmlFor="sv-photo-file" className="btn btn-outline">
              <ImagePlus size={16} aria-hidden="true" /> {photoFile ? photoFile.name : 'Choose a photo'}
            </label>
            <input
              type="text" maxLength={120} value={photoCaption} aria-label="Photo caption"
              placeholder="Caption, for example: Green and gold wedding stage"
              onChange={(e) => setPhotoCaption(e.target.value)}
            />
            <input
              type="text" maxLength={200} value={photoAlt} aria-label="Photo description"
              placeholder="Description for Google (optional)"
              onChange={(e) => setPhotoAlt(e.target.value)}
            />
            <button type="button" className="btn btn-gold" onClick={addPhoto} disabled={busy}>
              <Plus size={16} aria-hidden="true" /> {busy ? 'Uploading...' : 'Add photo'}
            </button>
          </div>
        )}
      </section>

      <div className="adm-save-bar">
        <button type="button" className="btn btn-gold" onClick={save} disabled={saving || busy}>
          <Save size={18} aria-hidden="true" /> {saving ? 'Saving...' : 'Save changes'}
        </button>
        {msg && <span className="adm-saved" role="status">{msg}</span>}
      </div>
    </>
  );
}

// Reloads the editor when you switch between pages in the sidebar
export default function ServiceEditor() {
  const { key } = useParams();
  if (!Object.hasOwn(SERVICE_META, key)) return <Navigate to="/admin" replace />;
  return <Editor key={key} serviceKey={key} />;
}