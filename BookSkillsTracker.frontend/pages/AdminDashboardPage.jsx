// AdminDashboardPage.jsx
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    userBookApi,
    userSkillApi,
    authApi
} from '../api/api';
import styles from '../styles/AdminDashboardPage.module.css'; // Используем модульные стили

export default function AdminDashboardPage({ user, onLogout }) {
    const navigate = useNavigate();
    const [stats, setStats] = useState({
        totalBooks: 0,
        totalUsers: 0,
        totalSkills: 0,
        totalReading: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            setLoading(true);
            try {
                // Здесь будут реальные API запросы
                // Пока используем моковые данные
                const mockStats = {
                    totalBooks: 24,
                    totalUsers: 156,
                    totalSkills: 48,
                    totalReading: 89
                };
                setStats(mockStats);
            } catch (error) {
                console.error('Ошибка загрузки статистики:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    if (loading) {
        return (
            <div className={styles.page}>
                <main className={styles.main}>
                    <div className={styles.container}>
                        <div className={styles.loadingContainer}>
                            <div className={styles.spinner}></div>
                            <p className={styles.loadingText}>Загружаем статистику...</p>
                        </div>
                    </div>
                </main>
            </div>
        );
    }

    return (
        <div className={styles.page}>
            <main className={styles.main}>
                <div className={styles.container}>
                    {/* Заголовок */}
                    <div className={styles.header}>
                        <div className={styles.headerContent}>
                            <h1 className={styles.title}>🎯 Административная панель</h1>
                            <p className={styles.subtitle}>
                                Управление Book Skills Tracker - статистика и инструменты администратора
                            </p>
                        </div>
                    </div>

                    {/* Статистика */}
                    <div className={styles.statsGrid}>
                        <div className={`${styles.statCard} ${styles.statCardBlue}`}>
                            <div className={styles.statIcon}>📚</div>
                            <div className={styles.statContent}>
                                <div className={styles.statNumber}>{stats.totalBooks}</div>
                                <div className={styles.statLabel}>Всего книг</div>
                            </div>
                        </div>
                        <div className={`${styles.statCard} ${styles.statCardGreen}`}>
                            <div className={styles.statIcon}>👥</div>
                            <div className={styles.statContent}>
                                <div className={styles.statNumber}>{stats.totalUsers}</div>
                                <div className={styles.statLabel}>Пользователей</div>
                            </div>
                        </div>
                        <div className={`${styles.statCard} ${styles.statCardPurple}`}>
                            <div className={styles.statIcon}>💡</div>
                            <div className={styles.statContent}>
                                <div className={styles.statNumber}>{stats.totalSkills}</div>
                                <div className={styles.statLabel}>Навыков</div>
                            </div>
                        </div>
                        <div className={`${styles.statCard} ${styles.statCardOrange}`}>
                            <div className={styles.statIcon}>📖</div>
                            <div className={styles.statContent}>
                                <div className={styles.statNumber}>{stats.totalReading}</div>
                                <div className={styles.statLabel}>Активных чтений</div>
                            </div>
                        </div>
                    </div>

                    {/* Действия администратора */}
                    <div className={styles.section}>
                        <h2 className={styles.sectionTitle}>⚙️ Инструменты управления</h2>

                        <div className={styles.actionsGrid}>
                            <div className={styles.actionCard} onClick={() => navigate('/admin/books')}>
                                <div className={styles.actionIcon}>📚</div>
                                <div className={styles.actionContent}>
                                    <h3>Управление книгами</h3>
                                    <p>Добавляйте, редактируйте и удаляйте книги в каталоге</p>
                                </div>
                            </div>

                            <div className={styles.actionCard} onClick={() => navigate('/admin/skills')}>
                                <div className={styles.actionIcon}>💡</div>
                                <div className={styles.actionContent}>
                                    <h3>Управление навыками</h3>
                                    <p>Создавайте и редактируйте навыки для книг</p>
                                </div>
                            </div>

                            <div className={styles.actionCard} onClick={() => alert('Функция в разработке')}>
                                <div className={styles.actionIcon}>👥</div>
                                <div className={styles.actionContent}>
                                    <h3>Управление пользователями</h3>
                                    <p>Просмотр и управление пользователями системы</p>
                                </div>
                            </div>

                            <div className={styles.actionCard} onClick={() => alert('Функция в разработке')}>
                                <div className={styles.actionIcon}>📊</div>
                                <div className={styles.actionContent}>
                                    <h3>Аналитика</h3>
                                    <p>Детальная статистика и аналитические отчеты</p>
                                </div>
                            </div>

                            <div className={styles.actionCard} onClick={() => alert('Функция в разработке')}>
                                <div className={styles.actionIcon}>⚙️</div>
                                <div className={styles.actionContent}>
                                    <h3>Настройки системы</h3>
                                    <p>Конфигурация приложения и параметры</p>
                                </div>
                            </div>

                            <div className={styles.actionCard} onClick={() => navigate('/')}>
                                <div className={styles.actionIcon}>🔍</div>
                                <div className={styles.actionContent}>
                                    <h3>Просмотр каталога</h3>
                                    <p>Перейти к просмотру книг как обычный пользователь</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Быстрые действия */}
                    <div className={styles.section}>
                        <h2 className={styles.sectionTitle}>🚀 Быстрые действия</h2>
                        <div className={styles.quickActions}>
                            <button
                                className={styles.quickActionButtonPrimary}
                                onClick={() => navigate('/admin/books/add')}
                            >
                                + Добавить книгу
                            </button>
                            <button
                                className={styles.quickActionButtonSecondary}
                                onClick={() => navigate('/admin/skills')}
                            >
                                + Создать навык
                            </button>
                            <button
                                className={styles.quickActionButtonSuccess}
                                onClick={() => alert('Функция в разработке')}
                            >
                                📊 Сгенерировать отчет
                            </button>
                        </div>
                    </div>

                    {/* Недавняя активность */}
                    <div className={styles.section}>
                        <h2 className={styles.sectionTitle}>📈 Недавняя активность</h2>
                        <div className={styles.activityList}>
                            <div className={styles.activityItem}>
                                <div className={styles.activityIcon}>📚</div>
                                <div className={styles.activityContent}>
                                    <p><strong>Новая книга добавлена</strong> - "React для начинающих"</p>
                                    <span className={styles.activityTime}>2 часа назад</span>
                                </div>
                            </div>
                            <div className={styles.activityItem}>
                                <div className={styles.activityIcon}>👥</div>
                                <div className={styles.activityContent}>
                                    <p><strong>Новый пользователь</strong> - user123 зарегистрировался</p>
                                    <span className={styles.activityTime}>5 часов назад</span>
                                </div>
                            </div>
                            <div className={styles.activityItem}>
                                <div className={styles.activityIcon}>💡</div>
                                <div className={styles.activityContent}>
                                    <p><strong>Навык обновлен</strong> - "JavaScript" изменен</p>
                                    <span className={styles.activityTime}>Вчера</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}