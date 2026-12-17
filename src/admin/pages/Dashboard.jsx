import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, ArrowRight, ExternalLink , ClipboardList} from 'lucide-react';
import { apiFetch } from '../../api.js';

export default function Dashboard() {
  const [count, setCount] = useState(null);

  useEffect(() => {
    apiFetch('/api/menu').then((d) => setCount(d.length)).catch(() => setCount(null));
  }, []);
  const [newQuotes, setNewQuotes] = useState(null);
useEffect(() => {
  apiFetch('/api/admin/quotes')
    .then((d) => setNewQuotes(d.filter((r) => r.status === 'new').length))
    .catch(() => setNewQuotes(null));
}, []);

  return (
    <>
      <div className="adm-page-head">
        <div>
          <h1>Welcome back</h1>
          <p>Manage the content of your website from here.</p>
        </div>
        <a className="btn btn-outline" href="/" target="_blank" rel="noreferrer">
          <ExternalLink size={16} aria-hidden="true" /> View website
        </a>
      </div>

      <div className="adm-stats">
        <Link to="/admin/quotes" className="adm-stat">
  <span className="adm-stat-icon"><ClipboardList size={24} aria-hidden="true" /></span>
  <div>
    <strong>{newQuotes === null ? '-' : newQuotes}</strong>
    <span>New menu requests</span>
  </div>
</Link>
        <div className="adm-stat">
          <span className="adm-stat-icon"><BookOpen size={24} aria-hidden="true" /></span>
          <div>
            <strong>{count === null ? '-' : count}</strong>
            <span>Menu book pages</span>
          </div>
        </div>
      </div>

      <div className="adm-card">
        <h2>Quick actions</h2>
        <Link to="/admin/menu" className="adm-quick">
          <BookOpen size={20} aria-hidden="true" />
          <span>
            <strong>Manage the menu book</strong>
            <small>Upload, reorder or delete menu pages</small>
          </span>
          <ArrowRight size={18} aria-hidden="true" />
        </Link>
        <p className="adm-hint">More sections (gallery, blog and others) will appear in the sidebar as we add them.</p>
      </div>
    </>
  );
}