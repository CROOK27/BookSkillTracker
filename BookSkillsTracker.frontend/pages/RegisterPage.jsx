// RegisterPage.jsx
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { authApi } from '../api/api'; // Изменение здесь
import styles from '../styles/RegisterPage.module.css';

export default function RegisterPage({ onRegister }) {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        confirmPassword: '',
        firstname: '',
        lastname: ''
    });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const validateForm = () => {
        if (!formData.username.trim()) {
            setError('Введите имя пользователя');
            return false;
        }

        if (!formData.email.trim()) {
            setError('Введите email');
            return false;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            setError('Введите корректный email');
            return false;
        }

        if (!formData.password) {
            setError('Введите пароль');
            return false;
        }

        if (formData.password.length < 6) {
            setError('Пароль должен содержать минимум 6 символов');
            return false;
        }

        if (formData.password !== formData.confirmPassword) {
            setError('Пароли не совпадают');
            return false;
        }

        return true;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (!validateForm()) {
            return;
        }

        setLoading(true);
        try {
            const userData = {
                username: formData.username.trim(),
                email: formData.email.trim(),
                password: formData.password,
                firstname: formData.firstname.trim(),
                lastname: formData.lastname.trim(),
                role: 'USER'
            };

            // Используем authApi.register вместо registerUser
            const response = await authApi.register(userData);

            if (response.success) {
                setSuccess('Регистрация успешна! Теперь вы можете войти в систему.');
                setFormData({
                    username: '',
                    email: '',
                    password: '',
                    confirmPassword: '',
                    firstname: '',
                    lastname: ''
                });

                // Автоматически логиним пользователя если API возвращает токен
                if (onRegister && response.data) {
                    // Проверяем, есть ли токены в ответе
                    const hasTokens = response.data.accessToken || response.data.token;

                    if (hasTokens) {
                        setTimeout(() => {
                            onRegister(response.data);
                            navigate('/');
                        }, 1500);
                    } else {
                        // Если токенов нет, перенаправляем на логин
                        setTimeout(() => {
                            navigate('/login');
                        }, 2000);
                    }
                } else {
                    setTimeout(() => {
                        navigate('/login');
                    }, 2000);
                }
            } else {
                setError(response.error || 'Ошибка регистрации. Попробуйте снова.');
            }
        } catch (err) {
            console.error('Ошибка при регистрации:', err);
            setError('Произошла ошибка сервера. Попробуйте позже.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={styles.page}>

            <main className={styles.main}>
                <div className={styles.container}>
                    <div className={styles.registerWrapper}>
                        <div className={styles.registerCard}>
                            <div className={styles.headerSection}>
                                <h1 className={styles.title}>📚 Присоединиться к Book Skills Tracker</h1>
                                <p className={styles.subtitle}>
                                    Создайте аккаунт, чтобы начать отслеживать навыки из прочитанных книг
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

                            <form onSubmit={handleSubmit} className={styles.registerForm}>
                                <div className={styles.formGroup}>
                                    <label htmlFor="username" className={styles.label}>
                                        Имя пользователя *
                                    </label>
                                    <input
                                        type="text"
                                        id="username"
                                        name="username"
                                        value={formData.username}
                                        onChange={handleChange}
                                        className={styles.input}
                                        placeholder="Введите имя пользователя"
                                        required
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
                                    <label htmlFor="password" className={styles.label}>
                                        Пароль *
                                    </label>
                                    <input
                                        type="password"
                                        id="password"
                                        name="password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        className={styles.input}
                                        placeholder="Минимум 6 символов"
                                        required
                                        minLength="6"
                                    />
                                </div>

                                <div className={styles.formGroup}>
                                    <label htmlFor="confirmPassword" className={styles.label}>
                                        Подтверждение пароля *
                                    </label>
                                    <input
                                        type="password"
                                        id="confirmPassword"
                                        name="confirmPassword"
                                        value={formData.confirmPassword}
                                        onChange={handleChange}
                                        className={styles.input}
                                        placeholder="Повторите пароль"
                                        required
                                    />
                                </div>

                                <div className={styles.passwordRequirements}>
                                    <p><strong>Требования к паролю:</strong></p>
                                    <ul>
                                        <li>✓ Минимум 6 символов</li>
                                        <li>✓ Рекомендуется использовать буквы и цифры</li>
                                    </ul>
                                </div>

                                <button
                                    type="submit"
                                    className={styles.submitButton}
                                    disabled={loading}
                                >
                                    {loading ? (
                                        <>
                                            <span className={styles.spinner}></span>
                                            Регистрация...
                                        </>
                                    ) : (
                                        'Создать аккаунт'
                                    )}
                                </button>
                            </form>

                            <div className={styles.loginSection}>
                                <p className={styles.loginText}>
                                    Уже есть аккаунт?{' '}
                                    <Link to="/login" className={styles.loginLink}>
                                        Войти
                                    </Link>
                                </p>
                            </div>

                            <div className={styles.featuresSection}>
                                <h3 className={styles.featuresTitle}>Что вы получите после регистрации:</h3>
                                <div className={styles.featuresGrid}>
                                    <div className={styles.featureItem}>
                                        <div className={styles.featureIcon}>📚</div>
                                        <div className={styles.featureContent}>
                                            <h4>Личная библиотека</h4>
                                            <p>Добавляйте книги и отслеживайте прогресс чтения</p>
                                        </div>
                                    </div>
                                    <div className={styles.featureItem}>
                                        <div className={styles.featureIcon}>💡</div>
                                        <div className={styles.featureContent}>
                                            <h4>Автоматические навыки</h4>
                                            <p>Получайте навыки за каждую прочитанную книгу</p>
                                        </div>
                                    </div>
                                    <div className={styles.featureItem}>
                                        <div className={styles.featureIcon}>📊</div>
                                        <div className={styles.featureContent}>
                                            <h4>Детальная статистика</h4>
                                            <p>Анализируйте свой прогресс и достижения</p>
                                        </div>
                                    </div>
                                    <div className={styles.featureItem}>
                                        <div className={styles.featureIcon}>🎯</div>
                                        <div className={styles.featureContent}>
                                            <h4>Персональные рекомендации</h4>
                                            <p>Получайте книги, которые развивают нужные навыки</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}