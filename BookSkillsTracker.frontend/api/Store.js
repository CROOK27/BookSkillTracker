import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authApi } from '../api/api';
import AuthService from '../api/AuthService';

interface User {
  id: string;
  email: string;
  username: string;
  role: 'User' | 'Admin';
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  
  // Действия
  login: (email: string, password: string) => Promise<boolean>;
  register: (email: string, password: string, username?: string) => Promise<boolean>;
  logout: () => Promise<void>;
  getProfile: () => Promise<void>;
  clearError: () => void;
  checkAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      login: async (email: string, password: string) => {
        set({ isLoading: true, error: null });
        
        try {
          const result = await AuthService.login(email, password);
          
          if (result.success && result.data) {
            const user: User = {
              id: result.data.userId || result.data.id,
              email: result.data.email,
              username: result.data.username || email.split('@')[0],
              role: result.data.role || 'User'
            };
            
            set({
              user,
              isAuthenticated: true,
              isLoading: false,
              error: null
            });
            
            return true;
          } else {
            set({
              isLoading: false,
              error: result.error || 'Ошибка авторизации'
            });
            return false;
          }
        } catch (error: any) {
          set({
            isLoading: false,
            error: error.message || 'Ошибка авторизации'
          });
          return false;
        }
      },

      register: async (email: string, password: string, username?: string) => {
        set({ isLoading: true, error: null });
        
        try {
          const result = await AuthService.register({ 
            email, 
            password, 
            username 
          });
          
          if (result.success && result.data) {
            const user: User = {
              id: result.data.userId || result.data.id,
              email: result.data.email,
              username: result.data.username || email.split('@')[0],
              role: result.data.role || 'User'
            };
            
            set({
              user,
              isAuthenticated: true,
              isLoading: false,
              error: null
            });
            
            return true;
          } else {
            set({
              isLoading: false,
              error: result.error || 'Ошибка регистрации'
            });
            return false;
          }
        } catch (error: any) {
          set({
            isLoading: false,
            error: error.message || 'Ошибка регистрации'
          });
          return false;
        }
      },

      logout: async () => {
        set({ isLoading: true });
        
        try {
          await AuthService.logout();
        } catch (error) {
          console.error('Logout error:', error);
        } finally {
          set({
            user: null,
            isAuthenticated: false,
            isLoading: false,
            error: null
          });
        }
      },

      getProfile: async () => {
        try {
          const result = await AuthService.getProfile();
          
          if (result.success && result.data) {
            set((state) => ({
              user: state.user ? {
                ...state.user,
                username: result.data.username,
                email: result.data.email
              } : null
            }));
          }
        } catch (error) {
          console.error('Get profile error:', error);
        }
      },

      checkAuth: async () => {
        set({ isLoading: true });
        
        try {
          // Проверяем наличие токена
          const token = await AsyncStorage.getItem('access_token');
          
          if (token) {
            // Если есть токен, получаем профиль
            await get().getProfile();
            set({ isAuthenticated: true });
          } else {
            set({ isAuthenticated: false });
          }
        } catch (error) {
          console.error('Check auth error:', error);
          set({ isAuthenticated: false });
        } finally {
          set({ isLoading: false });
        }
      },

      clearError: () => {
        set({ error: null });
      }
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated
      }),
    }
  )
);