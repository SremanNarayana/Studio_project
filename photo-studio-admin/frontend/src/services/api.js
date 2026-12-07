import axios from 'axios';

const api = axios.create({
  // Vite's /api proxy is used locally. Production points directly to Render.
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
});

let adminAuthorization = '';

export function setAdminCredentials(username, password) {
  const bytes = new TextEncoder().encode(`${username}:${password}`);
  const binary = Array.from(bytes, (byte) => String.fromCharCode(byte)).join('');
  adminAuthorization = `Basic ${btoa(binary)}`;
}

export function clearAdminCredentials() {
  adminAuthorization = '';
}

api.interceptors.request.use((config) => {
  if (adminAuthorization) config.headers.Authorization = adminAuthorization;
  return config;
});

// Normalize errors so every caller can just read err.message
api.interceptors.response.use(
  (res) => res.data,
  (err) => {
    const message = err.response?.data?.message || err.message || 'Something went wrong';
    const errors = err.response?.data?.errors || null;
    return Promise.reject({ message, errors, statusCode: err.response?.status });
  }
);

export default api;
