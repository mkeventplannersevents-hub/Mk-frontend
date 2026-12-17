import { useState } from 'react';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import { apiFetch, optimizeImage } from '../../api.js';
import { useAdminAuth } from '../AdminAuth.jsx';

const MAX_MB = 10;
const MAX_THEMES = 9;

const emptyForm = () => ({ id: null, name: '', description: '', colors: [], file: null, imageUrl: '' });

export default function DecorThemes({ themes, onChange }) {
  const { logout } = useAdminAuth();
  const [form, setForm] = useState(null); // null means the form is closed
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const handleError = (err) => {
    if (err.status === 401) logout();
    else setError(err.message);
  };

  const startEdit = (t) => {
    setError('');
    setForm({
      id: t._id, name: t.name, description: t.description || '', colors: [...(t.colors || [])], file: null, imageUrl: t.imageUrl,
    });
  };

  const setField = (name, value) => setForm((f) => ({ ...f, [name]: value }));
  const setColor = (i, value) => setForm((f) => ({ ...f, colors: f.colors.map((c, k) => (k === i ? value : c)) }));
  const addColor = () => setForm((f) => ({ ...f, colors: [...f.colors, '#c9a24b'] }));
  const removeColor = (i) => setForm((f) => ({ ...f, colors: f.colors.filter((_, k) => k !== i) }));

  const onPick = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return setError('Please choose a JPG, PNG or WebP image.');
    if (file.size > MAX_MB * 1024 * 1024) return setError(`The image is bigger than ${MAX_MB} MB.`);
    setError('');
    setField('file', file);
    return undefined;
  };

  const submit = async () => {
    setError('');
    if (!form.name.trim()) return setError('Please enter a theme name.');
    if (!form.id && !form.file) return setError('Please choose an image for the theme.');

    const fd = new FormData();
    fd.append('name', form.name.trim());
    fd.append('description', form.description.trim());
    fd.append('colors', JSON.stringify(form.colors));
    if (form.file) fd.append('image', form.file);

    setBusy(true);
    try {
      await apiFetch(form.id ? `/api/admin/decoration/themes/${form.id}` : '/api/admin/decoration/themes', {
        method: form.id ? 'PUT' : 'POST',
        body: fd,
      });
      setForm(null);
      onChange();
    } catch (err) {
      handleError(err);
    } finally {
      setBusy(false);
    }
    return undefined;
  };

  const remove = async (t) => {
    if (!window.confirm(`Delete the theme "${t.name}"? This cannot be undone.`)) return;
    try {
      await apiFetch(`/api/admin/decoration/themes/${t._id}`, { method: 'DELETE' });
      onChange();
    } catch (err) {
      handleError(err);
    }
  };

  return (
    <>
      {error && !form && <p className="adm-alert error" role="alert">{error}</p>}

      {form ? (
        <section className="adm-card" aria-labelledby="th-form">
          <h2 id="th-form">{form.id ? 'Edit theme' : 'New theme'}</h2>
          {error && <p className="adm-alert error" role="alert">{error}</p>}

          <div className="field">
            <label htmlFor="th-name">Theme name <span className="req">*</span></label>
            <input id="th-name" type="text" maxLength={80} value={form.name} onChange={(e) => setField('name', e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="th-desc">Description</label>
            <textarea id="th-desc" rows="3" maxLength={400} value={form.description} onChange={(e) => setField('description', e.target.value)} />
          </div>

          <div className="field">
            <span className="adm-label">Theme colors (up to 5)</span>
            <div className="adm-colors">
              {form.colors.map((c, i) => (
                <span className="adm-color" key={i}>
                  <input type="color" value={c} aria-label={`Color ${i + 1}`} onChange={(e) => setColor(i, e.target.value)} />
                  <button type="button" onClick={() => removeColor(i)} aria-label={`Remove color ${i + 1}`}>
                    <X size={14} />
                  </button>
                </span>
              ))}
              {form.colors.length < 5 && (
                <button type="button" className="btn btn-outline" onClick={addColor}>
                  <Plus size={16} aria-hidden="true" /> Add color
                </button>
              )}
            </div>
          </div>

          <div className="field">
            <span className="adm-label">Image {!form.id && <span className="req">*</span>}</span>
            <input id="th-file" className="adm-file-input" type="file" accept="image/jpeg,image/png,image/webp" onChange={onPick} />
            <div className="adm-photo-add">
              {form.imageUrl && !form.file && (
                <img className="adm-theme-preview" src={optimizeImage(form.imageUrl, 400)} alt="Current theme" />
              )}
              <label htmlFor="th-file" className="btn btn-outline">
                {form.file ? form.file.name : form.id ? 'Change image' : 'Choose an image'}
              </label>
            </div>
          </div>

          <div className="adm-upload-row">
            <button type="button" className="btn btn-gold" onClick={submit} disabled={busy}>
              {busy ? 'Saving...' : form.id ? 'Save theme' : 'Add theme'}
            </button>
            <button type="button" className="adm-link" onClick={() => setForm(null)} disabled={busy}>Cancel</button>
          </div>
        </section>
      ) : (
        <section className="adm-card" aria-labelledby="th-list">
          <h2 id="th-list">Themes ({themes.length})</h2>
          <p className="adm-hint">
            Each theme is a card with a photo, a short description and its color palette. Up to {MAX_THEMES} themes.
          </p>
          <button
            type="button" className="btn btn-gold" disabled={themes.length >= MAX_THEMES}
            onClick={() => { setError(''); setForm(emptyForm()); }}
          >
            <Plus size={18} aria-hidden="true" /> Add a theme
          </button>

          {themes.length === 0 && <p className="adm-hint">No themes yet.</p>}

          <ul className="adm-gal">
            {themes.map((t) => (
              <li key={t._id} className="adm-gal-card">
                <img src={optimizeImage(t.imageUrl, 400)} alt={t.name} loading="lazy" />
                <div className="adm-gal-info">
                  <strong>{t.name}</strong>
                  {t.colors?.length > 0 && (
                    <span className="adm-swatches" aria-hidden="true">
                      {t.colors.map((c) => <i key={c} style={{ background: c }} />)}
                    </span>
                  )}
                  <div className="adm-actions">
                    <button type="button" className="adm-icon-btn" onClick={() => startEdit(t)} aria-label={`Edit ${t.name}`} title="Edit">
                      <Pencil size={17} />
                    </button>
                    <button type="button" className="adm-icon-btn danger" onClick={() => remove(t)} aria-label={`Delete ${t.name}`} title="Delete">
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}