import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5001/api',
  withCredentials: true, // send the HttpOnly auth cookie
});

export const getErrorMessage = (err) =>
  err.response?.data?.message || 'Cannot reach the server. Is the backend running?';

export default api;