import { useEffect, useRef, useState } from 'react';
import { PageFlip } from 'page-flip';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { optimizeImage } from '../api.js';

export default function FlipBook({ pages }) {
  const hostRef = useRef(null);
  const flipRef = useRef(null);
  const [index, setIndex] = useState(0);
  const total = pages.length;

  useEffect(() => {
    const host = hostRef.current;
    if (!host || total === 0) return undefined;

    setIndex(0);

    // Page shape comes from your first Canva image
    const first = pages[0];
    const ratio = first.width && first.height ? first.height / first.width : 1.414;
    const baseW = 550;

    // PageFlip removes its own container when destroyed, so we create it ourselves
    const container = document.createElement('div');
   container.className = 'flipbook-stage';
container.style.maxWidth = `min(100%, max(560px, calc((100vh - 380px) / ${ratio} * 2)))`;
    host.appendChild(container);

    const els = pages.map((p, i) => {
      const el = document.createElement('div');
      el.className = 'menu-page';
      if (i === 0 || i === total - 1) el.setAttribute('data-density', 'hard'); // covers
      const img = document.createElement('img');
      img.src = optimizeImage(p.imageUrl, 1100);
      img.alt = `MK Event Planners menu, page ${i + 1} of ${total}`;
      img.draggable = false;
      el.appendChild(img);
      container.appendChild(el);
      return el;
    });

    const flip = new PageFlip(container, {
      width: baseW,
      height: Math.round(baseW * ratio),
      size: 'stretch',
      minWidth: 260,
      maxWidth: 560,
      minHeight: Math.round(260 * ratio),
      maxHeight: Math.round(560 * ratio),
      maxShadowOpacity: 0.45,
      showCover: true,
      mobileScrollSupport: true,
      flippingTime: 900,
    });

    flip.loadFromHTML(els);
    flip.on('flip', (e) => setIndex(e.data));
    flipRef.current = flip;

    return () => {
      flip.destroy();
      flipRef.current = null;
    };
  }, [pages, total]);

  const onKeyDown = (e) => {
    if (e.key === 'ArrowRight') flipRef.current?.flipNext();
    if (e.key === 'ArrowLeft') flipRef.current?.flipPrev();
  };

  return (
    <div className="flipbook" tabIndex={0} onKeyDown={onKeyDown} aria-label="Menu book. Use the arrow keys to turn pages.">
      <div className="flipbook-host" ref={hostRef} />
      <div className="flipbook-controls">
        <button type="button" className="fb-btn" onClick={() => flipRef.current?.flipPrev()} aria-label="Previous page">
          <ChevronLeft size={20} aria-hidden="true" /> Previous
        </button>
        <span className="fb-count" aria-live="polite">
          Page {Math.min(index + 1, total)} of {total}
        </span>
        <button type="button" className="fb-btn" onClick={() => flipRef.current?.flipNext()} aria-label="Next page">
          Next <ChevronRight size={20} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}