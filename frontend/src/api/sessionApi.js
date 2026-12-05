import api from '../services/api';

export const sessionApi = {
  getSessionsByExpo: async (expoId) => {
    const res = await api.get(`/sessions/expo/${expoId}`);
    return res.data;
  },

  getSessionById: async (id) => {
    const res = await api.get(`/sessions/${id}`);
    return res.data;
  },

  createSession: async (data) => {
    const res = await api.post('/sessions', data);
    return res.data;
  },

  updateSession: async (id, data) => {
    const res = await api.put(`/sessions/${id}`, data);
    return res.data;
  },

  deleteSession: async (id) => {
    const res = await api.delete(`/sessions/${id}`);
    return res.data;
  },

  registerForSession: async (sessionId) => {
    const res = await api.post(`/sessions/${sessionId}/register`);
    return res.data;
  },

  bookmarkSession: async (sessionId) => { const res = await api.post(`/sessions/${sessionId}/bookmark`); return res.data; },
  removeBookmark: async (sessionId) => (await api.delete(`/sessions/${sessionId}/bookmark`)).data,
};

export default sessionApi;
