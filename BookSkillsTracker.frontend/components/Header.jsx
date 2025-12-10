import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Book, User, LogOut, Bell, Home, BookOpen, TrendingUp, Settings, Menu, X } from 'lucide-react';
import styles from '../styles/Header.module.css';
import NotificationPanel from './NotificationPanel';

export default function Header({
    isAuthenticated = false,
    isAdmin = false,
    notifications = [],
    onNotificationClick,
    onLogout,
    user = {}
}) {
    const [showNotifications, setShowNotifications] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const navigate = useNavigate();

    const handleLogout = () => {
        console.log('Header: Logout button clicked');
        console.log('Header: Стек вызова:', new Error().stack);

        // Очищаем ТОЛЬКО auth данные из ВСЕХ хранилищ
        localStorage.removeItem('book_skills_user');
        localStorage.removeItem('is_authenticated');
        localStorage.removeItem('book_access_token');
        localStorage.removeItem('book_refresh_token');

        sessionStorage.removeItem('book_skills_user');
        sessionStorage.removeItem('is_authenticated');
        sessionStorage.removeItem('book_access_token');
        sessionStorage.removeItem('book_refresh_token');

        console.log('Header: Auth данные очищены из обоих хранилищ');

        // Затем вызываем callback от родителя (если есть)
        if (onLogout && typeof onLogout === 'function') {
            console.log('Header: Calling onLogout from parent');
            onLogout();
        } else {
            console.log('Header: No onLogout prop provided');
        }

        // Принудительно перенаправляем на главную страницу
        console.log('Header: Перенаправление на /');
        navigate('/', { replace: true });
    };

    const handleLoginClick = () => {
        navigate('/login');
    };

    const handleRegisterClick = () => {
        navigate('/register');
    };

    const handleNotificationClick = (notificationId) => {
        if (onNotificationClick) {
            onNotificationClick(notificationId);
        }
        setShowNotifications(false);
    };

    // Функция для рендеринга навигации для авторизованных пользователей
    const renderAuthNavigation = () => (
        <>
            {/* Основные ссылки */}
            <Link to="/" className={styles.navLink} onClick={() => setMobileMenuOpen(false)}>
                <Home size={18} className={styles.navIcon} />
                <span>Каталог</span>
            </Link>

            <Link to="/library" className={styles.navLink} onClick={() => setMobileMenuOpen(false)}>
                <Book size={18} className={styles.navIcon} />
                <span>Мои книги</span>
            </Link>

            <Link to="/skills" className={styles.navLink} onClick={() => setMobileMenuOpen(false)}>
                <TrendingUp size={18} className={styles.navIcon} />
                <span>Навыки</span>
            </Link>

            <Link to="/recommendations" className={styles.navLink} onClick={() => setMobileMenuOpen(false)}>
                <BookOpen size={18} className={styles.navIcon} />
                <span>Рекомендации</span>
            </Link>

            {isAdmin && (
                <Link to="/admin/books" className={styles.adminLink} onClick={() => setMobileMenuOpen(false)}>
                    <Settings size={18} className={styles.navIcon} />
                    <span>Админ</span>
                </Link>
            )}

            {/* Профиль пользователя */}
            <div className={styles.userSection}>
                <Link to="/profile" className={styles.profileLink} onClick={() => setMobileMenuOpen(false)}>
                    <User size={18} className={styles.navIcon} />
                    <span className={styles.username}>{user?.username || 'Профиль'}</span>
                </Link>
            </div>

            {/* Кнопка выхода */}
            <button onClick={handleLogout} className={styles.logoutButton} title="Выйти">
                <LogOut size={18} className={styles.logoutIcon} />
                <span className={styles.logoutText}>Выйти</span>
            </button>
        </>
    );

    // Функция для рендеринга навигации для гостей
    const renderGuestNavigation = () => (
        <>
            <Link to="/" className={styles.navLink} onClick={() => setMobileMenuOpen(false)}>
                <Home size={18} className={styles.navIcon} />
                <span>Каталог книг</span>
            </Link>

            <button onClick={handleLoginClick} className={styles.loginButton}>
                <User size={16} className={styles.buttonIcon} />
                <span>Войти</span>
            </button>

            <button onClick={handleRegisterClick} className={styles.registerButton}>
                <Book size={16} className={styles.buttonIcon} />
                <span>Регистрация</span>
            </button>
        </>
    );

    return (
        <header className={styles.header}>
            <div className={styles.container}>
                {/* 🔹 Логотип и название */}
                <div className={styles.logo}>
                    <Book className={styles.logoIcon} size={28} />
                    <Link to="/" className={styles.logoLink}>
                        <span className={styles.logoText}>Book</span>
                        <span className={styles.logoAccent}>Skills</span>
                        <span className={styles.logoSubtext}>Tracker</span>
                    </Link>
                </div>

                {/* 🔹 Кнопка мобильного меню */}
                <button
                    className={styles.menuToggle}
                    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    aria-label={mobileMenuOpen ? "Закрыть меню" : "Открыть меню"}
                >
                    {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                </button>

                {/* 🔹 Навигация для десктопа */}
                <nav className={`${styles.nav} ${styles.desktopNav}`}>
                    {isAuthenticated ? renderAuthNavigation() : renderGuestNavigation()}
                </nav>

                {/* 🔹 Мобильное меню */}
                {mobileMenuOpen && (
                    <nav className={`${styles.nav} ${styles.mobileNav}`}>
                        {isAuthenticated ? renderAuthNavigation() : renderGuestNavigation()}
                    </nav>
                )}
            </div>

            {/* 🔹 Оверлей для мобильного меню */}
            {mobileMenuOpen && (
                <div
                    className={styles.mobileOverlay}
                    onClick={() => setMobileMenuOpen(false)}
                />
            )}
        </header>
    );
}