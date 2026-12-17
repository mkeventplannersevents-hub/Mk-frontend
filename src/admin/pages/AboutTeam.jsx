import { useState } from 'react';
import { Plus, Pencil, Trash2, ArrowLeft, ArrowRight } from 'lucide-react';
import { apiFetch, optimizeImage } from '../../api.js';
import { useAdminAuth } from '../AdminAuth.jsx';

const MAX_MB = 10;
const MAX_MEMBERS = 12;

const emptyForm = () => ({ id: null, name: '', role: '', file: null, imageUrl: '', removeImage: false });

export default function AboutTeam({ team, onChange }) {
  const { logout } = useAdminAuth();
  const [form, setForm] = useState(null); // null means the form is closed
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const handleError = (err) => {
    if (err.status === 401) logout();
    else setError(err.message);
  };

  const setField = (name, value) => setForm((f) => ({ ...f, [name]: value }));

  const startEdit = (m) => {
    setError('');
    setForm({ id: m._id, name: m.name, role: m.role, file: null, imageUrl: m.imageUrl || '', removeImage: false });
  };

  const onPick = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return setError('Please choose a JPG, PNG or WebP image.');
    if (file.size > MAX_MB * 1024 * 1024) return setError(`The image is bigger than ${MAX_MB} MB.`);
    setError('');
    setForm((f) => ({ ...f, file, removeImage: false }));
    return undefined;
  };

  const submit = async () => {
    setError('');
    if (!form.name.trim()) return setError('Please enter the name.');
    if (!form.role.trim()) return setError('Please enter the role.');

    const fd = new FormData();
    fd.append('name', form.name.trim());
    fd.append('role', form.role.trim());
    if (form.file) fd.append('image', form.file);
    if (form.removeImage) fd.append('removeImage', 'true');

    setBusy(true);
    try {
      await apiFetch(form.id ? `/api/admin/about/team/${form.id}` : '/api/admin/about/team', {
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

  const remove = async (m) => {
    if (!window.confirm(`Remove ${m.name} from the team? This cannot be undone.`)) return;
    try {
      await apiFetch(`/api/admin/about/team/${m._id}`, { method: 'DELETE' });
      onChange();
    } catch (err) {
      handleError(err);
    }
  };

  const move = async (i, d) => {
    const j = i + d;
    if (j < 0 || j >= team.length) return;
    const next = [...team];
    [next[i], next[j]] = [next[j], next[i]];
    try {
      await apiFetch('/api/admin/about/team/reorder', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: next.map((m) => m._id) }),
      });
      onChange();
    } catch (err) {
      handleError(err);
    }
  };

  const shownImage = form && !form.removeImage && !form.file && form.imageUrl ? optimizeImage(form.imageUrl, 400) : '';

  return (
    <>
      {error && !form && <p className="adm-alert error" role="alert">{error}</p>}

      {form ? (
        <section className="adm-card" aria-labelledby="tm-form">
          <h2 id="tm-form">{form.id ? 'Edit team member' : 'New team member'}</h2>
          {error && <p className="adm-alert error" role="alert">{error}</p>}

          <div className="adm-two">
            <div className="field">
              <label htmlFor="tm-name">Name <span className="req">*</span></label>
              <input id="tm-name" type="text" maxLength={80} value={form.name} onChange={(e) => setField('name', e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="tm-role">Role <span className="req">*</span></label>
              <input id="tm-role" type="text" maxLength={80} placeholder="For example: Head Chef" value={form.role} onChange={(e) => setField('role', e.target.value)} />
            </div>
          </div>

          <div className="field">
            <span className="adm-label">Photo (optional)</span>
            <input id="tm-file" className="adm-file-input" type="file" accept="image/jpeg,image/png,image/webp" onChange={onPick} />
            <div className="adm-photo-add">
              {shownImage && <img className="adm-theme-preview" src={shownImage} alt="Current photo" />}
              <label htmlFor="tm-file" className="btn btn-outline">
                {form.file ? form.file.name : form.imageUrl && !form.removeImage ? 'Change photo' : 'Choose a photo'}
              </label>
              {form.imageUrl && !form.removeImage && !form.file && (
                <button type="button" className="btn btn-outline" onClick={() => setField('removeImage', true)}>
                  <Trash2 size={16} aria-hidden="true" /> Remove photo
                </button>
              )}
            </div>
            <small className="adm-hint">A square photo of a face works best.</small>
          </div>

          <div className="adm-upload-row">
            <button type="button" className="btn btn-gold" onClick={submit} disabled={busy}>
              {busy ? 'Saving...' : form.id ? 'Save member' : 'Add member'}
            </button>
            <button type="button" className="adm-link" onClick={() => setForm(null)} disabled={busy}>Cancel</button>
          </div>
        </section>
      ) : (
        <section className="adm-card" aria-labelledby="tm-list">
          <h2 id="tm-list">Team ({team.length})</h2>
          <p className="adm-hint">
            The people shown in "The people who make it happen". Up to {MAX_MEMBERS}. Use the arrows to change the order.
          </p>
          <button
            type="button" className="btn btn-gold" disabled={team.length >= MAX_MEMBERS}
            onClick={() => { setError(''); setForm(emptyForm()); }}
          >
            <Plus size={18} aria-hidden="true" /> Add a team member
          </button>

          {team.length === 0 && (
            <p className="adm-hint">No team members yet. The Team section stays hidden on the page until you add someone.</p>
          )}

          <ul className="adm-gal">
            {team.map((m, i) => (
              <li key={m._id} className="adm-gal-card">
                {m.imageUrl ? (
                  <img src={optimizeImage(m.imageUrl, 400)} alt={m.name} loading="lazy" />
                ) : (
                  <span className="adm-post-noimg adm-team-noimg" aria-hidden="true" />
                )}
                <div className="adm-gal-info">
                  <strong>{m.name}</strong>
                  <span className="adm-badge-static">{m.role}</span>
                  <div className="adm-actions">
                    <button type="button" className="adm-icon-btn" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move ${m.name} earlier`}>
                      <ArrowLeft size={17} />
                    </button>
                    <button type="button" className="adm-icon-btn" onClick={() => move(i, 1)} disabled={i === team.length - 1} aria-label={`Move ${m.name} later`}>
                      <ArrowRight size={17} />
                    </button>
                    <button type="button" className="adm-icon-btn" onClick={() => startEdit(m)} aria-label={`Edit ${m.name}`} title="Edit">
                      <Pencil size={17} />
                    </button>
                    <button type="button" className="adm-icon-btn danger" onClick={() => remove(m)} aria-label={`Delete ${m.name}`} title="Delete">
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