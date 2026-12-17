import { ImagePlus, Trash2 } from 'lucide-react';
import { optimizeImage } from '../api';

// One image box: choose, change or remove a single picture
export default function ImageSlot({ id, title, hint, url, busy, onPick, onRemove }) {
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