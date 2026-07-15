// ============================================
// Axios Instance - Attaches JWT token automatically
// ============================================
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// IMPORTANT: When testing on a real phone (Expo Go), 'localhost' will NOT work.
// Replace this with your computer's LAN IP address, e.g. http://192.168.1.10:5000/api
export const API_BASE_URL = 'http://172.21.145.154:5000/api';
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' }
});

api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('finwise_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
