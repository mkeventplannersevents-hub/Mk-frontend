import { useState } from 'react';
import { Save } from 'lucide-react';
import { apiFetch } from '../../api.js';
import { useAdminAuth } from '../AdminAuth.jsx';
import ListEditor from '../../components/ListEditor.jsx';
import ImageSlot from '../../components/ImageSlot.jsx';
import { ABOUT_DEFAULTS } from '../../data/aboutDefaults.js';

const MAX_MB = 10;

const ICON_OPTIONS = [
  { value: 'calendar', label: 'Calendar' },
  { value: 'users', label: 'People' },
  { value: 'smile', label: 'Smile' },
  { value: 'award', label: 'Award' },
  { value: 'plate', label: 'Food plate' },
  { value: 'chef', label: 'Chef' },
  { value: 'shield', label: 'Shield' },
  { value: 'clock', label: 'Clock' },
  { value: 'heart', label: 'Heart' },
  { value: 'party', label: 'Party' },
  { value: 'bath', label: 'Washroom' },
  { value: 'flower', label: 'Flower' },
  { value: 'sparkles', label: 'Sparkles' },
];

const imageProblem = (file) => {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return 'Please choose a JPG, PNG or WebP image.';
  if (file.size > MAX_MB * 1024 * 1024) return `The image is bigger than ${MAX_MB} MB.`;
  return '';
};

const toForm = (p) => ({
  title: p.title || '',
  intro: p.intro || '',
  stats: (p.stats || []).map((s) => ({ ...s })),
  storyHeading: p.storyHeading || '',
  paragraphs: (p.storyParagraphs || []).map((text) => ({ text })),
  points: (p.storyPoints || []).map((text) => ({ text })),
  mission: p.mission || '',
  vision: p.vision || '',
  values: (p.values || []).map((v) => ({ ...v })),
  milestones: (p.milestones || []).map((m) => ({ ...m })),
});

export default function AboutContent({ page, onSaved }) {
  const { logout } = useAdminAuth();
  const [isNew, setIsNew] = useState(!page);
  const [form, setForm] = useState(() => toForm(page || ABOUT_DEFAULTS));
  const [images, setImages] = useState({
    hero: page?.heroUrl || '',
    story1: page?.story1Url || '',
    story2: page?.story2Url || '',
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
    const doc = await apiFetch('/api/admin/about', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...form,
        paragraphs: form.paragraphs.map((x) => x.text),
        points: form.points.map((x) => x.text),
      }),
    });
    setForm(toForm(doc));
    setIsNew(false);
    return doc;
  };

  const save = async () => {
    setError('');
    setMsg('');
    if (!form.title.trim()) return setError('Please enter a page title.');
    setSaving(true);
    try {
      await saveContent();
      setMsg('Saved. Your About page is updated.');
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
      const r = await apiFetch(`/api/admin/about/image/${slot}`, { method: 'POST', body: fd });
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
      await apiFetch(`/api/admin/about/image/${slot}`, { method: 'DELETE' });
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

      <section className="adm-card" aria-labelledby="ab-basic">
        <h2 id="ab-basic">Top section</h2>
        <div className="field">
          <label htmlFor="ab-title">Page title <span className="req">*</span></label>
          <input id="ab-title" type="text" maxLength={80} value={form.title} onChange={(e) => setField('title', e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="ab-intro">Short introduction</label>
          <textarea id="ab-intro" rows="3" maxLength={300} value={form.intro} onChange={(e) => setField('intro', e.target.value)} />
          <small className="adm-hint">{form.intro.length} / 300. Shown under the title and in Google results.</small>
        </div>
      </section>

      <section className="adm-card" aria-labelledby="ab-images">
        <h2 id="ab-images">Images</h2>
        <p className="adm-hint">Images are saved as soon as you choose them. If you add none, the default pictures are used.</p>
        <div className="adm-slots">
          <ImageSlot
            id="hero" title="Top banner (optional)" hint="A wide photo behind the title."
            url={images.hero} busy={busy} onPick={pickImage} onRemove={removeImage}
          />
          <ImageSlot
            id="story1" title="Story photo, large" hint="A tall or square photo of your food or setup."
            url={images.story1} busy={busy} onPick={pickImage} onRemove={removeImage}
          />
          <ImageSlot
            id="story2" title="Story photo, small" hint="A square photo, shown on top of the large one."
            url={images.story2} busy={busy} onPick={pickImage} onRemove={removeImage}
          />
        </div>
      </section>

      <ListEditor
        title="Numbers"
        hint="The animated counters under the top section. Up to 6. These are separate from the numbers on your home page."
        items={form.stats} onChange={(v) => setField('stats', v)}
        fields={[
          { name: 'icon', label: 'icon', options: ICON_OPTIONS },
          { name: 'value', label: 'number', type: 'number', placeholder: 'Number, for example: 500' },
          { name: 'suffix', placeholder: 'After the number, for example: + or K+', max: 4 },
          { name: 'label', placeholder: 'Label, for example: Events Completed', max: 40 },
        ]}
        newItem={{ icon: 'sparkles', value: 0, suffix: '+', label: '' }} limit={6} addLabel="Add a number" noun="Number"
      />

      <section className="adm-card" aria-labelledby="ab-story">
        <h2 id="ab-story">Our story</h2>
        <div className="field">
          <label htmlFor="ab-story-head">Heading</label>
          <input id="ab-story-head" type="text" maxLength={120} value={form.storyHeading} onChange={(e) => setField('storyHeading', e.target.value)} />
        </div>
      </section>

      <ListEditor
        title="Story paragraphs"
        hint="Each box is one paragraph. Up to 6."
        items={form.paragraphs} onChange={(v) => setField('paragraphs', v)}
        fields={[{ name: 'text', placeholder: 'Write a paragraph', max: 1500, multiline: true }]}
        newItem={{ text: '' }} limit={6} addLabel="Add a paragraph" noun="Paragraph"
      />

      <ListEditor
        title="Story highlights"
        hint="Short points shown with check marks. Up to 8."
        items={form.points} onChange={(v) => setField('points', v)}
        fields={[{ name: 'text', placeholder: 'For example: Fresh food cooked by experienced chefs', max: 150 }]}
        newItem={{ text: '' }} limit={8} addLabel="Add a highlight" noun="Highlight"
      />

      <section className="adm-card" aria-labelledby="ab-mv">
        <h2 id="ab-mv">Mission and vision</h2>
        <div className="field">
          <label htmlFor="ab-mission">Our mission</label>
          <textarea id="ab-mission" rows="3" maxLength={500} value={form.mission} onChange={(e) => setField('mission', e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="ab-vision">Our vision</label>
          <textarea id="ab-vision" rows="3" maxLength={500} value={form.vision} onChange={(e) => setField('vision', e.target.value)} />
        </div>
      </section>

      <ListEditor
        title="Values"
        hint="The cards on the green section. Up to 6."
        items={form.values} onChange={(v) => setField('values', v)}
        fields={[
          { name: 'icon', label: 'icon', options: ICON_OPTIONS },
          { name: 'title', placeholder: 'Title, for example: Quality first', max: 60 },
          { name: 'text', placeholder: 'A short description', max: 300, multiline: true },
        ]}
        newItem={{ icon: 'sparkles', title: '', text: '' }} limit={6} addLabel="Add a value" noun="Value"
      />

      <ListEditor
        title="Our journey"
        hint="The timeline. Add the most recent year last. Up to 8."
        items={form.milestones} onChange={(v) => setField('milestones', v)}
        fields={[
          { name: 'year', placeholder: 'Year, for example: 2024', max: 10 },
          { name: 'title', placeholder: 'Title, for example: 500 events', max: 60 },
          { name: 'text', placeholder: 'A short description', max: 300, multiline: true },
        ]}
        newItem={{ year: '', title: '', text: '' }} limit={8} addLabel="Add a milestone" noun="Milestone"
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