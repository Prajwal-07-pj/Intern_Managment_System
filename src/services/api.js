import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: `${API_URL}/api`,
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth endpoints
export const authAPI = {
  signup: (name, email, password, confirm) =>
    api.post('/auth/signup', { name, email, password, confirm }),
  verifySetup: (code, setupToken) =>
    api.post('/auth/verify-setup', { code, setupToken }),
  login: (email, password, role) =>
    api.post('/auth/login', { email, password, role }),
  verifyLogin: ({ code, recoveryCode, challengeToken }) =>
    api.post('/auth/login/totp', { code, recoveryCode, challengeToken }),
  startTotpSetup: () => api.post('/auth/totp/setup'),
  disableTotp: ({ code, recoveryCode }) =>
    api.post('/auth/totp/disable', { code, recoveryCode }),
  registerAdmin: (name, email, password, confirm, role, adminKey) =>
    api.post('/auth/register-admin', { name, email, password, confirm, role, adminKey }),
  createMentor: (name, email, password, confirm) =>
    api.post('/auth/create-mentor', { name, email, password, confirm }),
};

// Tasks endpoints
export const tasksAPI = {
  getAll: (params) => api.get('/tasks', { params }),
  getById: (id) => api.get(`/tasks/${id}`),
  create: (data) => api.post('/tasks', data),
  update: (id, data) => api.put(`/tasks/${id}`, data),
  delete: (id) => api.delete(`/tasks/${id}`),
  getMyTasks: () => api.get('/tasks/user/my-tasks'),
};

// Users/Interns endpoints
export const usersAPI = {
  getInterns: () => api.get('/users'),
  getInternById: (id) => api.get(`/users/${id}`),
  getMentors: () => api.get('/users/list/mentors'),
  getStats: () => api.get('/users/stats/admin'),
  update: (id, data) => api.put(`/users/${id}`, data),
  delete: (id) => api.delete(`/users/${id}`),
  assignMentor: (internId, mentorId) => api.post('/users/assign-mentor', { internId, mentorId }),
  uploadProfilePicture: (formData) => api.post('/users/profile-picture', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  deleteProfilePicture: () => api.delete('/users/profile-picture'),
};

// Cohorts endpoints
export const cohortsAPI = {
  getAll: () => api.get('/cohorts'),
  getById: (id) => api.get(`/cohorts/${id}`),
  create: (data) => api.post('/cohorts', data),
  update: (id, data) => api.put(`/cohorts/${id}`, data),
  addIntern: (id, internId) => api.post(`/cohorts/${id}/add-intern`, { internId }),
  addMentor: (id, mentorId) => api.post(`/cohorts/${id}/add-mentor`, { mentorId }),
  delete: (id) => api.delete(`/cohorts/${id}`),
};

// Feedback endpoints
export const feedbackAPI = {
  getAll: (params) => api.get('/feedback', { params }),
  getByIntern: (internId) => api.get('/feedback', { params: { internId } }),
  getByMentor: (mentorId) => api.get('/feedback', { params: { mentorId } }),
  create: (data) => api.post('/feedback', data),
  update: (id, data) => api.put(`/feedback/${id}`, data),
};
// Notifications endpoints
export const notificationsAPI = {
  getAll: (params) => api.get('/notifications', { params }),
  getAllAdmin: () => api.get('/notifications/all'),
  getStats: () => api.get('/notifications/stats/overview'),
  create: (data) => api.post('/notifications', data),
  markAsRead: (id) => api.post(`/notifications/${id}/read`),
  delete: (id) => api.delete(`/notifications/${id}`),
};

export default api;
