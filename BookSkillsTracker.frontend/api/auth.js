import AsyncStorage from '@react-native-async-storage/async-storage';
import { decodeJWT } from './JWT';

export const auth = {
  // Получить текущего пользователя
  getCurrentUser: async () => {
    try {
      const userJson = await AsyncStorage.getItem('user');
      return userJson ? JSON.parse(userJson) : null;
    } catch (e) {
      console.error('Ошибка получения пользователя:', e);
      return null;
    }
  },

  // Проверить авторизацию
  isAuthenticated: async () => {
    try {
      const token = await AsyncStorage.getItem('access_token');
      const isAuth = await AsyncStorage.getItem('isAuthenticated');
      
      return token !== null && isAuth === 'true';
    } catch (e) {
      console.error('Ошибка проверки авторизации:', e);
      return false;
    }
  },

  // Проверить роль пользователя
  hasRole: async (role: string) => {
    try {
      const user = await auth.getCurrentUser();
      return user?.role === role;
    } catch (e) {
      console.error('Ошибка проверки роли:', e);
      return false;
    }
  },

  // Проверить, является ли пользователь администратором
  isAdmin: async () => {
    return await auth.hasRole('Admin');
  },

  // Получить данные из JWT токена
  getTokenData: async () => {
    try {
      const token = await AsyncStorage.getItem('access_token');
      if (!token) return null;
      
      return decodeJWT(token);
    } catch (e) {
      console.error('Ошибка получения данных токена:', e);
      return null;
    }
  },

  // Проверить срок действия токена
  isTokenExpired: async () => {
    try {
      const tokenData = await auth.getTokenData();
      if (!tokenData || !tokenData.exp) return true;
      
      const currentTime = Math.floor(Date.now() / 1000);
      return tokenData.exp < currentTime;
    } catch (e) {
      console.error('Ошибка проверки срока токена:', e);
      return true;
    }
  }
};