import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// 🧱 Страницы Book Skills Tracker
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import UserProfilePage from './pages/ProfilePage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import BookDetailPage from './pages/BookDetailPage';
import MyLibraryPage from './pages/MyLibraryPage';
import MySkillsPage from './pages/MySkillsPage';
import BookRecommendationsPage from './pages/BookRecommendationsPage';
import ReadingStatsPage from './pages/ReadingStatsPage';

// Админ-страницы
import AdminBooksPage from './pages/AdminBooksPage';
import AdminSkillsPage from './pages/AdminSkillsPage';
import AddBookPage from './pages/AddBookPage';
import EditBookPage from './pages/EditBookPage';

// Компоненты
import Header from './components/Header';
import Footer from './components/Footer';
import NotificationPanel from './components/NotificationPanel';

export default function App() {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [notifications, setNotifications] = useState([]);

    // Функция для нормализации данных пользователя (PascalCase → camelCase)
    const normalizeUserData = (userData) => {
        if (!userData) return null;

        // Если данные уже в camelCase (из LoginPage)
        if (userData.id && userData.accessToken) {
            console.log('✅ Данные уже нормализованы (camelCase)');
            return userData;
        }

        // Если данные в PascalCase (прямо от сервера)
        console.log('🔄 Нормализуем данные из PascalCase в camelCase');

        return {
            id: userData.UserId || userData.userId || userData.id,
            email: userData.Email || userData.email,
            username: userData.Username || userData.username,
            firstName: userData.FirstName || userData.firstName,
            lastName: userData.LastName || userData.lastName,
            role: userData.Role || userData.role || 'user',
            accessToken: userData.AccessToken || userData.accessToken,
            refreshToken: userData.RefreshToken || userData.refreshToken,
            accessTokenExpiresAt: userData.AccessTokenExpiresAt || userData.accessTokenExpiresAt,
            refreshTokenExpiresAt: userData.RefreshTokenExpiresAt || userData.refreshTokenExpiresAt
        };
    };

    // Функция проверки авторизации из localStorage
    const checkAuthFromStorage = () => {
        const token = localStorage.getItem('book_access_token');
        const savedUser = localStorage.getItem('book_skills_user');

        if (token && savedUser) {
            try {
                const userData = JSON.parse(savedUser);
                return userData;
            } catch (e) {
                console.error('Ошибка парсинга пользователя:', e);
                return null;
            }
        }
        return null;
    };

    // Функция для проверки авторизации
    const isAuthenticated = () => {
        return !!checkAuthFromStorage();
    };

    // Загружаем пользователя при монтировании
    useEffect(() => {
        console.log('Book Skills Tracker: Загрузка состояния при запуске...');

        const userFromStorage = checkAuthFromStorage();

        if (userFromStorage) {
            console.log('App: Восстанавливаем пользователя из localStorage:', userFromStorage);
            setUser(userFromStorage);
        } else {
            console.log('App: Нет сохраненной сессии');
            setUser(null);
        }

        setLoading(false);
    }, []);


    const handleLogin = (userData) => {
        console.log('App: handleLogin вызван с данными:', userData);
        console.log('App: Ключи в данных:', Object.keys(userData));

        // Нормализуем данные (PascalCase → camelCase)
        const normalizedData = normalizeUserData(userData);
        console.log('App: Нормализованные данные:', normalizedData);

        if (!normalizedData || !normalizedData.id || !normalizedData.accessToken) {
            console.error('App: Неполные данные пользователя:');
            console.error('- id:', normalizedData?.id ? '✅' : '❌');
            console.error('- accessToken:', normalizedData?.accessToken ? '✅' : '❌');
            console.error('Исходные данные:', userData);
            return;
        }

        // Сохраняем в localStorage
        localStorage.setItem('book_skills_user', JSON.stringify(normalizedData));
        localStorage.setItem('book_access_token', normalizedData.accessToken);
        localStorage.setItem('book_refresh_token', normalizedData.refreshToken || '');
        localStorage.setItem('is_authenticated', 'true');

        console.log('App: Данные сохранены в localStorage');
        console.log('App: ID пользователя:', normalizedData.id);
        console.log('App: Токен:', normalizedData.accessToken?.substring(0, 20) + '...');

        // Обновляем состояние
        setUser(normalizedData);


        console.log('App: Состояние обновлено, новый user:', normalizedData);
        console.log('App: Роль пользователя:', normalizedData.role);
    };

    const handleRegister = (userData) => {
        console.log('App: handleRegister вызван с данными:', userData);
        handleLogin(userData);
    };

    const handleLogout = () => {
        console.log('App: Logging out user');

        // Очищаем localStorage
        localStorage.removeItem('book_skills_user');
        localStorage.removeItem('is_authenticated');
        localStorage.removeItem('book_access_token');
        localStorage.removeItem('book_refresh_token');

        // Сбрасываем состояние
        setUser(null);
        setNotifications([]);

        console.log('App: Logout completed');
    };

    const handleNotificationClick = (notificationId) => {
        console.log('App: Notification clicked:', notificationId);
        setNotifications(prev => prev.map(notif =>
            notif.id === notificationId ? { ...notif, read: true } : notif
        ));
    };

    // Функция для определения редиректа на основе роли
    const getRedirectPath = (userRole) => {
        switch (userRole?.toLowerCase()) {
            case 'Admin':
                return '/admin/dashboard';
            case 'user':
            default:
                return '/library';
        }
    };

    // Получаем текущую роль из localStorage (синхронно)
    const getCurrentUserRole = () => {
        const userFromStorage = checkAuthFromStorage();
        return userFromStorage?.role || 'user';
    };

    const isAdmin = user?.role?.toLowerCase() === 'admin';

    // Пока проверяем аутентификацию, показываем загрузку
    if (loading) {
        return (
            <div style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                height: '100vh',
                fontSize: '18px',
                backgroundColor: '#f5f5f5',
                color: '#3366FF',
                fontFamily: 'Arial, sans-serif'
            }}>
                📚 Book Skills Tracker загружается...
            </div>
        );
    }

    console.log('App: Рендер - пользователь в состоянии:', user);
    console.log('App: Авторизован (по localStorage):', isAuthenticated());
    console.log('App: Роль пользователя:', getCurrentUserRole());

    return (
        <Router>
            <div className="app-container">
                <Header
                    isAuthenticated={isAuthenticated()}
                    isAdmin={isAdmin}
                    notifications={notifications}
                    onNotificationClick={handleNotificationClick}
                    onLogout={handleLogout}
                    user={user}
                />

                <main className="app-main">
                    <Routes>
                        {/* Главная страница с каталогом книг */}
                        <Route
                            path="/"
                            element={
                                <HomePage
                                    user={user}
                                    onLogout={handleLogout}
                                />
                            }
                        />

                        {/* Авторизация */}
                        <Route
                            path="/login"
                            element={
                                isAuthenticated() ? (
                                    <Navigate to={getRedirectPath(getCurrentUserRole())} replace />
                                ) : (
                                    <LoginPage onLogin={handleLogin} />
                                )
                            }
                        />

                        {/* Регистрация */}
                        <Route
                            path="/register"
                            element={
                                isAuthenticated() ? (
                                    <Navigate to={getRedirectPath(getCurrentUserRole())} replace />
                                ) : (
                                    <RegisterPage onRegister={handleRegister} />
                                )
                            }
                        />

                        {/* Страница книги */}
                        <Route
                            path="/book/:id"
                            element={
                                <BookDetailPage
                                    user={user}
                                    onLogout={handleLogout}
                                />
                            }
                        />

                        {/* Защищенные маршруты */}
                        <Route
                            path="/library"
                            element={
                                isAuthenticated() ? (
                                    <MyLibraryPage
                                        user={user}
                                        onLogout={handleLogout}
                                    />
                                ) : (
                                    <Navigate to="/login" replace />
                                )
                            }
                        />

                        <Route
                            path="/skills"
                            element={
                                isAuthenticated() ? (
                                    <MySkillsPage
                                        user={user}
                                        onLogout={handleLogout}
                                    />
                                ) : (
                                    <Navigate to="/login" replace />
                                )
                            }
                        />

                        <Route
                            path="/recommendations"
                            element={
                                isAuthenticated() ? (
                                    <BookRecommendationsPage
                                        user={user}
                                        onLogout={handleLogout}
                                    />
                                ) : (
                                    <Navigate to="/login" replace />
                                )
                            }
                        />

                        <Route
                            path="/stats"
                            element={
                                isAuthenticated() ? (
                                    <ReadingStatsPage
                                        user={user}
                                        onLogout={handleLogout}
                                    />
                                ) : (
                                    <Navigate to="/login" replace />
                                )
                            }
                        />

                        <Route
                            path="/profile"
                            element={
                                isAuthenticated() ? (
                                        <UserProfilePage
                                            user={user}
                                            onLogout={handleLogout}
                                        />
                                ) : (
                                    <Navigate to="/login" replace />
                                )
                            }
                        />


                        <Route
                            path="/admin/books"
                            element={
                                isAuthenticated() && getCurrentUserRole() === 'Admin' ? (
                                    <AdminBooksPage
                                        user={user}
                                        onLogout={handleLogout}
                                    />
                                ) : isAuthenticated() ? (
                                    <Navigate to="/profile" replace />
                                ) : (
                                    <Navigate to="/login" replace />
                                )
                            }
                        />

                        <Route
                            path="/admin/books/add"
                            element={
                                isAuthenticated() && getCurrentUserRole() === 'Admin' ? (
                                    <AddBookPage
                                        user={user}
                                        onLogout={handleLogout}
                                    />
                                ) : isAuthenticated() ? (
                                    <Navigate to="/profile" replace />
                                ) : (
                                    <Navigate to="/login" replace />
                                )
                            }
                        />

                        <Route
                            path="/admin/books/edit/:id"
                            element={
                                isAuthenticated() && getCurrentUserRole() === 'Admin' ? (
                                    <EditBookPage
                                        user={user}
                                        onLogout={handleLogout}
                                    />
                                ) : isAuthenticated() ? (
                                    <Navigate to="/profile" replace />
                                ) : (
                                    <Navigate to="/login" replace />
                                )
                            }
                        />

                        <Route
                            path="/admin/skills"
                            element={
                                isAuthenticated() && getCurrentUserRole() === 'Admin' ? (
                                    <AdminSkillsPage
                                        user={user}
                                        onLogout={handleLogout}
                                    />
                                ) : isAuthenticated() ? (
                                    <Navigate to="/profile" replace />
                                ) : (
                                    <Navigate to="/login" replace />
                                )
                            }
                        />

                        {/* Заглушка */}
                        <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                </main>

                <Footer />
            </div>
        </Router>
    );
}