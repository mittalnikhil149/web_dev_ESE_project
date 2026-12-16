import axios from 'axios';

// Base Axios instance configured for HackMate API
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor: Inject JWT token into Authorization header if present
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('hackmate_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Handle global errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // If token expired, clear localStorage
    if (error.response && error.response.status === 401) {
      // Don't auto-redirect if we're just checking auth
      const isAuthCheck = error.config.url.includes('/auth/me');
      if (!isAuthCheck) {
        localStorage.removeItem('hackmate_token');
        localStorage.removeItem('hackmate_user');
      }
    }
    return Promise.reject(error);
  }
);

// API Service Methods
export const authService = {
  register: (payload) => api.post('/auth/register', payload).then((res) => res.data),
  login: (credentials) => api.post('/auth/login', credentials).then((res) => res.data),
  getMe: () => api.get('/auth/me').then((res) => res.data),
};

export const userService = {
  getProfile: () => api.get('/users/me').then((res) => res.data),
  updateProfile: (data) => api.patch('/users/me', data).then((res) => res.data),
};

export const teamService = {
  getAllTeams: (params) => api.get('/teams', { params }).then((res) => res.data),
  getTeamById: (id) => api.get(`/teams/${id}`).then((res) => res.data),
  createTeam: (teamData) => api.post('/teams', teamData).then((res) => res.data),
  updateTeam: (id, teamData) => api.patch(`/teams/${id}`, teamData).then((res) => res.data),
  getTeamMembers: (id) => api.get(`/teams/${id}/members`).then((res) => res.data),
  contactLeader: (teamId, messageData) => api.post(`/teams/${teamId}/contact`, messageData).then((res) => res.data),
  getTeamMessages: (teamId) => api.get(`/teams/${teamId}/messages`).then((res) => res.data),
};

export const recruitmentService = {
  getAllRecruitments: (params) => api.get('/recruitments', { params }).then((res) => res.data),
  getRecruitmentById: (id) => api.get(`/recruitments/${id}`).then((res) => res.data),
  createRecruitment: (data) => api.post('/recruitments', data).then((res) => res.data),
  updateRecruitment: (id, data) => api.patch(`/recruitments/${id}`, data).then((res) => res.data),
  updateStatus: (id, status) => api.patch(`/recruitments/${id}/status`, { status }).then((res) => res.data),
};

export const applicationService = {
  apply: (recruitmentId, data) => api.post(`/recruitments/${recruitmentId}/apply`, data).then((res) => res.data),
  getMyApplications: () => api.get('/applications/me').then((res) => res.data),
  getRecruitmentApplications: (recruitmentId) => api.get(`/recruitments/${recruitmentId}/applications`).then((res) => res.data),
  updateApplicationStatus: (applicationId, status) => api.patch(`/applications/${applicationId}/status`, { status }).then((res) => res.data),
};

export const messageService = {
  getMyReceivedMessages: () => api.get('/messages/received').then((res) => res.data),
};

export default api;
