import { useState } from 'react';
import { ImagePlus, Trash2, Save } from 'lucide-react';
import { apiFetch, optimizeImage } from '../../api.js';
import { useAdminAuth } from '../AdminAuth.jsx';
import ListEditor from '../../components/ListEditor.jsx';
import { DECORATION_DEFAULTS } from '../../data/decorationDefaults.js';

const MAX_MB = 10;

const imageProblem = (file) => {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return 'Please choose a JPG, PNG or WebP image.';
  if (file.size > MAX_MB * 1024 * 1024) return `The image is bigger than ${MAX_MB} MB.`;
  return '';
};

const fromPage = (p) => ({
  title: p.title || '',
  tagline: p.tagline || '',
  intro: p.intro || '',
  marqueeText: (p.marquee || []).join(', '),
  overviewHeading: p.overviewHeading || '',
  overview: p.overview || '',
  highlights: p.highlights || [],
  steps: p.steps || [],
  faqs: p.faqs || [],
  beforeAfterCaption: p.beforeAfterCaption || '',
  published: Boolean(p.published),
});

function ImageSlot({ id, title, hint, url, busy, onPick, onRemove }) {
  return (
    <div className="adm-slot">
      <h3>{title}</h3>
      <p className="adm-hint">{hint}</p>
      <input
        id={`slot-${id}`} className="adm-file-input" type="file" accept="image/jpeg,image/png,image/webp"
        onChange={(e) => onPick(id, e)} disabled={busy}
      />
      {url ? (
        <div className="adm-slot-media">
          <img src={optimizeImage(url, 500)} alt={`${title} preview`} />
          <div className="adm-cover-actions">
            <label htmlFor={`slot-${id}`} className="btn btn-outline">Change</label>
            <button type="button" className="btn btn-outline" onClick={() => onRemove(id)} disabled={busy}>
              <Trash2 size={16} aria-hidden="true" /> Remove
            </button>
          </div>
        </div>
      ) : (
        <label htmlFor={`slot-${id}`} className="adm-drop">
          <ImagePlus size={28} aria-hidden="true" />
          <strong>{busy ? 'Uploading...' : 'Choose an image'}</strong>
        </label>
      )}
    </div>
  );
}

export default function DecorContent({ page, onSaved }) {
  const { logout } = useAdminAuth();
  const [isNew, setIsNew] = useState(!page);
  const [form, setForm] = useState(() => fromPage(page || DECORATION_DEFAULTS));
  const [images, setImages] = useState({
    hero: page?.heroUrl || '',
    before: page?.beforeUrl || '',
    after: page?.afterUrl || '',
  });
  const [saving, setSaving] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');

  const handleError = (err) => {
    if (err.status === 401) logout();
    else setError(err.message);
  };

  const setField = (name, value) => setForm((f) => ({ ...f, [name]: value }));

  const saveContent = async () => {
    const body = {
      ...form,
      marquee: form.marqueeText.split(',').map((w) => w.trim()).filter(Boolean),
    };
    const doc = await apiFetch('/api/admin/decoration', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    setForm(fromPage(doc));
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
      onSaved();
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

  const pickImage = async (slot, e) => {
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
      const r = await apiFetch(`/api/admin/decoration/image/${slot}`, { method: 'POST', body: fd });
      setImages((im) => ({ ...im, [slot]: r.url }));
      onSaved();
    } catch (err) {
      handleError(err);
    } finally {
      setBusy(false);
    }
    return undefined;
  };

  const removeImage = async (slot) => {
    if (!window.confirm('Remove this image?')) return;
    setBusy(true);
    try {
      await apiFetch(`/api/admin/decoration/image/${slot}`, { method: 'DELETE' });
      setImages((im) => ({ ...im, [slot]: '' }));
      onSaved();
    } catch (err) {
      handleError(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      {error && <p className="adm-alert error" role="alert">{error}</p>}

      <section className="adm-card" aria-labelledby="dc-basic">
        <h2 id="dc-basic">Page details</h2>

        <label className="adm-check">
          <input type="checkbox" checked={form.published} onChange={(e) => setField('published', e.target.checked)} />
          <span>
            <strong>Show this page on the website</strong>
            <small>Untick to keep it hidden while you work on it.</small>
          </span>
        </label>

        <div className="field">
          <label htmlFor="dc-title">Page title <span className="req">*</span></label>
          <input id="dc-title" type="text" maxLength={80} value={form.title} onChange={(e) => setField('title', e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="dc-tag">Tagline</label>
          <input id="dc-tag" type="text" maxLength={120} value={form.tagline} onChange={(e) => setField('tagline', e.target.value)} />
          <small className="adm-hint">The golden line under the title.</small>
        </div>
        <div className="field">
          <label htmlFor="dc-intro">Short introduction</label>
          <textarea id="dc-intro" rows="3" maxLength={300} value={form.intro} onChange={(e) => setField('intro', e.target.value)} />
          <small className="adm-hint">{form.intro.length} / 300. Shown in the top section and in Google results.</small>
        </div>
        <div className="field">
          <label htmlFor="dc-marquee">Scrolling keywords</label>
          <input id="dc-marquee" type="text" value={form.marqueeText} onChange={(e) => setField('marqueeText', e.target.value)} />
          <small className="adm-hint">Separate with commas, up to 12. They scroll across the page like a ticker.</small>
        </div>
      </section>

      <section className="adm-card" aria-labelledby="dc-images">
        <h2 id="dc-images">Main images</h2>
        <p className="adm-hint">Images are saved as soon as you choose them.</p>
        <div className="adm-slots">
          <ImageSlot
            id="hero" title="Top banner" hint="A wide, bright photo. It fills the top of the page."
            url={images.hero} busy={busy} onPick={pickImage} onRemove={removeImage}
          />
          <ImageSlot
            id="before" title="Before photo" hint="The empty or plain venue."
            url={images.before} busy={busy} onPick={pickImage} onRemove={removeImage}
          />
          <ImageSlot
            id="after" title="After photo" hint="The same view, decorated. Use the same angle as the before photo."
            url={images.after} busy={busy} onPick={pickImage} onRemove={removeImage}
          />
        </div>
        <div className="field">
          <label htmlFor="dc-ba-cap">Before and after caption</label>
          <input id="dc-ba-cap" type="text" maxLength={120} value={form.beforeAfterCaption} onChange={(e) => setField('beforeAfterCaption', e.target.value)} />
          <small className="adm-hint">The slider only appears when both the before and after photos are added.</small>
        </div>
      </section>

      <section className="adm-card" aria-labelledby="dc-text">
        <h2 id="dc-text">Main text</h2>
        <div className="field">
          <label htmlFor="dc-over-head">Heading</label>
          <input id="dc-over-head" type="text" maxLength={100} value={form.overviewHeading} onChange={(e) => setField('overviewHeading', e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="dc-over">Text</label>
          <textarea id="dc-over" className="adm-body" rows="9" value={form.overview} onChange={(e) => setField('overview', e.target.value)} />
          <small className="adm-hint">
            Leave a blank line between paragraphs. Start a heading line with <code>##</code> and a list item with <code>-</code>.
          </small>
        </div>
      </section>

      <ListEditor
        title="What we design"
        hint="Up to 6 short cards, shown with large numbers."
        items={form.highlights} onChange={(v) => setField('highlights', v)}
        fields={[
          { name: 'title', placeholder: 'Title, for example: Stage design', max: 80 },
          { name: 'text', placeholder: 'A short description', max: 300, multiline: true },
        ]}
        newItem={{ title: '', text: '' }} limit={6} addLabel="Add a card" noun="Card"
      />

      <ListEditor
        title="How it works"
        hint="The steps shown on the animated timeline."
        items={form.steps} onChange={(v) => setField('steps', v)}
        fields={[
          { name: 'title', placeholder: 'Step title', max: 80 },
          { name: 'text', placeholder: 'A short description', max: 300, multiline: true },
        ]}
        newItem={{ title: '', text: '' }} limit={6} addLabel="Add a step" noun="Step"
      />

      <ListEditor
        title="Frequently asked questions"
        hint="Answer the questions your customers ask most. Do not put prices here."
        items={form.faqs} onChange={(v) => setField('faqs', v)}
        fields={[
          { name: 'question', placeholder: 'Question', max: 200 },
          { name: 'answer', placeholder: 'Answer', max: 1000, multiline: true },
        ]}
        newItem={{ question: '', answer: '' }} limit={12} addLabel="Add a question" noun="Question"
      />

      <div className="adm-save-bar">
        <button type="button" className="btn btn-gold" onClick={save} disabled={saving || busy}>
          <Save size={18} aria-hidden="true" /> {saving ? 'Saving...' : 'Save changes'}
        </button>
        {msg && <span className="adm-saved" role="status">{msg}</span>}
      </div>
    </>
  );
}