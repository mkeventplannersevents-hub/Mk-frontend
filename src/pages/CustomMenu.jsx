import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, X, Check, Plus, Coffee, Store, Flower2, PartyPopper, ClipboardList } from 'lucide-react';
import MenuSummary from '../components/MenuSummary.jsx';
import QuoteModal from '../components/QuoteModal.jsx';
import usePageMeta from '../usePageMeta.js';
import { MENU_SECTIONS, MAX_ITEMS, itemKey } from '../data/customMenu.js';

const STORAGE_KEY = 'mk_custom_menu_v1';
const ICONS = { mehndi: Flower2, reception: PartyPopper, hitea: Coffee, stalls: Store, addons: Plus };

// Remember the selection if the page is refreshed
const loadSelected = () => {
  try {
    const list = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    if (!Array.isArray(list)) return [];
    return list
      .filter((i) => i && typeof i.key === 'string' && typeof i.name === 'string' && typeof i.section === 'string' && typeof i.sectionId === 'string')
      .slice(0, MAX_ITEMS);
  } catch {
    return [];
  }
};

const makeItem = (section, name) => ({
  key: itemKey(section.id, name),
  sectionId: section.id,
  section: section.title,
  name,
});

function Dish({ on, name, onClick }) {
  return (
    <button type="button" className={`cm-dish ${on ? 'is-on' : ''}`} aria-pressed={on} onClick={onClick}>
      <span className="cm-check" aria-hidden="true"><Check size={14} strokeWidth={3} /></span>
      <span>{name}</span>
    </button>
  );
}

export default function CustomMenu() {
  usePageMeta(
    'Build Your Own Menu | Custom Catering Menu | MK Event Planners',
    'Choose your own dishes from our Mehndi, Reception, Hi Tea, food stall and add-on menus, then request a quote from MK Event Planners.'
  );

  const [selected, setSelected] = useState(loadSelected);
  const [activeId, setActiveId] = useState(MENU_SECTIONS[0].id);
  const [query, setQuery] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [limitNote, setLimitNote] = useState(false);
  const opener = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(selected));
    } catch {
      /* storage may be blocked, the menu still works */
    }
  }, [selected]);

  // Esc closes the phone drawer
  useEffect(() => {
    if (!drawerOpen) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setDrawerOpen(false); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [drawerOpen]);

  const selectedKeys = useMemo(() => new Set(selected.map((i) => i.key)), [selected]);
  const section = MENU_SECTIONS.find((s) => s.id === activeId) || MENU_SECTIONS[0];

  const q = query.trim().toLowerCase();
  const results = useMemo(() => {
    if (q.length < 2) return null;
    const seen = new Set();
    const out = [];
    MENU_SECTIONS.forEach((s) => {
      s.groups.forEach((g) => {
        g.items.forEach((name) => {
          const key = itemKey(s.id, name);
          if (seen.has(key) || !name.toLowerCase().includes(q)) return;
          seen.add(key);
          out.push({ section: s, name, key });
        });
      });
    });
    return out;
  }, [q]);

  const toggle = (s, name) => {
    const item = makeItem(s, name);
    if (selectedKeys.has(item.key)) {
      setSelected(selected.filter((i) => i.key !== item.key));
      setLimitNote(false);
      return;
    }
    if (selected.length >= MAX_ITEMS) {
      setLimitNote(true);
      return;
    }
    setLimitNote(false);
    setSelected([...selected, item]);
  };

  const setGroup = (s, group, add) => {
    if (!add) {
      const keys = new Set(group.items.map((n) => itemKey(s.id, n)));
      setSelected(selected.filter((i) => !keys.has(i.key)));
      setLimitNote(false);
      return;
    }
    const merged = [...selected, ...group.items.map((n) => makeItem(s, n)).filter((i) => !selectedKeys.has(i.key))];
    setLimitNote(merged.length > MAX_ITEMS);
    setSelected(merged.slice(0, MAX_ITEMS));
  };

  const remove = (key) => setSelected((cur) => cur.filter((i) => i.key !== key));
  const clear = () => setSelected([]);

  const openQuote = () => {
    opener.current = document.activeElement;
    setDrawerOpen(false);
    setQuoteOpen(true);
  };
  const closeQuote = () => {
    setQuoteOpen(false);
    opener.current?.focus?.();
  };
  const finish = () => {
    setSelected([]);
    setQuoteOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const summary = (extra = {}) => (
    <MenuSummary items={selected} onRemove={remove} onClear={clear} onQuote={openQuote} {...extra} />
  );

  return (
    <div className="cm-page">
      {/* HERO */}
      <section className="cm-hero">
        <span className="cm-orb a" aria-hidden="true" />
        <span className="cm-orb b" aria-hidden="true" />
        <span className="cm-orb c" aria-hidden="true" />
        <div className="container cm-hero-inner">
          <nav aria-label="Breadcrumb" className="breadcrumb">
            <Link to="/">Home</Link>
            <span aria-hidden="true">/</span>
            <Link to="/menu">Menu</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">Custom menu</span>
          </nav>
          <h1>
            Build your own <span className="cm-shimmer">menu</span>
          </h1>
          <p>Pick the dishes you love from our menus. We will turn your choices into a quote made for your event.</p>
          <ol className="cm-steps">
            <li><span>1</span> Choose your dishes</li>
            <li><span>2</span> Get a quote</li>
            <li><span>3</span> We contact you</li>
          </ol>
        </div>
      </section>

      {/* STICKY TOOLBAR */}
      <div className="cm-toolbar">
        <div className="container cm-toolbar-inner">
          <div className="cm-tabs" role="tablist" aria-label="Menu sections">
            {MENU_SECTIONS.map((s) => {
              const Icon = ICONS[s.id] || Plus;
              const count = selected.filter((i) => i.sectionId === s.id).length;
              return (
                <button
                  key={s.id} type="button" role="tab" aria-selected={activeId === s.id && !results}
                  className={`cm-tab ${activeId === s.id && !results ? 'is-active' : ''}`}
                  onClick={() => { setActiveId(s.id); setQuery(''); }}
                >
                  <Icon size={17} aria-hidden="true" /> {s.title}
                  {count > 0 && <span className="cm-tab-count">{count}</span>}
                </button>
              );
            })}
          </div>
          <label className="cm-search">
            <Search size={18} aria-hidden="true" />
            <input
              type="search" value={query} placeholder="Search a dish" aria-label="Search a dish"
              onChange={(e) => setQuery(e.target.value)}
            />
            {query && (
              <button type="button" onClick={() => setQuery('')} aria-label="Clear search"><X size={16} /></button>
            )}
          </label>
        </div>
      </div>

      {/* BUILDER */}
      <div className="container cm-layout">
        <div className="cm-main">
          <p className="cm-note">
            Dishes written with a slash, like <em>Kheer / Fruit Trifle</em>, are either-or choices. Our team will
            confirm your pick with you.
          </p>
          {limitNote && (
            <p className="cm-note warn" role="status">
              You can choose up to {MAX_ITEMS} dishes in one request. Remove a few to add more.
            </p>
          )}

          {results ? (
            <div className="cm-results" aria-live="polite">
              <h2 className="cm-results-title">
                {results.length} dish{results.length === 1 ? '' : 'es'} found for “{query.trim()}”
              </h2>
              {results.length === 0 && <p className="cm-empty-search">Nothing matched. Try another word, like “qorma” or “kabab”.</p>}
              <ul className="cm-dishes cm-dishes-wide">
                {results.map((r) => (
                  <li key={r.key}>
                    <Dish on={selectedKeys.has(r.key)} name={`${r.name}`} onClick={() => toggle(r.section, r.name)} />
                    <small className="cm-from">{r.section.title}</small>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <>
              <div className="cm-section-head" key={`head-${section.id}`}>
                <h2>{section.title}</h2>
                <p>{section.blurb}</p>
              </div>
              <ul className="cm-groups" key={section.id}>
                {section.groups.map((g, i) => {
                  const onCount = g.items.filter((n) => selectedKeys.has(itemKey(section.id, n))).length;
                  const allOn = onCount === g.items.length;
                  return (
                    <li className="cm-card" key={g.name} style={{ animationDelay: `${Math.min(i, 8) * 70}ms` }}>
                      <header className="cm-card-head">
                        <div>
                          <h3>{g.name}</h3>
                          <small>{g.items.length} dishes{onCount > 0 ? ` · ${onCount} chosen` : ''}</small>
                        </div>
                        <button type="button" className="cm-all" onClick={() => setGroup(section, g, !allOn)}>
                          {allOn ? 'Remove all' : 'Add all'}
                        </button>
                      </header>
                      <ul className="cm-dishes">
                        {g.items.map((name) => (
                          <li key={name}>
                            <Dish on={selectedKeys.has(itemKey(section.id, name))} name={name} onClick={() => toggle(section, name)} />
                          </li>
                        ))}
                      </ul>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </div>

        <aside className="cm-aside" aria-label="Your custom menu">{summary()}</aside>
      </div>

      {/* PHONE BAR + DRAWER */}
      {selected.length > 0 && !drawerOpen && !quoteOpen && (
        <div className="cm-bar">
          <button type="button" className="cm-bar-btn" onClick={() => setDrawerOpen(true)}>
            <ClipboardList size={20} aria-hidden="true" />
            <span>
              <strong>{selected.length}</strong> dish{selected.length === 1 ? '' : 'es'} chosen
            </span>
            <span className="cm-bar-go">View menu</span>
          </button>
        </div>
      )}

      {drawerOpen && (
        <div className="cm-drawer-wrap">
          <button type="button" className="cm-drawer-back" aria-label="Close your menu" onClick={() => setDrawerOpen(false)} />
          <div className="cm-drawer" role="dialog" aria-modal="true" aria-label="Your custom menu">
            {summary({ onClose: () => setDrawerOpen(false) })}
          </div>
        </div>
      )}

      {quoteOpen && <QuoteModal items={selected} onClose={closeQuote} onDone={finish} />}
    </div>
  );
}