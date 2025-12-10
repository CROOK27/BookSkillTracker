import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Footer from '../components/Footer';
import { bookApi, userSkillApi } from '../api/api';
import '../styles/BookRecommendationsPage.css';
import {
    Book,
    TrendingUp,
    Star,
    Filter,
    ChevronDown,
    Target,
    Award,
    Zap,
    Users,
    BarChart3,
    Search
} from 'lucide-react';

export default function BookRecommendationsPage({ user, onLogout }) {
    const navigate = useNavigate();
    const [recommendations, setRecommendations] = useState([]);
    const [userSkills, setUserSkills] = useState([]);
    const [allBooks, setAllBooks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [sortBy, setSortBy] = useState('relevance');
    const [searchQuery, setSearchQuery] = useState('');

    // Категории для фильтрации
    const categories = [
        { id: 'all', name: 'Все категории', icon: '📚' },
        { id: 'technical', name: 'Технические', icon: '💻' },
        { id: 'softskills', name: 'Soft Skills', icon: '🤝' },
        { id: 'creative', name: 'Творческие', icon: '🎨' },
        { id: 'business', name: 'Бизнес', icon: '💼' },
        { id: 'personal', name: 'Личностный рост', icon: '🌟' },
        { id: 'science', name: 'Научные', icon: '🔬' }
    ];

    // Загрузка данных
    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                // Получаем навыки пользователя
                let skillsData = [];
                if (user) {
                    const skillsResponse = await userSkillApi.getUserSkills();
                    if (skillsResponse.success) {
                        skillsData = skillsResponse.data || [];
                    }
                }
                setUserSkills(skillsData);

                // Получаем все книги
                const booksResponse = await bookApi.getAllBooks();
                if (booksResponse.success) {
                    let booksData = [];

                    if (Array.isArray(booksResponse.data?.Books)) {
                        booksData = booksResponse.data.Books.map(book => ({
                            id: book.Id,
                            title: book.Title,
                            author: book.Author,
                            description: book.Description || '',
                            coverImageUrl: book.CoverImageUrl || '',
                            skills: book.Skills || [],
                            rating: book.Rating || 0
                        }));
                    } else if (Array.isArray(booksResponse.data?.books)) {
                        booksData = booksResponse.data.books;
                    } else if (Array.isArray(booksResponse.data)) {
                        booksData = booksResponse.data;
                    }

                    setAllBooks(booksData);

                    // Генерируем рекомендации
                    const userSkillsList = skillsData.map(skill =>
                        typeof skill === 'object' ? skill.name || skill.Name : skill
                    );

                    const recommendedBooks = booksData
                        .filter(book => {
                            // Исключаем книги без навыков
                            if (!book.skills || !Array.isArray(book.skills) || book.skills.length === 0) {
                                return false;
                            }

                            // Проверяем, есть ли у книги новые навыки для пользователя
                            const hasNewSkills = book.skills.some(skill => {
                                const skillName = typeof skill === 'object' ? skill.name || skill.Name : skill;
                                return !userSkillsList.includes(skillName);
                            });

                            return hasNewSkills;
                        })
                        .map(book => {
                            const bookSkills = book.skills || [];
                            const newSkillsCount = bookSkills.filter(skill => {
                                const skillName = typeof skill === 'object' ? skill.name || skill.Name : skill;
                                return !userSkillsList.includes(skillName);
                            }).length;

                            const matchScore = Math.min(
                                Math.round((newSkillsCount / bookSkills.length) * 100),
                                100
                            );

                            return {
                                ...book,
                                matchScore,
                                newSkillsCount,
                                popularity: Math.floor(Math.random() * 100) // Для демонстрации
                            };
                        })
                        .sort((a, b) => b.matchScore - a.matchScore);

                    setRecommendations(recommendedBooks);
                }

            } catch (error) {
                console.error('Ошибка загрузки рекомендаций:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [user]);

    // Фильтрация и сортировка
    const getFilteredRecommendations = () => {
        let filtered = [...recommendations];

        // Поиск по названию и автору
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            filtered = filtered.filter(book =>
                book.title?.toLowerCase().includes(query) ||
                book.author?.toLowerCase().includes(query)
            );
        }

        // Сортировка
        switch (sortBy) {
            case 'title':
                filtered.sort((a, b) => a.title.localeCompare(b.title));
                break;
            case 'popularity':
                filtered.sort((a, b) => b.popularity - a.popularity);
                break;
            case 'skills':
                filtered.sort((a, b) => b.newSkillsCount - a.newSkillsCount);
                break;
            case 'relevance':
            default:
                filtered.sort((a, b) => b.matchScore - a.matchScore);
                break;
        }

        return filtered;
    };

    const filteredRecommendations = getFilteredRecommendations();

    // Статистика
    const stats = {
        totalBooks: recommendations.length,
        totalSkills: new Set(recommendations.flatMap(book => book.skills || [])).size,
        avgMatchScore: recommendations.length > 0
            ? Math.round(recommendations.reduce((sum, book) => sum + book.matchScore, 0) / recommendations.length)
            : 0,
        categoriesCount: new Set(categories.filter(cat => cat.id !== 'all')).size
    };

    const handleBookClick = (bookId) => {
        navigate(`/book/${bookId}`);
    };

    const handleResetFilters = () => {
        setSelectedCategory('all');
        setSortBy('relevance');
        setSearchQuery('');
    };

    if (loading) {
        return (
            <div className="page">
                <main className="main">
                    <div className="container">
                        <div className="loading-container">
                            <div className="spinner"></div>
                            <p>Анализируем ваши навыки и подбираем рекомендации...</p>
                        </div>
                    </div>
                </main>
            </div>
        );
    }

    return (
        <div className="page">
            <main className="main">
                <div className="container">
                    {/* Заголовок */}
                    <div className="page-header">
                        <div className="page-header-content">
                            <h1 className="page-title">
                                <Target size={32} />
                                Персональные рекомендации
                            </h1>
                            <p className="page-subtitle">
                                Книги, которые помогут вам развить новые навыки на основе ваших интересов
                            </p>
                        </div>

                        {!user && (
                            <div className="auth-notice">
                                <p>Для получения персонализированных рекомендаций войдите в аккаунт</p>
                                <button
                                    className="auth-button"
                                    onClick={() => navigate('/login')}
                                >
                                    Войти
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Статистика */}
                    <div className="stats-grid">
                        <div className="stat-card">
                            <div className="stat-icon">
                                <Book size={24} />
                            </div>
                            <div className="stat-content">
                                <div className="stat-value">{stats.totalBooks}</div>
                                <div className="stat-label">Рекомендованных книг</div>
                            </div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-icon">
                                <Award size={24} />
                            </div>
                            <div className="stat-content">
                                <div className="stat-value">{stats.totalSkills}</div>
                                <div className="stat-label">Новых навыков</div>
                            </div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-icon">
                                <Target size={24} />
                            </div>
                            <div className="stat-content">
                                <div className="stat-value">{stats.avgMatchScore}%</div>
                                <div className="stat-label">Средняя релевантность</div>
                            </div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-icon">
                                <BarChart3 size={24} />
                            </div>
                            <div className="stat-content">
                                <div className="stat-value">{stats.categoriesCount}</div>
                                <div className="stat-label">Категорий</div>
                            </div>
                        </div>
                    </div>

                    {/* Навыки пользователя */}
                    {user && userSkills.length > 0 && (
                        <div className="user-skills-section">
                            <h3 className="section-title">
                                <Zap size={20} />
                                Ваши текущие навыки
                            </h3>
                            <div className="skills-tags">
                                {userSkills.slice(0, 10).map((skill, index) => {
                                    const skillName = typeof skill === 'object' ? skill.name || skill.Name : skill;
                                    return (
                                        <span key={index} className="skill-tag">
                                            {skillName}
                                        </span>
                                    );
                                })}
                                {userSkills.length > 10 && (
                                    <span className="skill-tag more">
                                        +{userSkills.length - 10} ещё
                                    </span>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Фильтры и поиск */}
                    <div className="filters-section">
                        <div className="search-box">
                            <Search size={20} />
                            <input
                                type="text"
                                placeholder="Поиск по названию или автору..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="search-input"
                            />
                            {searchQuery && (
                                <button
                                    className="clear-search"
                                    onClick={() => setSearchQuery('')}
                                >
                                    ✕
                                </button>
                            )}
                        </div>

                        <div className="filters-row">
                            <div className="filter-group">
                                <label className="filter-label">
                                    <Filter size={18} />
                                    Сортировка
                                </label>
                                <select
                                    value={sortBy}
                                    onChange={(e) => setSortBy(e.target.value)}
                                    className="filter-select"
                                >
                                    <option value="relevance">По релевантности</option>
                                    <option value="title">По названию</option>
                                    <option value="popularity">По популярности</option>
                                    <option value="skills">По количеству навыков</option>
                                </select>
                            </div>

                            <div className="filter-actions">
                                <button
                                    className="reset-filters"
                                    onClick={handleResetFilters}
                                >
                                    Сбросить фильтры
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Результаты */}
                    {filteredRecommendations.length === 0 ? (
                        <div className="empty-state">
                            <div className="empty-icon">
                                <Book size={48} />
                            </div>
                            <h3>Рекомендации не найдены</h3>
                            <p>
                                {searchQuery
                                    ? `По запросу "${searchQuery}" ничего не найдено`
                                    : user && userSkills.length > 0
                                        ? 'Вы уже приобрели все навыки из доступных книг'
                                        : 'Добавьте книги в библиотеку, чтобы получить рекомендации'
                                }
                            </p>
                            <div className="empty-actions">
                                <button
                                    className="browse-button"
                                    onClick={() => navigate('/')}
                                >
                                    Перейти к каталогу
                                </button>
                            </div>
                        </div>
                    ) : (
                        <>
                            <div className="results-header">
                                <h3 className="results-title">
                                    Найдено {filteredRecommendations.length} рекомендаций
                                </h3>
                                <div className="results-sorting">
                                    <span>Сортировка: </span>
                                    <span className="sorting-value">
                                        {sortBy === 'relevance' ? 'По релевантности' :
                                            sortBy === 'title' ? 'По названию' :
                                                sortBy === 'popularity' ? 'По популярности' : 'По количеству навыков'}
                                    </span>
                                </div>
                            </div>

                            <div className="recommendations-grid">
                                {filteredRecommendations.map(book => (
                                    <div
                                        key={book.id}
                                        className="book-card"
                                        onClick={() => handleBookClick(book.id)}
                                    >
                                        <div className="book-image">
                                            {book.coverImageUrl ? (
                                                <img
                                                    src={book.coverImageUrl}
                                                    alt={book.title}
                                                    className="cover-image"
                                                />
                                            ) : (
                                                <div className="cover-placeholder">
                                                    <Book size={40} />
                                                </div>
                                            )}
                                            <div className="match-badge">
                                                <Target size={16} />
                                                {book.matchScore}%
                                            </div>
                                            {book.rating > 0 && (
                                                <div className="rating-badge">
                                                    <Star size={14} />
                                                    {book.rating}
                                                </div>
                                            )}
                                        </div>

                                        <div className="book-content">
                                            <h3 className="book-title">{book.title}</h3>
                                            <p className="book-author">{book.author || 'Автор не указан'}</p>

                                            <div className="book-meta">
                                                <span className="meta-item">
                                                    <Zap size={14} />
                                                    {book.newSkillsCount} новых навыков
                                                </span>
                                                {book.popularity && (
                                                    <span className="meta-item">
                                                        <Users size={14} />
                                                        {book.popularity}% популярность
                                                    </span>
                                                )}
                                            </div>

                                            <p className="book-description">
                                                {book.description
                                                    ? (book.description.length > 120
                                                        ? `${book.description.substring(0, 120)}...`
                                                        : book.description)
                                                    : 'Описание отсутствует'
                                                }
                                            </p>

                                            {book.skills && book.skills.length > 0 && (
                                                <div className="book-skills">
                                                    <div className="skills-tags">
                                                        {book.skills.slice(0, 3).map((skill, index) => {
                                                            const skillName = typeof skill === 'object'
                                                                ? skill.name || skill.Name
                                                                : skill;
                                                            return (
                                                                <span key={index} className="skill-badge">
                                                                    {skillName}
                                                                </span>
                                                            );
                                                        })}
                                                        {book.skills.length > 3 && (
                                                            <span className="more-skills">
                                                                +{book.skills.length - 3}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            )}

                                            <div className="card-actions">
                                                <button
                                                    className="view-button"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleBookClick(book.id);
                                                    }}
                                                >
                                                    Подробнее
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </>
                    )}

                    {/* Как это работает */}
                    <div className="how-it-works">
                        <h3 className="section-title">
                            <TrendingUp size={24} />
                            Как работают рекомендации?
                        </h3>
                        <div className="steps">
                            <div className="step">
                                <div className="step-number">1</div>
                                <div className="step-content">
                                    <h4>Анализ навыков</h4>
                                    <p>Определяем навыки, которые у вас уже есть</p>
                                </div>
                            </div>
                            <div className="step">
                                <div className="step-number">2</div>
                                <div className="step-content">
                                    <h4>Поиск новых возможностей</h4>
                                    <p>Находим книги с навыками, которых у вас ещё нет</p>
                                </div>
                            </div>
                            <div className="step">
                                <div className="step-number">3</div>
                                <div className="step-content">
                                    <h4>Расчёт релевантности</h4>
                                    <p>Оцениваем совпадение с вашими интересами</p>
                                </div>
                            </div>
                            <div className="step">
                                <div className="step-number">4</div>
                                <div className="step-content">
                                    <h4>Персонализация</h4>
                                    <p>Сортируем результаты для максимальной пользы</p>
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