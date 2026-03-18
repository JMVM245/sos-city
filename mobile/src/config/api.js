import axios from 'axios';
import { auth } from './firebase';

// Cambia esta IP por la IP de tu PC en la red local
const API_URL = 'http://10.2.93.218:4000/api';

const api = axios.create({ baseURL: API_URL });

api.interceptors.request.use(async (config) => {
  const user = auth.currentUser;
  if (user) {
    const token = await user.getIdToken();
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
