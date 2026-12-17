import { useState } from 'react';

// Image with a clean placeholder if the file does not exist yet.
export default function SmartImage({ src, alt, className = '' }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return <div className={`img-fallback ${className}`} role="img" aria-label={alt} />;
  }
  return <img src={src} alt={alt} className={className} loading="lazy" onError={() => setFailed(true)} />;
}
