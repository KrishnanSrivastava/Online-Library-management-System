import axios from 'axios';

// Create axios instance with base URL
const API = axios.create({
  baseURL: 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if available
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  register: (data) => API.post('/auth/register', data),
  login: (data) => API.post('/auth/login', data),
  getProfile: () => API.get('/auth/profile'),
  updateProfile: (data) => API.put('/auth/profile', data),
};

// Book APIs
export const bookAPI = {
  getAllBooks: (params) => API.get('/books', { params }),
  getBookById: (id) => API.get(`/books/${id}`),
  createBook: (data) => API.post('/books', data),
  updateBook: (id, data) => API.put(`/books/${id}`, data),
  deleteBook: (id) => API.delete(`/books/${id}`),
  getCategories: () => API.get('/books/categories'),
  createCategory: (data) => API.post('/books/categories', data),
};

// User APIs (Admin only)
export const userAPI = {
  getAllUsers: (params) => API.get('/users', { params }),
  getUserById: (id) => API.get(`/users/${id}`),
  updateUser: (id, data) => API.put(`/users/${id}`, data),
  deleteUser: (id) => API.delete(`/users/${id}`),
  changeUserPassword: (id, data) => API.put(`/users/${id}/password`, data),
};

// Issue/Return APIs
export const issueAPI = {
  issueBook: (data) => API.post('/issues/issue', data),
  returnBook: (data) => API.post('/issues/return', data),
  getMyBooks: () => API.get('/issues/my-books'),
  getHistory: (params) => API.get('/issues/history', { params }),
  getFines: () => API.get('/issues/fines'),
  payFine: (data) => API.post('/issues/pay-fine', data),
  getActiveIssues: (params) => API.get('/issues/active', { params }),
  getOverdueBooks: () => API.get('/issues/overdue'),
};

// Dashboard APIs (Admin only)
export const dashboardAPI = {
  getStats: () => API.get('/dashboard/stats'),
  getMonthlyStats: (params) => API.get('/dashboard/monthly-stats', { params }),
  getCategoryStats: () => API.get('/dashboard/category-stats'),
};

export default API;
