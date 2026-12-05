import api from '../services/api';

export const exhibitorApi = {
  getExhibitors: async (params) => {
    const res = await api.get('/exhibitors', { params });
    return res.data;
  },

  getExhibitorById: async (id) => {
    const res = await api.get(`/exhibitors/${id}`);
    return res.data;
  },

  getMyProfile: async () => {
    const res = await api.get('/exhibitors/me');
    return res.data;
  },

  updateProfile: async (id, data) => {
    const res = await api.put(`/exhibitors/${id || 'me'}`, data);
    return res.data;
  },
  getApplications: async () => (await api.get('/exhibitors/applications')).data,
  applyToExpo: async (expoId) => (await api.post(`/exhibitors/applications/${expoId}`)).data,
  reviewApplication: async (id,status) => (await api.put(`/exhibitors/applications/${id}/review`,{status})).data,

  approveExhibitor: async (id) => {
    const res = await api.put(`/exhibitors/${id}/approve`);
    return res.data;
  },

  rejectExhibitor: async (id) => {
    const res = await api.put(`/exhibitors/${id}/reject`);
    return res.data;
  },
};

export default exhibitorApi;
