import api from './api';

/**
 * Register a new user
 */
export const register = async (username, password) => {
  const response = await api.post('/auth/register', { username, password });
  if (response.data.success) {
    const { token, username: userName, _id } = response.data.data;
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify({ _id, username: userName }));
  }
  return response.data;
};

/**
 * Login user
 */
export const login = async (username, password) => {
  const response = await api.post('/auth/login', { username, password });
  if (response.data.success) {
    const { token, username: userName, _id } = response.data.data;
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify({ _id, username: userName }));
  }
  return response.data;
};

/**
 * Logout user
 */
export const logout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
};

/**
 * Get current user from localStorage
 */
export const getCurrentUser = () => {
  const userStr = localStorage.getItem('user');
  return userStr ? JSON.parse(userStr) : null;
};

/**
 * Check if user is authenticated
 */
export const isAuthenticated = () => {
  return !!localStorage.getItem('token');
};

