import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || '';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' }
});

// Attach JWT token to every request automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth
export const registerUser = (data) => api.post('/api/auth/register', data);
export const loginUser = (data) => api.post('/api/auth/login', data);
export const getMe = () => api.get('/api/auth/me');

// Projects
export const getProjects = () => api.get('/api/projects');
export const getProject = (id) => api.get(`/api/projects/${id}`);
export const createProject = (data) => api.post('/api/projects', data);
export const updateProject = (id, data) => api.put(`/api/projects/${id}`, data);
export const deleteProject = (id) => api.delete(`/api/projects/${id}`);
export const addMember = (id, data) => api.post(`/api/projects/${id}/members`, data);
export const removeMember = (id, userId) => api.delete(`/api/projects/${id}/members/${userId}`);

// Tasks
export const getDashboard = () => api.get('/api/tasks/dashboard');
export const getTasks = (projectId) => api.get(`/api/tasks/${projectId}`);
export const createTask = (projectId, data) => api.post(`/api/tasks/${projectId}`, data);
export const updateTask = (projectId, taskId, data) => api.put(`/api/tasks/${projectId}/${taskId}`, data);
export const deleteTask = (projectId, taskId) => api.delete(`/api/tasks/${projectId}/${taskId}`);

export default api;
