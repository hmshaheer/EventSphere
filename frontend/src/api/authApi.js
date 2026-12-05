import api from '../services/api'; // Ya jahan aapka axios instance (api.js) hai

export const authApi = {
  login: async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    return res.data;
  },

  register: async (userData) => {
    const res = await api.post('/auth/register', userData);
    return res.data;
  },

  getMe: async () => {
    const res = await api.get('/auth/me');
    return res.data;
  },

  forgotPassword: async (email) => {
    const res = await api.post('/auth/forgot-password', { email });
    return res.data;
  },

  verifyResetCode: async (email, code) => {
    const res = await api.post('/auth/verify-reset-code', { email, code });
    return res.data;
  },

  resetPassword: async ({ email, resetToken, password }) => {
    const res = await api.post('/auth/reset-password', { email, resetToken, password });
    return res.data;
  },

  // --- ADMIN USERS API CALLS ---
  getAllUsers: async () => {
    const res = await api.get('/auth/users');
    return res.data;
  },

  deleteUser: async (userId) => {
    const res = await api.delete(`/auth/users/${userId}`);
    return res.data;
  },

  updateUserRole: async (userId, role) => {
    const res = await api.put(`/auth/users/${userId}/role`, { role });
    return res.data;
  },

  createPrivilegedUser: async (userData) => {
    const res = await api.post('/auth/create-admin', userData);
    return res.data;
  },
};

export default authApi;