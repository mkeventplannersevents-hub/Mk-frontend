import { ClipboardList, Trash2, X, Send } from 'lucide-react';

// The "Your custom menu" panel. Used in the side column and in the phone drawer.
export default function MenuSummary({ items, onRemove, onClear, onQuote, onClose }) {
  const groups = [];
  items.forEach((item) => {
    let group = groups.find((g) => g.id === item.sectionId);
    if (!group) {
      group = { id: item.sectionId, title: item.section, items: [] };
      groups.push(group);
    }
    group.items.push(item);
  });

  return (
    <div className="cm-summary">
      <header className="cm-sum-head">
        <h2>
          <ClipboardList size={20} aria-hidden="true" /> Your custom menu
        </h2>
        <span className="cm-badge" key={items.length} aria-label={`${items.length} dishes selected`}>
          {items.length}
        </span>
        {onClose && (
          <button type="button" className="cm-sum-close" onClick={onClose} aria-label="Close your menu">
            <X size={20} />
          </button>
        )}
      </header>

      <div className="cm-sum-body">
        {items.length === 0 ? (
          <p className="cm-empty">Tap any dish to add it here. Your menu is saved on this device while you browse.</p>
        ) : (
          groups.map((g) => (
            <section key={g.id} className="cm-sum-group">
              <h3>{g.title}</h3>
              <ul>
                {g.items.map((item) => (
                  <li key={item.key}>
                    <span>{item.name}</span>
                    <button type="button" onClick={() => onRemove(item.key)} aria-label={`Remove ${item.name}`}>
                      <X size={15} />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))
        )}
      </div>

      <footer className="cm-sum-foot">
        <button type="button" className="btn btn-gold" onClick={onQuote} disabled={items.length === 0}>
          <Send size={18} aria-hidden="true" /> Get a quote
        </button>
        {items.length > 0 && (
          <button type="button" className="cm-clear" onClick={onClear}>
            <Trash2 size={15} aria-hidden="true" /> Clear all
          </button>
        )}
        <p className="cm-foot-note">Our team will send you a clear quote for your selection.</p>
      </footer>
    </div>
  );
}