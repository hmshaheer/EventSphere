import api from '../services/api';

export const analyticsApi = {
  getDashboardAnalytics: async () => {
    const res = await api.get('/analytics/dashboard');
    return res.data;
  },

  getExpoAnalytics: async (expoId) => {
    const res = await api.get(`/analytics/expo/${expoId}`);
    return res.data;
  },
};

export const registrationApi = {
  getMyRegistrations: async () => {
    const res = await api.get('/registrations/my');
    return res.data;
  },

  registerForExpo: async (expoId) => {
    const res = await api.post(`/registrations/expo/${expoId}`);
    return res.data;
  },
};

export default { analyticsApi, registrationApi };
