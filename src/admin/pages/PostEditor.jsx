import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ImagePlus, Trash2, Heading2, List } from 'lucide-react';
import { apiFetch, optimizeImage } from '../../api.js';
import { useAdminAuth } from '../AdminAuth.jsx';
import PostBody from '../../components/PostBody.jsx';

const EMPTY = { title: '', slug: '', category: '', excerpt: '', body: '' };
const SUGGESTIONS = ['Catering', 'Decoration', 'Washrooms', 'Events', 'Tips'];
const MAX_MB = 10;

const slugify = (s) =>
  s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);

export default function PostEditor() {
  const { id } = useParams();
  const isNew = !id;
  const navigate = useNavigate();
  const { logout } = useAdminAuth();

  const [form, setForm] = useState(EMPTY);
  const [wasPublished, setWasPublished] = useState(false);
  const [slugTouched, setSlugTouched] = useState(false);
  const [existingImage, setExistingImage] = useState('');
  const [removeImage, setRemoveImage] = useState(false);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(!isNew);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const bodyRef = useRef(null);

  const handleError = (err) => {
    if (err.status === 401) logout();
    else setError(err.message);
  };

  // Load the post when editing
  useEffect(() => {
    if (isNew) return;
    apiFetch(`/api/admin/posts/${id}`)
      .then((p) => {
        setForm({ title: p.title, slug: p.slug, category: p.category, excerpt: p.excerpt, body: p.body });
        setWasPublished(p.published);
        setExistingImage(p.imageUrl || '');
        setSlugTouched(true);
      })
      .catch((err) => {
        if (err.status === 401) logout();
        else setError(err.message);
      })
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const filePreview = useMemo(() => (file ? URL.createObjectURL(file) : ''), [file]);
  useEffect(() => () => filePreview && URL.revokeObjectURL(filePreview), [filePreview]);

  const set = (name, value) => setForm((f) => ({ ...f, [name]: value }));

  const onTitle = (value) => {
    setForm((f) => ({ ...f, title: value, slug: slugTouched ? f.slug : slugify(value) }));
  };

  const onFile = (e) => {
    const picked = e.target.files?.[0];
    e.target.value = '';
    if (!picked) return;
    if (!/^image\/(jpeg|png|webp)$/.test(picked.type)) return setError('Please choose a JPG, PNG or WebP image.');
    if (picked.size > MAX_MB * 1024 * 1024) return setError(`The image is bigger than ${MAX_MB} MB.`);
    setError('');
    setFile(picked);
    setRemoveImage(false);
  };

  // Put a formatting snippet where the cursor is
  const insert = (snippet) => {
    const el = bodyRef.current;
    const start = el ? el.selectionStart : form.body.length;
    const end = el ? el.selectionEnd : form.body.length;
    const before = form.body.slice(0, start);
    const after = form.body.slice(end);
    const prefix = before && !before.endsWith('\n\n') ? (before.endsWith('\n') ? '\n' : '\n\n') : '';
    set('body', `${before}${prefix}${snippet}${after}`);
    requestAnimationFrame(() => el?.focus());
  };

  const save = async (publish) => {
    setError('');
    if (!form.title.trim()) return setError('Please enter a title.');
    if (!form.category.trim()) return setError('Please enter a category.');
    if (!form.excerpt.trim()) return setError('Please enter a short summary.');
    if (!form.body.trim()) return setError('Please write the article text.');
    if (form.slug && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(form.slug)) {
      return setError('The web address can only use lowercase letters, numbers and dashes.');
    }

    const fd = new FormData();
    fd.append('title', form.title.trim());
    fd.append('slug', form.slug.trim());
    fd.append('category', form.category.trim());
    fd.append('excerpt', form.excerpt.trim());
    fd.append('body', form.body);
    fd.append('published', String(publish));
    if (file) fd.append('image', file);
    if (removeImage) fd.append('removeImage', 'true');

    setBusy(true);
    try {
      await apiFetch(isNew ? '/api/admin/posts' : `/api/admin/posts/${id}`, {
        method: isNew ? 'POST' : 'PUT',
        body: fd,
      });
      navigate('/admin/blog');
    } catch (err) {
      handleError(err);
      setBusy(false);
    }
  };

  if (loading) return <p className="adm-hint">Loading...</p>;

  const shownImage = file ? filePreview : removeImage ? '' : existingImage ? optimizeImage(existingImage, 700) : '';

  return (
    <>
      <div className="adm-page-head">
        <div>
          <h1>{isNew ? 'New post' : 'Edit post'}</h1>
          <p>Fill in the details, then publish when you are ready.</p>
        </div>
        <Link className="btn btn-outline" to="/admin/blog">
          <ArrowLeft size={16} aria-hidden="true" /> Back to posts
        </Link>
      </div>

      {error && <p className="adm-alert error" role="alert">{error}</p>}

      <div className="adm-card">
        <div className="field">
          <label htmlFor="p-title">Title <span className="req">*</span></label>
          <input id="p-title" type="text" maxLength={150} value={form.title} onChange={(e) => onTitle(e.target.value)} />
        </div>

        <div className="adm-two">
          <div className="field">
            <label htmlFor="p-cat">Category <span className="req">*</span></label>
            <input
              id="p-cat" type="text" list="cat-list" maxLength={40}
              value={form.category} onChange={(e) => set('category', e.target.value)}
            />
            <datalist id="cat-list">
              {SUGGESTIONS.map((s) => <option key={s} value={s} />)}
            </datalist>
          </div>
          <div className="field">
            <label htmlFor="p-slug">Web address</label>
            <input
              id="p-slug" type="text" value={form.slug}
              onChange={(e) => { setSlugTouched(true); set('slug', e.target.value.toLowerCase()); }}
            />
            <small className="adm-hint">yoursite.com/blog/{form.slug || 'your-post'}</small>
          </div>
        </div>

        <div className="field">
          <label htmlFor="p-ex">Short summary <span className="req">*</span></label>
          <textarea id="p-ex" rows="3" maxLength={300} value={form.excerpt} onChange={(e) => set('excerpt', e.target.value)} />
          <small className="adm-hint">{form.excerpt.length} / 300. Shown on the blog page and in Google results.</small>
        </div>

        <div className="field">
          <span className="adm-label">Cover image</span>
          <input id="p-img" className="adm-file-input" type="file" accept="image/jpeg,image/png,image/webp" onChange={onFile} />
          {shownImage ? (
            <div className="adm-cover">
              <img src={shownImage} alt="Cover preview" />
              <div className="adm-cover-actions">
                <label htmlFor="p-img" className="btn btn-outline">Change</label>
                <button
                  type="button" className="btn btn-outline"
                  onClick={() => { setFile(null); setRemoveImage(Boolean(existingImage)); }}
                >
                  <Trash2 size={16} aria-hidden="true" /> Remove
                </button>
              </div>
            </div>
          ) : (
            <label htmlFor="p-img" className="adm-drop">
              <ImagePlus size={30} aria-hidden="true" />
              <strong>Choose a cover image</strong>
              <span>JPG, PNG or WebP, up to {MAX_MB} MB. A wide photo works best.</span>
            </label>
          )}
        </div>
      </div>

      <div className="adm-card">
        <h2>Article text</h2>
        <div className="adm-toolbar">
          <button type="button" onClick={() => insert('## Heading text')}>
            <Heading2 size={17} aria-hidden="true" /> Heading
          </button>
          <button type="button" onClick={() => insert('- First item\n- Second item')}>
            <List size={17} aria-hidden="true" /> Bullet list
          </button>
        </div>
        <textarea
          ref={bodyRef} className="adm-body" rows="16" value={form.body}
          aria-label="Article text" onChange={(e) => set('body', e.target.value)}
          placeholder={'Write your article here.\n\n## Start a heading with two # signs\n\n- Start a list item with a dash\n- Leave a blank line between paragraphs'}
        />
        <p className="adm-hint">
          Start a heading line with <code>##</code> and a list item with <code>-</code>. Leave a blank line
          between paragraphs.
        </p>
      </div>

      <div className="adm-card">
        <h2>Preview</h2>
        <div className="post-body adm-preview">
          {form.body.trim() ? <PostBody text={form.body} /> : <p className="adm-hint">Your article preview appears here.</p>}
        </div>
      </div>

      <div className="adm-save-bar">
        {wasPublished ? (
          <>
            <button type="button" className="btn btn-gold" disabled={busy} onClick={() => save(true)}>
              {busy ? 'Saving...' : 'Update post'}
            </button>
            <button type="button" className="btn btn-outline" disabled={busy} onClick={() => save(false)}>
              Unpublish (save as draft)
            </button>
          </>
        ) : (
          <>
            <button type="button" className="btn btn-gold" disabled={busy} onClick={() => save(true)}>
              {busy ? 'Saving...' : 'Publish'}
            </button>
            <button type="button" className="btn btn-outline" disabled={busy} onClick={() => save(false)}>
              Save as draft
            </button>
          </>
        )}
      </div>
    </>
  );
}