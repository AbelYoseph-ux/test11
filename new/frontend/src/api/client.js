import axios from 'axios';

// Base URL comes from env at build time. Set REACT_APP_API_URL in .env
// (locally) or in your Vercel project settings (for production).
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({ baseURL: API_URL });

// Attach the saved auth token (and owner PIN session token, if present)
// to every outgoing request automatically.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('it_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;

  const pinToken = sessionStorage.getItem('it_pin_token');
  if (pinToken) config.headers['x-owner-pin-token'] = pinToken;

  return config;
});

// If the server says our session is invalid/expired, clear local auth
// state so the user is cleanly sent back to the login screen.
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response && err.response.status === 401) {
      localStorage.removeItem('it_token');
      localStorage.removeItem('it_user');
    }
    return Promise.reject(err);
  }
);

export default api;
