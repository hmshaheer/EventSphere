import api from '../services/api';

export const expoApi = {
  getExpos: async (params) => {
    const res = await api.get('/expos', { params });
    return res.data;
  },

  getExpoById: async (id) => {
    const res = await api.get(`/expos/${id}`);
    return res.data;
  },

  createExpo: async (data) => {
    const res = await api.post('/expos', data);
    return res.data;
  },

  updateExpo: async (id, data) => {
    const res = await api.put(`/expos/${id}`, data);
    return res.data;
  },

  deleteExpo: async (id) => {
    const res = await api.delete(`/expos/${id}`);
    return res.data;
  },
};

export default expoApi;
