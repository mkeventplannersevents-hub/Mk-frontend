import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import { apiFetch } from '../../api.js';
import { useAdminAuth } from '../AdminAuth.jsx';
import AboutContent from './AboutContent.jsx';
import AboutTeam from './AboutTeam.jsx';

const TABS = [
  { id: 'content', label: 'Page content' },
  { id: 'team', label: 'Team' },
];

export default function AboutManager() {
  const { logout } = useAdminAuth();
  const [data, setData] = useState(null);
  const [tab, setTab] = useState('content');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      setData(await apiFetch('/api/admin/about'));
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
          <h1>About page</h1>
          <p>Update the text, numbers, images and team shown on your About page.</p>
        </div>
        <Link className="btn btn-outline" to="/about" target="_blank">
          <ExternalLink size={16} aria-hidden="true" /> View page
        </Link>
      </div>

      <div className="chips adm-chips" role="tablist" aria-label="About page sections">
        {TABS.map((t) => (
          <button
            key={t.id} type="button" role="tab" aria-selected={tab === t.id}
            className={`chip ${tab === t.id ? 'is-active' : ''}`} onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'content' && <AboutContent page={data.page} onSaved={load} />}
      {tab === 'team' && <AboutTeam team={data.team} onChange={load} />}
    </>
  );
}