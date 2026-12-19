import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Runs `fetcher` now and then every `intervalMs` (paused while the tab is hidden).
 * `resetKey`: when it changes (e.g. a selected expo id) the old data is cleared and fetched again.
 * Returns the latest data, whether the last call worked (`live`), any error and `reload()`.
 */
const usePolling = (fetcher, intervalMs = 15000, resetKey = '') => {
  const [data, setData] = useState(null);
  const [live, setLive] = useState(false);
  const [error, setError] = useState(null);
  const fetchRef = useRef(fetcher);
  fetchRef.current = fetcher;
  const aliveRef = useRef(true);
  const keyRef = useRef(resetKey);
  keyRef.current = resetKey;

  const run = useCallback(async (force = false) => {
    if (!force && document.hidden) return;
    const keyAtStart = keyRef.current;
    try {
      const result = await fetchRef.current();
      if (aliveRef.current && keyAtStart === keyRef.current) { setData(result); setLive(true); setError(null); }
    } catch (e) {
      if (aliveRef.current && keyAtStart === keyRef.current) { setLive(false); setError(e); }
    }
  }, []);

  useEffect(() => {
    aliveRef.current = true;
    setData(null);
    setError(null);
    run(true);
    const timer = setInterval(() => run(false), intervalMs);
    const onVisible = () => { if (!document.hidden) run(false); };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      aliveRef.current = false;
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [intervalMs, resetKey, run]);

  const reload = useCallback(() => run(true), [run]);

  return { data, live, error, reload };
};

export default usePolling;
