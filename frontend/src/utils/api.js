import axios from 'axios';

const API_BASE_URL = 'http://localhost:3000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle token expiration
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API calls
export const authAPI = {
  register: (userData) => api.post('/auth/register', userData),
  login: (credentials) => api.post('/auth/login', credentials),
  getProfile: () => api.get('/auth/profile'),
  testGemini: () => api.get('/auth/test-gemini'),
};

// Chat API calls
export const chatAPI = {
  startConversation: () => api.post('/chat/start'),
  sendMessage: (sessionId, message) => api.post('/chat/message', { sessionId, message }),
  getHistory: (sessionId) => api.get(`/chat/history/${sessionId}`),
  getConversations: () => api.get('/chat/conversations'),
  deleteConversation: (sessionId) => api.delete(`/chat/conversation/${sessionId}`),
};

// Knowledge API calls
export const knowledgeAPI = {
  add: (knowledgeData) => api.post('/knowledge/add', knowledgeData),
  getAll: () => api.get('/knowledge/all'),
  delete: (id) => api.delete(`/knowledge/${id}`),
};

export default api;
