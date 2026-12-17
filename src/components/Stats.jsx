import { useEffect, useRef, useState } from 'react';
import Icon from './Icon.jsx';
import { STATS } from '../data/siteData.js';

function useInView() {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, seen];
}

function Counter({ to, suffix, run }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!run) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setN(to);
      return undefined;
    }
    let raf;
    const start = performance.now();
    const duration = 1600;
    const tick = (t) => {
      const p = Math.min((t - start) / duration, 1);
      setN(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run, to]);
  return (
    <>
      {n.toLocaleString()}
      {suffix}
    </>
  );
}

export default function Stats() {
  const [ref, seen] = useInView();
  return (
    <section className="stats-wrap" ref={ref} aria-label="Our numbers">
      <div className="container">
        <div className="stats-card">
          {STATS.map((s) => (
            <div className="stat" key={s.label}>
              <span className="stat-icon">
                <Icon name={s.icon} size={28} strokeWidth={1.4} />
              </span>
              <strong className="stat-value">
                <Counter to={s.value} suffix={s.suffix} run={seen} />
              </strong>
              <span className="stat-label">{s.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
