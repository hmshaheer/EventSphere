import { useEffect } from 'react';

/**
 * Attaches a 3D tilt + cursor glow to every card-like element without touching
 * page code. Uses event delegation, so cards that appear later work too.
 */
const TILT_SELECTOR = '.card, .stat-card, .expo-showcase-card, .feature-card, .tilt, .auth-mini-stat';

const GlobalFX = () => {
  // Tables turn into stacked cards on phones: copy each column header onto its cells (data-label).
  useEffect(() => {
    let raf = 0;
    const labelTables = () => {
      document.querySelectorAll('table').forEach((table) => {
        const heads = [...table.querySelectorAll('thead th')].map((th) => th.textContent.trim());
        if (!heads.length) return;
        table.classList.add('rt');
        table.querySelectorAll('tbody tr').forEach((tr) => {
          let col = 0;
          [...tr.children].forEach((td) => {
            if (td.tagName !== 'TD') return;
            if (td.colSpan > 1) { td.classList.add('rt-full'); col += td.colSpan; return; }
            if (!td.hasAttribute('data-label') || td.dataset.auto === '1') {
              td.setAttribute('data-label', heads[col] || '');
              td.dataset.auto = '1';
            }
            col += 1;
          });
        });
      });
    };
    const schedule = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(labelTables); };
    schedule();
    const observer = new MutationObserver(schedule);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => { observer.disconnect(); cancelAnimationFrame(raf); };
  }, []);

  useEffect(() => {
    const fine = window.matchMedia?.('(hover: hover) and (pointer: fine)').matches;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (!fine || reduce) return undefined;

    let active = null;
    let raf = 0;

    const reset = (el) => {
      if (!el) return;
      el.style.setProperty('--rx', '0deg');
      el.style.setProperty('--ry', '0deg');
    };

    const onMove = (e) => {
      const el = e.target.closest?.(TILT_SELECTOR);
      if (active && active !== el) { reset(active); active = null; }
      if (!el) return;
      // Skip very large containers (tables, forms) so they do not wobble.
      const rect = el.getBoundingClientRect();
      if (rect.width > 760 || rect.height > 520) return;
      active = el;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        el.classList.add('fx-tilt');
        el.style.setProperty('--ry', `${(px - 0.5) * 9}deg`);
        el.style.setProperty('--rx', `${(0.5 - py) * 9}deg`);
        el.style.setProperty('--mx', `${px * 100}%`);
        el.style.setProperty('--my', `${py * 100}%`);
      });
    };
    const onLeave = () => { reset(active); active = null; };

    document.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return null;
};

export default GlobalFX;
