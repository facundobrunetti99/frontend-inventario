import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthUser } from '../auth/AuthContext';

const BASE_URL = 'http://192.168.1.3:3000/api';

export interface LoginResponse {
  token: string;
  user: AuthUser;
}

export const authService = {
  login: async (username: string, password: string): Promise<LoginResponse> => {
    const response = await axios.post<LoginResponse>(
      `${BASE_URL}/auth/login`,
      { username, password },
      { headers: { 'Content-Type': 'application/json' }, timeout: 10000 },
    );
    return response.data;
  },

  // Restaura la sesión guardada en AsyncStorage al arrancar la app
  restoreSession: async (): Promise<LoginResponse | null> => {
    try {
      const token = await AsyncStorage.getItem('auth_token');
      const userStr = await AsyncStorage.getItem('auth_user');
      if (!token || !userStr) return null;
      const user = JSON.parse(userStr) as AuthUser;
      return { token, user };
    } catch {
      return null;
    }
  },
};