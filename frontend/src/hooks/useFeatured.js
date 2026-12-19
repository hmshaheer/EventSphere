import api from '../services/api';
import usePolling from './usePolling';

/** Real upcoming expos and approved companies from MongoDB (GET /api/public/featured). */
const useFeatured = (intervalMs = 30000) => {
  const { data } = usePolling(async () => {
    const res = await api.get('/public/featured');
    if (!res.data?.success) throw new Error('featured failed');
    return res.data;
  }, intervalMs);
  return { expos: data?.expos || null, companies: data?.companies || null };
};

export default useFeatured;
