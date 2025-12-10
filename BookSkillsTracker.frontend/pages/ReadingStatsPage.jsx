import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import {
    getUserBooks,        // Теперь эта функция будет доступна
    getUserSkills,       // Теперь эта функция будет доступна
    getUserReadingStats  // Теперь эта функция будет доступна
} from '../api/api';
import '../styles/ReadingStatsPage.css';

export default function ReadingStatsPage({ user, onLogout }) {
    const navigate = useNavigate();
    const [readingStats, setReadingStats] = useState({});
    const [userBooks, setUserBooks] = useState([]);
    const [userSkills, setUserSkills] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedPeriod, setSelectedPeriod] = useState('all'); // Добавлено отсутствующее состояние

    useEffect(() => {
        const fetchData = async () => {
            if (!user) return;

            setLoading(true);
            try {
                // Загружаем статистику
                const statsResponse = await getUserReadingStats(user.id);
                if (statsResponse.success) {
                    setReadingStats(statsResponse.data || {});
                }

                // Загружаем книги пользователя
                const booksResponse = await getUserBooks(user.id);
                if (booksResponse.success) {
                    setUserBooks(booksResponse.data || []);
                }

                // Загружаем навыки пользователя
                const skillsResponse = await getUserSkills(user.id);
                if (skillsResponse.success) {
                    setUserSkills(skillsResponse.data || []);
                }
            } catch (error) {
                console.error('Ошибка загрузки статистики:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [user]);

    // 🔹 Рассчитываем дополнительную статистику
    const calculateAdditionalStats = () => {
        const totalPages = userBooks.reduce((sum, book) => sum + (book.pages || 0), 0);
        const booksWithRating = userBooks.filter(book => book.rating);
        const averageRating = booksWithRating.length > 0
            ? booksWithRating.reduce((sum, book) => sum + book.rating, 0) / booksWithRating.length
            : 0;

        // Рассчитываем прочитанные книги по месяцам (для графика)
        const monthlyProgress = {};
        userBooks.forEach(book => {
            if (book.completedAt) {
                const date = new Date(book.completedAt);
                const monthYear = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;

                if (!monthlyProgress[monthYear]) {
                    monthlyProgress[monthYear] = {
                        books: 0,
                        pages: 0
                    };
                }
                monthlyProgress[monthYear].books += 1;
                monthlyProgress[monthYear].pages += (book.pages || 0);
            }
        });

        return {
            totalPages,
            averageRating: averageRating.toFixed(1),
            pagesPerBook: userBooks.length > 0 ? Math.round(totalPages / userBooks.length) : 0,
            monthlyProgress: Object.entries(monthlyProgress)
                .sort(([a], [b]) => a.localeCompare(b))
                .map(([month, data]) => ({
                    month,
                    ...data
                }))
        };
    };

    const additionalStats = calculateAdditionalStats();

    // 🔹 Рассчитываем прогресс по навыкам
    const getSkillsProgress = () => {
        const skillCategories = {};

        userSkills.forEach(skill => {
            const category = skill.category || 'other';
            if (!skillCategories[category]) {
                skillCategories[category] = {
                    count: 0,
                    averageConfidence: 0,
                    totalConfidence: 0
                };
            }
            skillCategories[category].count += 1;
            skillCategories[category].totalConfidence += (skill.confidenceLevel || 0);
        });

        // Рассчитываем среднюю уверенность
        Object.keys(skillCategories).forEach(category => {
            if (skillCategories[category].count > 0) {
                skillCategories[category].averageConfidence =
                    skillCategories[category].totalConfidence / skillCategories[category].count;
            }
        });

        return skillCategories;
    };

    const skillsProgress = getSkillsProgress();

    // 🔹 Получаем иконку для категории
    const getCategoryIcon = (category) => {
        const iconMap = {
            'technical': '💻',
            'soft': '🤝',
            'creative': '🎨',
            'business': '💰',
            'science': '🔬',
            'personal': '🌟',
            'other': '📚'
        };
        return iconMap[category] || '📖';
    };

    // 🔹 Получаем цвет для категории
    const getCategoryColor = (category) => {
        const colorMap = {
            'technical': '#2196F3',
            'soft': '#4CAF50',
            'creative': '#9C27B0',
            'business': '#FF9800',
            'science': '#00BCD4',
            'personal': '#FF5722',
            'other': '#795548'
        };
        return colorMap[category] || '#9E9E9E';
    };

    // 🔹 Фильтруем книги по периоду
    const getFilteredBooks = () => {
        if (selectedPeriod === 'all') return userBooks;

        const now = new Date();
        let cutoffDate = new Date();

        switch (selectedPeriod) {
            case 'week':
                cutoffDate.setDate(now.getDate() - 7);
                break;
            case 'month':
                cutoffDate.setMonth(now.getMonth() - 1);
                break;
            case 'year':
                cutoffDate.setFullYear(now.getFullYear() - 1);
                break;
            default:
                return userBooks;
        }

        return userBooks.filter(book => {
            const bookDate = new Date(book.addedAt || book.createdAt || now);
            return bookDate >= cutoffDate;
        });
    };

    const filteredBooks = getFilteredBooks();

    if (loading) {
        return (
            <div className="page">
                <Header isAuthenticated={true} user={user} onLogout={onLogout} />
                <main className="main">
                    <div className="container">
                        <div className="loading-container">
                            <div className="spinner"></div>
                            <p>Загружаем статистику чтения...</p>
                        </div>
                    </div>
                </main>
                <Footer />
            </div>
        );
    }

    return (
        <div className="page">

            <main className="main">
                <div className="container">
                    {/* Заголовок */}
                    <div className="header-section">
                        <h1 className="title">📊 Статистика чтения</h1>
                        <p className="subtitle">
                            Анализируйте ваш прогресс, достижения и развитие навыков
                        </p>
                    </div>

                    {/* Периоды */}
                    <div className="period-selector">
                        <button
                            className={`period-button ${selectedPeriod === 'week' ? 'active' : ''}`}
                            onClick={() => setSelectedPeriod('week')}
                        >
                            📅 Неделя
                        </button>
                        <button
                            className={`period-button ${selectedPeriod === 'month' ? 'active' : ''}`}
                            onClick={() => setSelectedPeriod('month')}
                        >
                            📅 Месяц
                        </button>
                        <button
                            className={`period-button ${selectedPeriod === 'year' ? 'active' : ''}`}
                            onClick={() => setSelectedPeriod('year')}
                        >
                            📅 Год
                        </button>
                        <button
                            className={`period-button ${selectedPeriod === 'all' ? 'active' : ''}`}
                            onClick={() => setSelectedPeriod('all')}
                        >
                            📅 Все время
                        </button>
                    </div>

                    {/* Основная статистика */}
                    <div className="main-stats">
                        <div className="big-stat-card">
                            <div className="stat-icon">📚</div>
                            <div className="stat-content">
                                <div className="stat-number">{readingStats.totalBooks || 0}</div>
                                <div className="stat-label">Всего книг</div>
                                <div className="stat-change">
                                    +{filteredBooks.length} за период
                                </div>
                            </div>
                        </div>
                        <div className="big-stat-card">
                            <div className="stat-icon">✅</div>
                            <div className="stat-content">
                                <div className="stat-number">{readingStats.completed || 0}</div>
                                <div className="stat-label">Прочитано</div>
                                <div className="stat-percentage">
                                    {readingStats.totalBooks ?
                                        Math.round((readingStats.completed || 0) / readingStats.totalBooks * 100) : 0}% успеха
                                </div>
                            </div>
                        </div>
                        <div className="big-stat-card">
                            <div className="stat-icon">📄</div>
                            <div className="stat-content">
                                <div className="stat-number">{additionalStats.totalPages.toLocaleString()}</div>
                                <div className="stat-label">Всего страниц</div>
                                <div className="stat-average">
                                    ~{additionalStats.pagesPerBook} стр./книга
                                </div>
                            </div>
                        </div>
                        <div className="big-stat-card">
                            <div className="stat-icon">⭐</div>
                            <div className="stat-content">
                                <div className="stat-number">{additionalStats.averageRating}</div>
                                <div className="stat-label">Средний рейтинг</div>
                                <div className="stat-stars">
                                    {'⭐'.repeat(Math.floor(parseFloat(additionalStats.averageRating)))}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Детальная статистика */}
                    <div className="detailed-stats">
                        {/* Прогресс по статусам */}
                        <div className="stat-section">
                            <h3 className="section-title">📈 Прогресс по статусам книг</h3>
                            <div className="status-progress">
                                <div className="progress-item">
                                    <div className="progress-header">
                                        <span className="progress-label">Читаю сейчас</span>
                                        <span className="progress-value">{readingStats.reading || 0}</span>
                                    </div>
                                    <div className="progress-bar">
                                        <div
                                            className="progress-fill reading"
                                            style={{
                                                width: `${readingStats.totalBooks ?
                                                    ((readingStats.reading || 0) / readingStats.totalBooks * 100) : 0}%`
                                            }}
                                        ></div>
                                    </div>
                                    <div className="progress-percentage">
                                        {readingStats.totalBooks ?
                                            Math.round((readingStats.reading || 0) / readingStats.totalBooks * 100) : 0}%
                                    </div>
                                </div>

                                <div className="progress-item">
                                    <div className="progress-header">
                                        <span className="progress-label">Хочу прочитать</span>
                                        <span className="progress-value">{readingStats.wantToRead || 0}</span>
                                    </div>
                                    <div className="progress-bar">
                                        <div
                                            className="progress-fill want-to-read"
                                            style={{
                                                width: `${readingStats.totalBooks ?
                                                    ((readingStats.wantToRead || 0) / readingStats.totalBooks * 100) : 0}%`
                                            }}
                                        ></div>
                                    </div>
                                    <div className="progress-percentage">
                                        {readingStats.totalBooks ?
                                            Math.round((readingStats.wantToRead || 0) / readingStats.totalBooks * 100) : 0}%
                                    </div>
                                </div>

                                <div className="progress-item">
                                    <div className="progress-header">
                                        <span className="progress-label">Прочитано</span>
                                        <span className="progress-value">{readingStats.completed || 0}</span>
                                    </div>
                                    <div className="progress-bar">
                                        <div
                                            className="progress-fill completed"
                                            style={{
                                                width: `${readingStats.totalBooks ?
                                                    ((readingStats.completed || 0) / readingStats.totalBooks * 100) : 0}%`
                                            }}
                                        ></div>
                                    </div>
                                    <div className="progress-percentage">
                                        {readingStats.totalBooks ?
                                            Math.round((readingStats.completed || 0) / readingStats.totalBooks * 100) : 0}%
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Статистика по навыкам */}
                        <div className="stat-section">
                            <h3 className="section-title">💡 Прогресс по навыкам</h3>
                            <div className="skills-stats">
                                <div className="skills-summary">
                                    <div className="skill-stat">
                                        <div className="skill-stat-number">{userSkills.length}</div>
                                        <div className="skill-stat-label">Всего навыков</div>
                                    </div>
                                    <div className="skill-stat">
                                        <div className="skill-stat-number">
                                            {Object.keys(skillsProgress).length}
                                        </div>
                                        <div className="skill-stat-label">Категорий</div>
                                    </div>
                                    <div className="skill-stat">
                                        <div className="skill-stat-number">
                                            {userSkills.length > 0 ?
                                                Math.round(userSkills.reduce((sum, skill) => sum + (skill.confidenceLevel || 0), 0) / userSkills.length) : 0
                                            }/10
                                        </div>
                                        <div className="skill-stat-label">Средняя уверенность</div>
                                    </div>
                                </div>

                                <div className="categories-chart">
                                    <h4>Распределение по категориям:</h4>
                                    <div className="categories-list">
                                        {Object.entries(skillsProgress).map(([category, data]) => (
                                            <div key={category} className="category-item">
                                                <div className="category-header">
                                                    <span className="category-icon">
                                                        {getCategoryIcon(category)}
                                                    </span>
                                                    <span className="category-name">
                                                        {category === 'technical' ? 'Технические' :
                                                            category === 'soft' ? 'Soft Skills' :
                                                                category === 'creative' ? 'Творческие' :
                                                                    category === 'business' ? 'Бизнес' :
                                                                        category === 'science' ? 'Научные' :
                                                                            category === 'personal' ? 'Личностный рост' :
                                                                                'Другие'}
                                                    </span>
                                                    <span className="category-count">
                                                        {data.count}
                                                    </span>
                                                </div>
                                                <div className="category-bar">
                                                    <div
                                                        className="category-fill"
                                                        style={{
                                                            width: `${userSkills.length ? (data.count / userSkills.length * 100) : 0}%`,
                                                            backgroundColor: getCategoryColor(category)
                                                        }}
                                                    ></div>
                                                </div>
                                                <div className="category-info">
                                                    <span className="category-confidence">
                                                        Уверенность: {data.averageConfidence.toFixed(1)}/10
                                                    </span>
                                                    <span className="category-percentage">
                                                        {userSkills.length ? Math.round(data.count / userSkills.length * 100) : 0}%
                                                    </span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* График активности */}
                        {additionalStats.monthlyProgress.length > 0 && (
                            <div className="stat-section">
                                <h3 className="section-title">📅 Активность чтения по месяцам</h3>
                                <div className="activity-chart">
                                    <div className="chart-container">
                                        {additionalStats.monthlyProgress.slice(-6).map((item, index) => {
                                            const maxBooks = Math.max(...additionalStats.monthlyProgress.map(p => p.books));
                                            const heightPercentage = maxBooks > 0 ? (item.books / maxBooks * 100) : 0;

                                            return (
                                                <div key={index} className="chart-column">
                                                    <div
                                                        className="chart-bar"
                                                        style={{ height: `${heightPercentage}%` }}
                                                        title={`${item.books} книг, ${item.pages} страниц`}
                                                    >
                                                        <div className="chart-value">{item.books}</div>
                                                    </div>
                                                    <div className="chart-label">
                                                        {item.month.split('-')[1]}/{item.month.split('-')[0].slice(2)}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                    <div className="chart-legend">
                                        <div className="legend-item">
                                            <div className="legend-color" style={{ backgroundColor: '#667eea' }}></div>
                                            <span>Количество прочитанных книг</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Топ книг */}
                        {userBooks.filter(book => book.rating && book.rating >= 4).length > 0 && (
                            <div className="stat-section">
                                <h3 className="section-title">⭐ Ваши любимые книги</h3>
                                <div className="top-books">
                                    {userBooks
                                        .filter(book => book.rating && book.rating >= 4)
                                        .sort((a, b) => b.rating - a.rating)
                                        .slice(0, 5)
                                        .map((book, index) => (
                                            <div key={book.id || index} className="top-book-card">
                                                <div className="book-rank">{index + 1}</div>
                                                <div className="book-cover">
                                                    {book.coverImage || book.coverImageUrl ? (
                                                        <img
                                                            src={book.coverImage || book.coverImageUrl}
                                                            alt={book.title}
                                                            onClick={() => navigate(`/book/${book.id}`)}
                                                        />
                                                    ) : (
                                                        <div
                                                            className="book-cover-placeholder"
                                                            onClick={() => navigate(`/book/${book.id}`)}
                                                        >
                                                            📖
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="book-info">
                                                    <h4
                                                        className="book-title"
                                                        onClick={() => navigate(`/book/${book.id}`)}
                                                    >
                                                        {book.title}
                                                    </h4>
                                                    <p className="book-author">{book.author}</p>
                                                    <div className="book-meta">
                                                        <div className="book-rating">
                                                            {'⭐'.repeat(Math.floor(book.rating || 0))}
                                                            <span className="rating-value">
                                                                {book.rating?.toFixed(1)}
                                                            </span>
                                                        </div>
                                                        {book.pages && (
                                                            <span className="book-pages">
                                                                📄 {book.pages} стр.
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                </div>
                            </div>
                        )}

                        {/* Достижения */}
                        <div className="stat-section">
                            <h3 className="section-title">🏆 Достижения</h3>
                            <div className="achievements">
                                <div className={`achievement ${readingStats.completed >= 1 ? 'unlocked' : ''}`}>
                                    <div className="achievement-icon">
                                        {readingStats.completed >= 1 ? '📖' : '🔒'}
                                    </div>
                                    <div className="achievement-info">
                                        <h4>Первая книга</h4>
                                        <p>Прочитали свою первую книгу</p>
                                    </div>
                                    <div className="achievement-status">
                                        {readingStats.completed >= 1 ? '✅ Получено' : '🔒 Заблокировано'}
                                    </div>
                                </div>

                                <div className={`achievement ${userSkills.length >= 10 ? 'unlocked' : ''}`}>
                                    <div className="achievement-icon">
                                        {userSkills.length >= 10 ? '💪' : '🔒'}
                                    </div>
                                    <div className="achievement-info">
                                        <h4>10 навыков</h4>
                                        <p>Приобрели 10 различных навыков</p>
                                    </div>
                                    <div className="achievement-status">
                                        {userSkills.length >= 10 ? '✅ Получено' : `🎯 ${userSkills.length}/10`}
                                    </div>
                                </div>

                                <div className={`achievement ${readingStats.completed >= 50 ? 'unlocked' : ''}`}>
                                    <div className="achievement-icon">
                                        {readingStats.completed >= 50 ? '🔥' : '🔒'}
                                    </div>
                                    <div className="achievement-info">
                                        <h4>Заядлый читатель</h4>
                                        <p>Прочитали 50 книг</p>
                                    </div>
                                    <div className="achievement-status">
                                        {readingStats.completed >= 50 ? '✅ Получено' : `📚 ${readingStats.completed || 0}/50`}
                                    </div>
                                </div>

                                <div className={`achievement ${additionalStats.totalPages >= 10000 ? 'unlocked' : ''}`}>
                                    <div className="achievement-icon">
                                        {additionalStats.totalPages >= 10000 ? '📚' : '🔒'}
                                    </div>
                                    <div className="achievement-info">
                                        <h4>10,000 страниц</h4>
                                        <p>Прочитали 10,000 страниц</p>
                                    </div>
                                    <div className="achievement-status">
                                        {additionalStats.totalPages >= 10000 ? '✅ Получено' : `📄 ${additionalStats.totalPages}/10,000`}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Экспорт данных */}
                    <div className="export-section">
                        <h3 className="section-title">📤 Экспорт данных</h3>
                        <p className="export-description">
                            Сохраните вашу статистику чтения в удобном формате для анализа или резервного копирования
                        </p>
                        <div className="export-buttons">
                            <button
                                className="export-button"
                                onClick={() => alert('Экспорт в PDF в разработке')}
                            >
                                📄 PDF отчет
                            </button>
                            <button
                                className="export-button"
                                onClick={() => alert('Экспорт в CSV в разработке')}
                            >
                                📊 CSV данные
                            </button>
                            <button
                                className="export-button"
                                onClick={() => {
                                    const statsText = `
Статистика чтения - Book Skills Tracker

📚 Всего книг: ${readingStats.totalBooks || 0}
✅ Прочитано: ${readingStats.completed || 0}
📄 Всего страниц: ${additionalStats.totalPages}
⭐ Средний рейтинг: ${additionalStats.averageRating}
💡 Навыков: ${userSkills.length}

Достижения:
${readingStats.completed >= 1 ? '✅ Первая книга' : '🔒 Первая книга'}
${userSkills.length >= 10 ? '✅ 10 навыков' : `🎯 ${userSkills.length}/10 навыков`}
${readingStats.completed >= 50 ? '✅ 50 книг' : `📚 ${readingStats.completed || 0}/50 книг`}
${additionalStats.totalPages >= 10000 ? '✅ 10,000 страниц' : `📄 ${additionalStats.totalPages}/10,000 страниц`}
                                    `.trim();

                                    navigator.clipboard.writeText(statsText).then(() => {
                                        alert('Статистика скопирована в буфер обмена!');
                                    }).catch(() => {
                                        alert('Не удалось скопировать статистику');
                                    });
                                }}
                            >
                                📋 Копировать статистику
                            </button>
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}