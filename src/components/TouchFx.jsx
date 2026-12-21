import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

// Things that react to the mouse on a computer. On a phone there is no mouse,
// so the one passing through the middle of the screen gets the same effect.
const SELECTOR = [
  '.hg-tile', '.g-tile', '.deco-tile', '.deco-theme', '.deco-feature', '.service-card', '.post-card',
  '.svc-card', '.team-card', '.cm-card', '.ab-member', '.ab-value', '.ab-mv-card', '.ab-tl-card',
].join(', ');

export default function TouchFx() {
  const { pathname } = useLocation();

  useEffect(() => {
    const touchOnly = window.matchMedia('(hover: none)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!touchOnly || reduced || typeof IntersectionObserver === 'undefined') return undefined;

    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.target.classList.toggle('in-focus', e.isIntersecting)),
      { rootMargin: '-38% 0px -38% 0px', threshold: 0 }
    );

    const watched = new WeakSet();
    let queued = false;
    const scan = () => {
      queued = false;
      document.querySelectorAll(SELECTOR).forEach((el) => {
        if (!watched.has(el)) {
          watched.add(el);
          io.observe(el);
        }
      });
    };
    const schedule = () => {
      if (!queued) {
        queued = true;
        requestAnimationFrame(scan);
      }
    };

    scan();
    const mo = new MutationObserver(schedule); // pages load their content after opening
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      mo.disconnect();
      io.disconnect();
    };
  }, [pathname]);

  return null;
}
