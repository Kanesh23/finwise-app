// ============================================
// Auth Context - Manages login state app-wide
// ============================================
import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../api/axiosInstance';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const storedToken = await AsyncStorage.getItem('finwise_token');
        const storedUser = await AsyncStorage.getItem('finwise_user');
        if (storedToken && storedUser) {
          setToken(storedToken);
          setUser(JSON.parse(storedUser));
        }
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    const { token: newToken, user: newUser } = res.data;
    await AsyncStorage.setItem('finwise_token', newToken);
    await AsyncStorage.setItem('finwise_user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
    return res.data;
  };

  const register = async (full_name, email, password, confirm_password) => {
    const res = await api.post('/auth/register', { full_name, email, password, confirm_password });
    const { token: newToken, user: newUser } = res.data;
    await AsyncStorage.setItem('finwise_token', newToken);
    await AsyncStorage.setItem('finwise_user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
    return res.data;
  };

  const logout = async () => {
    await AsyncStorage.removeItem('finwise_token');
    await AsyncStorage.removeItem('finwise_user');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
