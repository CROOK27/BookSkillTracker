import { Alert } from 'react-native';
import $api from './index';
import { storeTokens, clearTokens } from '../api/JWT';

export default class AuthService {
  static async login(email: string, password: string) {
    try {
      console.log('AuthService: Вход пользователя:', email);

      const response = await $api.post('/auth/authenticate', {
        email: email,
        password: password
      });

      console.log('AuthService: Ответ от сервера:', response.data);

      // Исправлено: используем правильные названия полей из C# API
      if (response.data.accessToken && response.data.refreshToken) {
        await storeTokens(response.data.accessToken, response.data.refreshToken);
        
        return {
          success: true,
          data: response.data
        };
      } else {
        return {
          success: false,
          error: 'Invalid response from server'
        };
      }
    } catch (error: any) {
      console.error('AuthService: Ошибка входа:', error);
      
      const errorMessage = error.response?.data?.message ||
                          error.response?.data?.error ||
                          'Ошибка авторизации';
      
      Alert.alert('Ошибка авторизации', errorMessage);
      
      await clearTokens();
      return {
        success: false,
        error: errorMessage
      };
    }
  }

  static async register(userData: {
    email: string;
    password: string;
    username?: string;
  }) {
    try {
      console.log('AuthService: Регистрация пользователя:', userData.email);

      const response = await $api.post('/auth/register', userData);

      console.log('AuthService: Ответ регистрации:', response.data);

      if (response.data.accessToken && response.data.refreshToken) {
        await storeTokens(response.data.accessToken, response.data.refreshToken);
        
        return {
          success: true,
          data: response.data
        };
      } else {
        return {
          success: false,
          error: 'Invalid response from server'
        };
      }
    } catch (error: any) {
      console.error('AuthService: Ошибка регистрации:', error);
      
      const errorMessage = error.response?.data?.message ||
                          error.response?.data?.error ||
                          'Ошибка регистрации';
      
      Alert.alert('Ошибка регистрации', errorMessage);
      
      return {
        success: false,
        error: errorMessage
      };
    }
  }

  static async refreshToken() {
    try {
      const refreshToken = await this.getStoredRefreshToken();

      if (!refreshToken) {
        throw new Error('Refresh token отсутствует');
      }

      const response = await $api.post('/auth/refresh', {
        refreshToken: refreshToken
      });

      if (response.data.accessToken) {
        await storeTokens(response.data.accessToken, response.data.refreshToken || refreshToken);
        return response.data.accessToken;
      } else {
        throw new Error('Invalid response from refresh token endpoint');
      }
    } catch (error: any) {
      console.error('AuthService: Ошибка обновления токена:', error);
      await clearTokens();
      throw error;
    }
  }

  static async logout() {
    try {
      await $api.post('/auth/logout');
    } catch (error) {
      console.error('AuthService: Ошибка выхода:', error);
    } finally {
      await clearTokens();
    }
  }

  static async getStoredRefreshToken(): Promise<string | null> {
    try {
      // Используем AsyncStorage для React Native
      const token = await AsyncStorage.getItem('refresh_token');
      return token;
    } catch (error) {
      console.error('AuthService: Ошибка получения refresh токена:', error);
      return null;
    }
  }

  static getErrorMessage(error: any): string {
    return error.response?.data?.error ||
           error.response?.data?.message ||
           error.message ||
           'Unknown error occurred';
  }

  static async getProfile() {
    try {
      const response = await $api.get('/auth/profile');
      return {
        success: true,
        data: response.data
      };
    } catch (error: any) {
      return {
        success: false,
        error: this.getErrorMessage(error)
      };
    }
  }

  static async updateProfile(profileData: any) {
    try {
      const response = await $api.put('/auth/profile', profileData);
      return {
        success: true,
        data: response.data
      };
    } catch (error: any) {
      return {
        success: false,
        error: this.getErrorMessage(error)
      };
    }
  }

  static async changePassword(currentPassword: string, newPassword: string) {
    try {
      const response = await $api.post('/auth/change-password', {
        currentPassword,
        newPassword
      });
      return {
        success: true,
        data: response.data
      };
    } catch (error: any) {
      return {
        success: false,
        error: this.getErrorMessage(error)
      };
    }
  }
}