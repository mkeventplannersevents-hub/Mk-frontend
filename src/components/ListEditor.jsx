// import { ArrowUp, ArrowDown, Plus, Trash2 } from 'lucide-react';

// // A reusable editor for a list of items (cards, steps, questions...).
// // fields: [{ name, placeholder, max, multiline }]
// export default function ListEditor({ title, hint, items, onChange, fields, newItem, limit, addLabel, noun }) {
//   const update = (i, patch) => onChange(items.map((x, k) => (k === i ? { ...x, ...patch } : x)));
//   const remove = (i) => onChange(items.filter((_, k) => k !== i));
//   const move = (i, d) => {
//     const j = i + d;
//     if (j < 0 || j >= items.length) return;
//     const next = [...items];
//     [next[i], next[j]] = [next[j], next[i]];
//     onChange(next);
//   };

//   return (
//     <section className="adm-card" aria-label={title}>
//       <h2>{title}</h2>
//       {hint && <p className="adm-hint">{hint}</p>}

//       <ul className="adm-rows">
//         {items.map((item, i) => (
//           <li className="adm-row" key={i}>
//             <div className="adm-row-fields">
//               {fields.map((f) =>
//                 f.multiline ? (
//                   <textarea
//                     key={f.name} rows="3" maxLength={f.max} value={item[f.name] || ''} placeholder={f.placeholder}
//                     aria-label={`${noun} ${i + 1} ${f.name}`} onChange={(e) => update(i, { [f.name]: e.target.value })}
//                   />
//                 ) : (
//                   <input
//                     key={f.name} type="text" maxLength={f.max} value={item[f.name] || ''} placeholder={f.placeholder}
//                     aria-label={`${noun} ${i + 1} ${f.name}`} onChange={(e) => update(i, { [f.name]: e.target.value })}
//                   />
//                 )
//               )}
//             </div>
//             <div className="adm-row-actions">
//               <button
//                 type="button" className="adm-icon-btn" onClick={() => move(i, -1)} disabled={i === 0}
//                 aria-label={`Move ${noun} ${i + 1} up`}
//               >
//                 <ArrowUp size={16} />
//               </button>
//               <button
//                 type="button" className="adm-icon-btn" onClick={() => move(i, 1)} disabled={i === items.length - 1}
//                 aria-label={`Move ${noun} ${i + 1} down`}
//               >
//                 <ArrowDown size={16} />
//               </button>
//               <button
//                 type="button" className="adm-icon-btn danger" onClick={() => remove(i)}
//                 aria-label={`Delete ${noun} ${i + 1}`}
//               >
//                 <Trash2 size={16} />
//               </button>
//             </div>
//           </li>
//         ))}
//       </ul>

//       <button
//         type="button" className="btn btn-outline" disabled={items.length >= limit}
//         onClick={() => onChange([...items, { ...newItem }])}
//       >
//         <Plus size={16} aria-hidden="true" /> {addLabel}
//       </button>
//     </section>
//   );
// }




import { ArrowUp, ArrowDown, Plus, Trash2 } from 'lucide-react';

// A reusable editor for a list of items (cards, steps, questions...).
// fields: [{ name, placeholder, max, multiline, type, options }]
//   options: [{ value, label }] turns the field into a drop-down list
//   type: 'number' gives a number box
export default function ListEditor({ title, hint, items, onChange, fields, newItem, limit, addLabel, noun }) {
  const update = (i, patch) => onChange(items.map((x, k) => (k === i ? { ...x, ...patch } : x)));
  const remove = (i) => onChange(items.filter((_, k) => k !== i));
  const move = (i, d) => {
    const j = i + d;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };

  const control = (f, item, i) => {
    const common = {
      value: item[f.name] ?? '',
      'aria-label': `${noun} ${i + 1} ${f.label || f.name}`,
      onChange: (e) => update(i, { [f.name]: e.target.value }),
    };
    if (f.options) {
      return (
        <select key={f.name} {...common}>
          {f.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      );
    }
    if (f.multiline) return <textarea key={f.name} {...common} rows="3" maxLength={f.max} placeholder={f.placeholder} />;
    return <input key={f.name} {...common} type={f.type || 'text'} maxLength={f.max} min={f.type === 'number' ? 0 : undefined} placeholder={f.placeholder} />;
  };

  return (
    <section className="adm-card" aria-label={title}>
      <h2>{title}</h2>
      {hint && <p className="adm-hint">{hint}</p>}

      <ul className="adm-rows">
        {items.map((item, i) => (
          <li className="adm-row" key={i}>
            <div className="adm-row-fields">{fields.map((f) => control(f, item, i))}</div>
            <div className="adm-row-actions">
              <button
                type="button" className="adm-icon-btn" onClick={() => move(i, -1)} disabled={i === 0}
                aria-label={`Move ${noun} ${i + 1} up`}
              >
                <ArrowUp size={16} />
              </button>
              <button
                type="button" className="adm-icon-btn" onClick={() => move(i, 1)} disabled={i === items.length - 1}
                aria-label={`Move ${noun} ${i + 1} down`}
              >
                <ArrowDown size={16} />
              </button>
              <button
                type="button" className="adm-icon-btn danger" onClick={() => remove(i)}
                aria-label={`Delete ${noun} ${i + 1}`}
              >
                <Trash2 size={16} />
              </button>
            </div>
          </li>
        ))}
      </ul>

      <button
        type="button" className="btn btn-outline" disabled={items.length >= limit}
        onClick={() => onChange([...items, { ...newItem }])}
      >
        <Plus size={16} aria-hidden="true" /> {addLabel}
      </button>
    </section>
  );
}