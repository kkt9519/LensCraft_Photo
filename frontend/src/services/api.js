import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

export function extractErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  if (error?.response?.data?.fieldErrors) {
    const first = Object.values(error.response.data.fieldErrors)[0];
    if (first) return first;
  }
  if (typeof error?.response?.data === 'string' && error.response.data.trim()) {
    return error.response.data.trim();
  }
  if (error?.response?.status >= 500) {
    return 'Cannot reach the LensCraft backend API on port 8080. Please make sure Spring Boot is running.';
  }
  if (error?.code === 'ERR_NETWORK') {
    return 'Network error: unable to connect to the LensCraft backend server.';
  }
  if (error?.message) {
    return error.message;
  }
  return fallback;
}

export default api;
