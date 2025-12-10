// api/index.js
import axios from 'axios';
import {
    getAccessToken,
    getRefreshToken,
    storeTokens,
    clearTokens
} from './JWT';

export const API_URL = 'http://localhost:5000/api';

const $api = axios.create({
    baseURL: API_URL,
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
    }
});

// Список эндпоинтов, которые не требуют токена
const NO_AUTH_ENDPOINTS = [
    '/auth/login',
    '/auth/register',
    '/auth/authenticate',
    '/auth/refresh'
];

// Интерцептор запросов
$api.interceptors.request.use(
    async (config) => {
        // Проверяем, нужен ли токен для этого эндпоинта
        const needsAuth = !NO_AUTH_ENDPOINTS.some(endpoint =>
            config.url.includes(endpoint)
        );

        if (needsAuth) {
            try {
                const token = await getAccessToken();
                if (token) {
                    config.headers.Authorization = `Bearer ${token}`;
                }
            } catch (error) {
                console.error('Ошибка получения токена:', error);
            }
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Интерцептор ответов
$api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        // Если ошибка 401 и это не запрос на обновление токена или логин
        if (error.response?.status === 401 &&
            !originalRequest._retry &&
            !originalRequest.url.includes('/auth/refresh') &&
            !originalRequest.url.includes('/auth/login') &&
            !originalRequest.url.includes('/auth/authenticate')) {

            originalRequest._retry = true;

            try {
                console.log('Попытка обновления токена...');
                const refreshToken = await getRefreshToken();

                if (!refreshToken) {
                    console.log('Refresh token отсутствует, перенаправляем на логин');
                    await clearTokens();
                    window.location.href = '/login';
                    throw new Error('Refresh token отсутствует');
                }

                // Отправляем запрос на обновление токена без использования $api
                const response = await axios.post(`${API_URL}/auth/refresh`, {
                    refreshToken: refreshToken
                }, {
                    headers: {
                        'Content-Type': 'application/json'
                    }
                });

                console.log('Токен обновлен:', response.data);

                // Сохраняем новые токены
                // Обратите внимание на структуру ответа от вашего бэкенда
                if (response.data.accessToken) {
                    await storeTokens(
                        response.data.accessToken,
                        response.data.refreshToken || response.data.refreshToken || refreshToken
                    );

                    // Обновляем заголовок и повторяем запрос
                    originalRequest.headers.Authorization = `Bearer ${response.data.accessToken}`;
                    return $api(originalRequest);
                } else {
                    throw new Error('Неверный ответ при обновлении токена');
                }
            } catch (refreshError) {
                console.error('Ошибка обновления токена:', refreshError);
                await clearTokens();

                // Перенаправляем только если не на странице логина
                if (window.location.pathname !== '/login') {
                    window.location.href = '/login';
                }

                throw refreshError;
            }
        }

        return Promise.reject(error);
    }
);

export default $api;