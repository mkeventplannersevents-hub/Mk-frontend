import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import { apiFetch } from '../../api.js';
import { useAdminAuth } from '../AdminAuth.jsx';
import DecorContent from './DecorContent.jsx';
import DecorThemes from './DecorThemes.jsx';
import DecorPhotos from './DecorPhotos.jsx';

const TABS = [
  { id: 'content', label: 'Page content' },
  { id: 'themes', label: 'Themes' },
  { id: 'photos', label: 'Photos' },
];

export default function DecorationManager() {
  const { logout } = useAdminAuth();
  const [data, setData] = useState(null);
  const [tab, setTab] = useState('content');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      setData(await apiFetch('/api/admin/decoration'));
      setError('');
    } catch (err) {
      if (err.status === 401) logout();
      else setError(err.message);
    }
  }, [logout]);

  useEffect(() => { load(); }, [load]);

  if (error && !data) return <p className="adm-alert error" role="alert">{error}</p>;
  if (!data) return <p className="adm-hint">Loading...</p>;

  return (
    <>
      <div className="adm-page-head">
        <div>
          <h1>Decoration page</h1>
          <p>Control everything on the decoration page: text, images, themes and photos.</p>
        </div>
        {data.page?.published && (
          <Link className="btn btn-outline" to="/services/decoration" target="_blank">
            <ExternalLink size={16} aria-hidden="true" /> View page
          </Link>
        )}
      </div>

      <div className="chips adm-chips" role="tablist" aria-label="Decoration page sections">
        {TABS.map((t) => (
          <button
            key={t.id} type="button" role="tab" aria-selected={tab === t.id}
            className={`chip ${tab === t.id ? 'is-active' : ''}`} onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'content' && <DecorContent page={data.page} onSaved={load} />}
      {tab === 'themes' && <DecorThemes themes={data.themes} onChange={load} />}
      {tab === 'photos' && <DecorPhotos photos={data.photos} onChange={load} />}
    </>
  );
}