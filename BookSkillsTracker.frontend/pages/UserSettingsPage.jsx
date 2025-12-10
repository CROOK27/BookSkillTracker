import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { getUserByToken, updateUserProfile, updatePassword } from '../api/api';
import styles from '../styles/UserSettingsPage.module.css';

export default function UserSettingsPage({ user, onLogout }) {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        firstname: '',
        lastname: '',
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
        bio: '',
        readingPreferences: '',
        notificationsEnabled: true,
        emailNotifications: true
    });

    const [userInfo, setUserInfo] = useState(user || {});
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        const fetchUserData = async () => {
            try {
                setLoading(true);
                const token = localStorage.getItem('book_access_token');

                if (token) {
                    const response = await getUserByToken(token);
                    if (response.success) {
                        const userData = response.data;
                        setUserInfo(userData);
                        setFormData({
                            username: userData.username || '',
                            email: userData.email || '',
                            firstname: userData.firstname || '',
                            lastname: userData.lastname || '',
                            currentPassword: '',
                            newPassword: '',
                            confirmPassword: '',
                            bio: userData.bio || '',
                            readingPreferences: userData.readingPreferences || '',
                            notificationsEnabled: userData.notificationsEnabled !== false,
                            emailNotifications: userData.emailNotifications !== false
                        });
                    }
                }
            } catch (error) {
                console.error('Ошибка загрузки данных пользователя:', error);
                setError('Не удалось загрузить данные профиля');
            } finally {
                setLoading(false);
            }
        };

        fetchUserData();
    }, [user]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
        setError('');
        setSuccess('');
    };

    const validateForm = () => {
        // Проверка пароля
        if (formData.newPassword || formData.confirmPassword) {
            if (!formData.currentPassword) {
                setError('Введите текущий пароль для изменения пароля');
                return false;
            }

            if (formData.newPassword.length < 6) {
                setError('Новый пароль должен содержать минимум 6 символов');
                return false;
            }

            if (formData.newPassword !== formData.confirmPassword) {
                setError('Новый пароль и подтверждение не совпадают');
                return false;
            }
        }

        if (!formData.email.trim()) {
            setError('Email обязателен для заполнения');
            return false;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            setError('Введите корректный email');
            return false;
        }

        return true;
    };

    const handleProfileUpdate = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (!validateForm()) {
            return;
        }

        setSaving(true);
        try {
            // Обновление основных данных
            const profileData = {
                username: formData.username.trim(),
                email: formData.email.trim(),
                firstname: formData.firstname.trim(),
                lastname: formData.lastname.trim(),
                bio: formData.bio.trim(),
                readingPreferences: formData.readingPreferences.trim(),
                notificationsEnabled: formData.notificationsEnabled,
                emailNotifications: formData.emailNotifications
            };

            const profileResponse = await updateUserProfile(userInfo.id, profileData);

            if (!profileResponse.success) {
                setError(profileResponse.error || 'Ошибка обновления профиля');
                setSaving(false);
                return;
            }

            // Обновление пароля (если указан)
            if (formData.newPassword) {
                const passwordData = {
                    currentPassword: formData.currentPassword,
                    newPassword: formData.newPassword
                };

                const passwordResponse = await updatePassword(userInfo.id, passwordData);

                if (!passwordResponse.success) {
                    setError(passwordResponse.error || 'Ошибка изменения пароля');
                    setSaving(false);
                    return;
                }
            }

            setSuccess('Профиль успешно обновлен!');
            setFormData(prev => ({
                ...prev,
                currentPassword: '',
                newPassword: '',
                confirmPassword: ''
            }));

            // Обновляем информацию о пользователе
            const token = localStorage.getItem('book_access_token');
            if (token) {
                const updatedResponse = await getUserByToken(token);
                if (updatedResponse.success) {
                    setUserInfo(updatedResponse.data);
                }
            }

        } catch (error) {
            console.error('Ошибка при обновлении профиля:', error);
            setError('Произошла ошибка сервера. Попробуйте позже.');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className={styles.page}>
                <Header isAuthenticated={true} user={userInfo} onLogout={onLogout} />
                <main className={styles.main}>
                    <div className={styles.container}>
                        <div className={styles.loadingContainer}>
                            <div className={styles.spinner}></div>
                            <p>Загрузка настроек профиля...</p>
                        </div>
                    </div>
                </main>
                <Footer />
            </div>
        );
    }

    return (
        <div className={styles.page}>

            <main className={styles.main}>
                <div className={styles.container}>
                    <div className={styles.settingsContainer}>
                        <div className={styles.sidebar}>
                            <div className={styles.userCard}>
                                <div className={styles.userAvatar}>
                                    <span className={styles.avatarText}>
                                        {userInfo.firstname?.[0] || userInfo.username?.[0] || 'U'}
                                    </span>
                                </div>
                                <h3 className={styles.userName}>
                                    {userInfo.firstname && userInfo.lastname
                                        ? `${userInfo.firstname} ${userInfo.lastname}`
                                        : userInfo.username || 'Пользователь'}
                                </h3>
                                <p className={styles.userEmail}>{userInfo.email}</p>
                                <p className={styles.userRole}>
                                    {userInfo.role === 'ADMIN' ? '👑 Администратор' : '👤 Пользователь'}
                                </p>
                            </div>

                            <nav className={styles.settingsNav}>
                                <button
                                    className={styles.navButton}
                                    onClick={() => document.getElementById('profile-section').scrollIntoView({ behavior: 'smooth' })}
                                >
                                    👤 Основная информация
                                </button>
                                <button
                                    className={styles.navButton}
                                    onClick={() => document.getElementById('password-section').scrollIntoView({ behavior: 'smooth' })}
                                >
                                    🔒 Безопасность
                                </button>
                                <button
                                    className={styles.navButton}
                                    onClick={() => document.getElementById('preferences-section').scrollIntoView({ behavior: 'smooth' })}
                                >
                                    ⚙️ Настройки
                                </button>
                                <button
                                    className={styles.navButton}
                                    onClick={() => navigate('/profile')}
                                >
                                    ← Назад в профиль
                                </button>
                            </nav>
                        </div>

                        <div className={styles.content}>
                            <div className={styles.headerSection}>
                                <h1 className={styles.title}>Настройки профиля</h1>
                                <p className={styles.subtitle}>
                                    Управляйте вашей учетной записью и настройками Book Skills Tracker
                                </p>
                            </div>

                            {error && (
                                <div className={styles.errorMessage}>
                                    ⚠️ {error}
                                </div>
                            )}

                            {success && (
                                <div className={styles.successMessage}>
                                    ✅ {success}
                                </div>
                            )}

                            <form onSubmit={handleProfileUpdate} className={styles.settingsForm}>
                                {/* Основная информация */}
                                <div id="profile-section" className={styles.formSection}>
                                    <h2 className={styles.sectionTitle}>👤 Основная информация</h2>

                                    <div className={styles.formGroup}>
                                        <label htmlFor="username" className={styles.label}>
                                            Имя пользователя
                                        </label>
                                        <input
                                            type="text"
                                            id="username"
                                            name="username"
                                            value={formData.username}
                                            onChange={handleChange}
                                            className={styles.input}
                                            placeholder="Введите имя пользователя"
                                        />
                                    </div>

                                    <div className={styles.formRow}>
                                        <div className={styles.formGroup}>
                                            <label htmlFor="firstname" className={styles.label}>
                                                Имя
                                            </label>
                                            <input
                                                type="text"
                                                id="firstname"
                                                name="firstname"
                                                value={formData.firstname}
                                                onChange={handleChange}
                                                className={styles.input}
                                                placeholder="Ваше имя"
                                            />
                                        </div>
                                        <div className={styles.formGroup}>
                                            <label htmlFor="lastname" className={styles.label}>
                                                Фамилия
                                            </label>
                                            <input
                                                type="text"
                                                id="lastname"
                                                name="lastname"
                                                value={formData.lastname}
                                                onChange={handleChange}
                                                className={styles.input}
                                                placeholder="Ваша фамилия"
                                            />
                                        </div>
                                    </div>

                                    <div className={styles.formGroup}>
                                        <label htmlFor="email" className={styles.label}>
                                            Email адрес *
                                        </label>
                                        <input
                                            type="email"
                                            id="email"
                                            name="email"
                                            value={formData.email}
                                            onChange={handleChange}
                                            className={styles.input}
                                            placeholder="example@email.com"
                                            required
                                        />
                                    </div>

                                    <div className={styles.formGroup}>
                                        <label htmlFor="bio" className={styles.label}>
                                            О себе
                                        </label>
                                        <textarea
                                            id="bio"
                                            name="bio"
                                            value={formData.bio}
                                            onChange={handleChange}
                                            className={styles.textarea}
                                            placeholder="Расскажите немного о себе и ваших читательских интересах..."
                                            rows="4"
                                        />
                                    </div>

                                    <div className={styles.formGroup}>
                                        <label htmlFor="readingPreferences" className={styles.label}>
                                            Читательские предпочтения
                                        </label>
                                        <textarea
                                            id="readingPreferences"
                                            name="readingPreferences"
                                            value={formData.readingPreferences}
                                            onChange={handleChange}
                                            className={styles.textarea}
                                            placeholder="Какие жанры, авторы или темы вам интересны? Это поможет в рекомендациях книг."
                                            rows="3"
                                        />
                                    </div>
                                </div>

                                {/* Безопасность */}
                                <div id="password-section" className={styles.formSection}>
                                    <h2 className={styles.sectionTitle}>🔒 Безопасность</h2>

                                    <div className={styles.formGroup}>
                                        <label htmlFor="currentPassword" className={styles.label}>
                                            Текущий пароль
                                        </label>
                                        <input
                                            type="password"
                                            id="currentPassword"
                                            name="currentPassword"
                                            value={formData.currentPassword}
                                            onChange={handleChange}
                                            className={styles.input}
                                            placeholder="Введите текущий пароль"
                                        />
                                        <p className={styles.helperText}>
                                            Требуется только если меняете пароль
                                        </p>
                                    </div>

                                    <div className={styles.formRow}>
                                        <div className={styles.formGroup}>
                                            <label htmlFor="newPassword" className={styles.label}>
                                                Новый пароль
                                            </label>
                                            <input
                                                type="password"
                                                id="newPassword"
                                                name="newPassword"
                                                value={formData.newPassword}
                                                onChange={handleChange}
                                                className={styles.input}
                                                placeholder="Минимум 6 символов"
                                                minLength="6"
                                            />
                                        </div>
                                        <div className={styles.formGroup}>
                                            <label htmlFor="confirmPassword" className={styles.label}>
                                                Подтверждение пароля
                                            </label>
                                            <input
                                                type="password"
                                                id="confirmPassword"
                                                name="confirmPassword"
                                                value={formData.confirmPassword}
                                                onChange={handleChange}
                                                className={styles.input}
                                                placeholder="Повторите новый пароль"
                                            />
                                        </div>
                                    </div>

                                    <div className={styles.passwordRequirements}>
                                        <p><strong>Требования к паролю:</strong></p>
                                        <ul>
                                            <li>✓ Минимум 6 символов</li>
                                            <li>✓ Рекомендуется использовать буквы, цифры и специальные символы</li>
                                            <li>✓ Не используйте простые пароли (123456, qwerty и т.д.)</li>
                                        </ul>
                                    </div>
                                </div>

                                {/* Настройки */}
                                <div id="preferences-section" className={styles.formSection}>
                                    <h2 className={styles.sectionTitle}>⚙️ Настройки приложения</h2>

                                    <div className={styles.checkboxGroup}>
                                        <label className={styles.checkboxLabel}>
                                            <input
                                                type="checkbox"
                                                name="notificationsEnabled"
                                                checked={formData.notificationsEnabled}
                                                onChange={handleChange}
                                                className={styles.checkbox}
                                            />
                                            <span className={styles.checkboxText}>
                                                Включить уведомления в приложении
                                            </span>
                                        </label>
                                        <p className={styles.checkboxDescription}>
                                            Получайте уведомления о новых рекомендациях, напоминаниях о чтении и достижениях
                                        </p>
                                    </div>

                                    <div className={styles.checkboxGroup}>
                                        <label className={styles.checkboxLabel}>
                                            <input
                                                type="checkbox"
                                                name="emailNotifications"
                                                checked={formData.emailNotifications}
                                                onChange={handleChange}
                                                className={styles.checkbox}
                                            />
                                            <span className={styles.checkboxText}>
                                                Включить email уведомления
                                            </span>
                                        </label>
                                        <p className={styles.checkboxDescription}>
                                            Получайте еженедельные отчеты о прогрессе чтения и новостные рассылки
                                        </p>
                                    </div>
                                </div>

                                {/* Кнопки */}
                                <div className={styles.formActions}>
                                    <button
                                        type="submit"
                                        className={styles.submitButton}
                                        disabled={saving}
                                    >
                                        {saving ? (
                                            <>
                                                <span className={styles.buttonSpinner}></span>
                                                Сохранение...
                                            </>
                                        ) : (
                                            'Сохранить изменения'
                                        )}
                                    </button>
                                    <button
                                        type="button"
                                        className={styles.cancelButton}
                                        onClick={() => navigate('/profile')}
                                        disabled={saving}
                                    >
                                        Отмена
                                    </button>
                                </div>
                            </form>

                            {/* Опасная зона */}
                            <div className={styles.dangerZone}>
                                <h3 className={styles.dangerTitle}>⚠️ Опасная зона</h3>
                                <div className={styles.dangerActions}>
                                    <button
                                        className={styles.deleteButton}
                                        onClick={() => {
                                            if (window.confirm('Вы уверены, что хотите удалить аккаунт? Это действие нельзя отменить.')) {
                                                alert('Функция удаления аккаунта временно недоступна');
                                            }
                                        }}
                                    >
                                        Удалить аккаунт
                                    </button>
                                    <button
                                        className={styles.exportButton}
                                        onClick={() => {
                                            alert('Экспорт данных в разработке');
                                        }}
                                    >
                                        Экспортировать мои данные
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}