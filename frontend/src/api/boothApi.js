import api from '../services/api';

export const boothApi = {
  getBoothsByExpo: async (expoId) => {
    const res = await api.get(`/booths/expo/${expoId}`);
    return res.data;
  },

  getAvailableBooths: async (expoId) => {
    const res = await api.get(`/booths/available/${expoId}`);
    return res.data;
  },

  createBooth: async (data) => {
    const res = await api.post('/booths', data);
    return res.data;
  },

  updateBooth: async (id, data) => {
    const res = await api.put(`/booths/${id}`, data);
    return res.data;
  },

  deleteBooth: async (id) => {
    const res = await api.delete(`/booths/${id}`);
    return res.data;
  },

  assignBooth: async (id, exhibitorId) => {
    const res = await api.put(`/booths/${id}/assign`, { exhibitorId });
    return res.data;
  },

  releaseBooth: async (id) => {
    const res = await api.put(`/booths/${id}/release`);
    return res.data;
  },

  selectBooth: async (boothId, expoId) => {
    const res = await api.post('/booths/select', { boothId, expoId });
    return res.data;
  },

  getMyBooth: async () => {
    const res = await api.get('/booths/my-booth');
    return res.data;
  },
};

export default boothApi;
