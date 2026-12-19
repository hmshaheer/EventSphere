import React, { useEffect, useRef, useState } from 'react';

/** Counts up when scrolled into view, and smoothly re-counts whenever `to` changes. */
const CountUp = ({ to, suffix = '', duration = 1400 }) => {
  const ref = useRef(null);
  const shown = useRef(0);
  const [val, setVal] = useState(0);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (!('IntersectionObserver' in window)) { setSeen(true); return undefined; }
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setSeen(true); io.disconnect(); }
    }, { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!seen || typeof to !== 'number') return undefined;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const from = shown.current;
    if (reduce || from === to) { shown.current = to; setVal(to); return undefined; }
    let raf = 0;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const v = Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3)));
      shown.current = v;
      setVal(v);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to, seen, duration]);

  return <span ref={ref}>{typeof to === 'number' ? val.toLocaleString() : '–'}{typeof to === 'number' ? suffix : ''}</span>;
};

export default CountUp;
