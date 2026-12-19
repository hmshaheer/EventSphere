import api from '../services/api';
import usePolling from './usePolling';

/** Public platform counts straight from MongoDB (GET /api/public/stats), refreshed automatically. */
const useLiveStats = (intervalMs = 15000) => {
  const { data, live } = usePolling(async () => {
    const res = await api.get('/public/stats');
    if (!res.data?.success) throw new Error('stats failed');
    return res.data.stats;
  }, intervalMs);
  return { stats: data, live };
};

export default useLiveStats;
