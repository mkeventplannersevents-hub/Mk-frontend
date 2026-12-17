import { useEffect, useState } from 'react';
import { NavLink, Navigate, Outlet, useLocation } from 'react-router-dom';
import { LayoutDashboard, BookOpen, FileText, Images, PartyPopper, Bath, Sparkles, Info, ClipboardList, ExternalLink, LogOut, Menu, X } from 'lucide-react';
import { useAdminAuth } from './AdminAuth.jsx';
import useNoIndex from './useNoIndex.js';
import usePageMeta from '../usePageMeta.js';

// ADD NEW ADMIN PAGES HERE (one line each), for example:
// { to: '/admin/gallery', label: 'Gallery', icon: Images },
const NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/menu', label: 'Menu Book', icon: BookOpen },
  { to: '/admin/blog', label: 'Blog Posts', icon: FileText },
  { to: '/admin/gallery', label: 'Gallery', icon: Images },
  { to: '/admin/services/events', label: 'Events Page', icon: PartyPopper },
{ to: '/admin/services/washrooms', label: 'Washrooms Page', icon: Bath },
{ to: '/admin/decoration', label: 'Decoration Page', icon: Sparkles },
{ to: '/admin/quotes', label: 'Menu Requests', icon: ClipboardList },
{ to: '/admin/about', label: 'About Page', icon: Info },
];

export default function AdminLayout() {
  useNoIndex();
  usePageMeta('Admin Panel | MK Event Planners', 'Private admin panel.');
  const { status, logout } = useAdminAuth();
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => setOpen(false), [location.pathname]);

  if (status === 'checking') return <div className="adm-loading" role="status">Loading...</div>;
  if (status !== 'in') return <Navigate to="/admin/login" replace />;

  return (
    <div className="adm-shell">
      <aside className={`adm-sidebar ${open ? 'is-open' : ''}`} aria-label="Admin navigation">
        <div className="adm-brand">
          <span className="adm-brand-mk">MK</span>
          <span>
            <strong>Admin Panel</strong>
            <small>Event Planners</small>
          </span>
        </div>

        <nav className="adm-nav">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => (isActive ? 'active' : '')}>
              <Icon size={19} aria-hidden="true" /> {label}
            </NavLink>
          ))}
        </nav>

        <div className="adm-side-foot">
          <a href="/" target="_blank" rel="noreferrer">
            <ExternalLink size={18} aria-hidden="true" /> View website
          </a>
          <button type="button" onClick={logout}>
            <LogOut size={18} aria-hidden="true" /> Log out
          </button>
        </div>
      </aside>

      {open && <div className="adm-overlay" onClick={() => setOpen(false)} aria-hidden="true" />}

      <div className="adm-main">
        <header className="adm-topbar">
          <button
            type="button" className="adm-burger" onClick={() => setOpen((v) => !v)}
            aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
          <strong>Admin Panel</strong>
        </header>
        <main className="adm-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}