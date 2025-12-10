// JWT.js
// Утилиты для работы с JWT токенами

export const decodeJWT = (token) => {
    try {
        if (!token) return null;

        // JWT токен состоит из 3 частей: header.payload.signature
        const base64Url = token.split('.')[1];
        if (!base64Url) return null;

        // Заменяем символы для корректного декодирования base64
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');

        // Добавляем padding если необходимо
        const paddedBase64 = base64.padEnd(base64.length + (4 - base64.length % 4) % 4, '=');

        // Декодируем base64
        const jsonPayload = decodeURIComponent(
            atob(paddedBase64)
                .split('')
                .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
                .join('')
        );

        return JSON.parse(jsonPayload);
    } catch (error) {
        console.error('Ошибка декодирования JWT:', error);
        return null;
    }
};

export const storeTokens = async (accessToken, refreshToken) => {
    try {
        localStorage.setItem('book_access_token', accessToken);
        localStorage.setItem('book_refresh_token', refreshToken);
    } catch (error) {
        console.error('Ошибка сохранения токенов:', error);
        throw error;
    }
};

export const getAccessToken = async () => {
    try {
        return localStorage.getItem('book_access_token');
    } catch (error) {
        console.error('Ошибка получения токена:', error);
        return null;
    }
};

export const getRefreshToken = async () => {
    try {
        return localStorage.getItem('book_refresh_token');
    } catch (error) {
        console.error('Ошибка получения refresh токена:', error);
        return null;
    }
};

export const clearTokens = async () => {
    try {
        localStorage.removeItem('book_access_token');
        localStorage.removeItem('book_refresh_token');
        localStorage.removeItem('user');
        localStorage.removeItem('is_authenticated');
        localStorage.removeItem('book_skills_user');
        localStorage.removeItem('book_access_token');
        localStorage.removeItem('book_refresh_token');
    } catch (error) {
        console.error('Ошибка очистки токенов:', error);
        throw error;
    }
};

// Проверяет, истек ли срок действия токена
export const isTokenExpired = (token) => {
    try {
        const decoded = decodeJWT(token);
        if (!decoded || !decoded.exp) return true;

        const currentTime = Math.floor(Date.now() / 1000);
        return decoded.exp < currentTime;
    } catch (error) {
        console.error('Ошибка проверки токена:', error);
        return true;
    }
};

// Получает информацию о пользователе из токена
export const getUserFromToken = (token) => {
    try {
        const decoded = decodeJWT(token);
        if (!decoded) return null;

        return {
            id: decoded.sub || decoded.userId || decoded.id,
            email: decoded.email,
            username: decoded.username || decoded.preferred_username || decoded.name,
            firstName: decoded.firstName || decoded.given_name,
            lastName: decoded.lastName || decoded.family_name,
            roles: decoded.roles || decoded.scope?.split(' ') || decoded.authorities || [],
            exp: decoded.exp,
            iat: decoded.iat,
            ...decoded
        };
    } catch (error) {
        console.error('Ошибка получения пользователя из токена:', error);
        return null;
    }
};

// Получает токен с автоматической проверкой истечения срока
export const getValidAccessToken = async () => {
    try {
        const token = await getAccessToken();

        if (!token) {
            console.log('Токен отсутствует');
            return null;
        }

        if (isTokenExpired(token)) {
            console.log('Токен истек');

            // Попробуем обновить токен
            const refreshToken = await getRefreshToken();
            if (!refreshToken || isTokenExpired(refreshToken)) {
                console.log('Refresh токен отсутствует или истек');
                await clearTokens();
                return null;
            }

            console.log('Требуется обновление токена');
            return null;
        }

        return token;
    } catch (error) {
        console.error('Ошибка получения валидного токена:', error);
        return null;
    }
};

// Сохраняет информацию о пользователе
export const storeUserData = (userData) => {
    try {
        localStorage.setItem('book_skills_user', JSON.stringify(userData));
    } catch (error) {
        console.error('Ошибка сохранения данных пользователя:', error);
    }
};

// Получает информацию о пользователе
export const getUserData = () => {
    try {
        const userData = localStorage.getItem('book_skills_user');
        return userData ? JSON.parse(userData) : null;
    } catch (error) {
        console.error('Ошибка получения данных пользователя:', error);
        return null;
    }
};

// Проверяет, авторизован ли пользователь
export const isAuthenticated = async () => {
    try {
        const token = await getAccessToken();
        if (!token) return false;

        return !isTokenExpired(token);
    } catch (error) {
        console.error('Ошибка проверки авторизации:', error);
        return false;
    }
};

// Получает заголовок авторизации для API запросов
export const getAuthHeader = async () => {
    try {
        const token = await getAccessToken();
        if (!token) return {};

        return {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        };
    } catch (error) {
        console.error('Ошибка получения заголовка авторизации:', error);
        return {
            'Content-Type': 'application/json'
        };
    }
};