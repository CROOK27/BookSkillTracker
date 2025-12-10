import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi, userBookApi } from '../api/api';
import {
    Shield,
    BookOpen,
    Users,
    Tag,
    BarChart3,
    LogOut,
    Eye,
    Activity,
    Plus,
    CheckCircle,
    TrendingUp,
    PieChart,
    Calendar,
    Grid,
    List,
    Search,
    ChevronRight
} from 'lucide-react';
import '../styles/ProfilePage.css';

export default function ProfilePage({ user, onLogout }) {
    const navigate = useNavigate();
    const [userInfo, setUserInfo] = useState(user || {});
    const [userBooks, setUserBooks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [activeTab, setActiveTab] = useState('profile');
    const [stats, setStats] = useState({
        totalBooks: 0,
        completedBooks: 0,
        inProgressBooks: 0,
        plannedBooks: 0,
        skillsCount: 0
    });

    const [adminStats] = useState({
        totalUsers: 1542,
        totalBooks: 892,
        totalSkills: 187,
        activeUsers: 324,
        newUsersToday: 24,
        totalReviews: 5678,
        pendingModeration: 12,
        systemHealth: 'healthy'
    });

    const [adminSearchQuery, setAdminSearchQuery] = useState('');
    const [activeAdminSection, setActiveAdminSection] = useState('dashboard');
    const [viewMode, setViewMode] = useState('grid');

    const isAdmin = userInfo.role === 'Admin';

    const fetchUserProfile = async () => {
        try {
            setLoading(true);
            setError('');

            const result = await authApi.getProfile();
            if (result.success) {
                setUserInfo(prev => ({
                    ...prev,
                    ...result.data,
                    name: result.data.username || result.data.name || prev.name || prev.email,
                    role: result.data.role || prev.role
                }));
            } else {
                setError(result.error || 'Не удалось загрузить профиль');
            }
        } catch (err) {
            console.error('Ошибка загрузки профиля:', err);
            setError('Ошибка соединения с сервером');
        } finally {
            setLoading(false);
        }
    };

    const fetchUserBooks = async () => {
        try {
            const result = await userBookApi.getUserBooks();
            if (result.success && result.data) {
                // Обрабатываем разные форматы ответа
                let booksArray = [];

                // Вариант 1: response.data.userBooks (массив)
                if (Array.isArray(result.data.userBooks)) {
                    booksArray = result.data.userBooks;
                }
                // Вариант 2: response.data (массив)
                else if (Array.isArray(result.data)) {
                    booksArray = result.data;
                }
                // Вариант 3: response.data.UserBooks (с большой буквы)
                else if (Array.isArray(result.data?.UserBooks)) {
                    booksArray = result.data.UserBooks;
                }

                setUserBooks(booksArray);

                // Подсчет статистики
                const completed = booksArray.filter(book =>
                    (book.status === 'Completed' || book.Status === 'Completed')
                ).length;

                const inProgress = booksArray.filter(book =>
                    (book.status === 'Reading' || book.Status === 'Reading')
                ).length;

                const planned = booksArray.filter(book =>
                    (book.status === 'WantToRead' || book.Status === 'WantToRead')
                ).length;

                setStats({
                    totalBooks: booksArray.length || 0,
                    completedBooks: completed,
                    inProgressBooks: inProgress,
                    plannedBooks: planned,
                    skillsCount: 0
                });
            }
        } catch (err) {
            console.error('Ошибка загрузки книг:', err);
        }
    };

    useEffect(() => {
        if (user) {
            setUserInfo(user);
            fetchUserProfile();
            fetchUserBooks();
        } else {
            const savedUser = localStorage.getItem('book_skills_user');
            if (savedUser) {
                try {
                    const parsedUser = JSON.parse(savedUser);
                    setUserInfo(parsedUser);
                    fetchUserProfile();
                    fetchUserBooks();
                } catch (e) {
                    console.error('Ошибка парсинга пользователя:', e);
                    navigate('/login');
                }
            } else {
                navigate('/login');
            }
        }
    }, [user, navigate]);

    const handleLogout = () => {
        if (onLogout) {
            onLogout();
        }
        localStorage.removeItem('book_skills_user');
        localStorage.removeItem('token');
        navigate('/');
    };

    const handleRemoveBook = async (bookId) => {
        if (window.confirm('Вы уверены, что хотите удалить эту книгу из своей библиотеки?')) {
            try {
                const result = await userBookApi.removeBook(bookId);
                if (result.success) {
                    fetchUserBooks();
                }
            } catch (err) {
                console.error('Ошибка удаления книги:', err);
            }
        }
    };

    const handleUpdateStatus = async (bookId, newStatus) => {
        try {
            const result = await userBookApi.updateBookStatus(bookId, newStatus);
            if (result.success) {
                fetchUserBooks();
            }
        } catch (err) {
            console.error('Ошибка обновления статуса:', err);
        }
    };

    const handleAdminAction = (action) => {
        if (action === 'add_book') {
            navigate('/admin/books/add');
        }
    };

    const adminSections = [
        { id: 'dashboard', title: 'Дашборд', icon: <BarChart3 size={20} /> },
        { id: 'books', title: 'Книги', icon: <BookOpen size={20} /> },
        { id: 'skills', title: 'Навыки', icon: <Tag size={20} /> },
        { id: 'analytics', title: 'Аналитика', icon: <TrendingUp size={20} /> },
    ];

    const quickActions = [
        { id: 'add_book', title: 'Добавить книгу', icon: <Plus />, action: 'add_book', color: 'green' },
        { id: 'add_skill', title: 'Добавить навык', icon: <Tag />, action: 'manage_skills', color: 'blue' },
    ];

    const getStatusText = (status) => {
        const statusMap = {
            'WantToRead': 'Хочу прочитать',
            'Reading': 'Читаю сейчас',
            'Completed': 'Прочитана',
            'Planned': 'Запланирована'
        };
        return statusMap[status] || status;
    };

    const getStatusClass = (status) => {
        const statusClassMap = {
            'WantToRead': 'status-planned',
            'Reading': 'status-reading',
            'Completed': 'status-completed',
            'Planned': 'status-planned'
        };
        return statusClassMap[status] || '';
    };

    // Функция для получения значения книги независимо от регистра ключей
    const getBookValue = (book, key) => {
        const keys = Object.keys(book);
        const lowerKey = key.toLowerCase();

        for (const k of keys) {
            if (k.toLowerCase() === lowerKey) {
                return book[k];
            }
        }
        return null;
    };

    const renderAdminPanel = () => {
        const renderSectionContent = () => {
            switch (activeAdminSection) {
                case 'books':
                    return (
                        <div className="admin-section-content">
                            <h2><BookOpen size={24} /> Управление книгами</h2>
                            <div className="section-toolbar">
                                <div className="search-box">
                                    <Search size={18} />
                                    <input
                                        type="text"
                                        placeholder="Поиск книг..."
                                        value={adminSearchQuery}
                                        onChange={(e) => setAdminSearchQuery(e.target.value)}
                                    />
                                </div>
                                <div className="toolbar-actions">
                                    <button
                                        className="btn-primary"
                                        onClick={() => handleAdminAction('add_book')}
                                    >
                                        <Plus size={16} /> Добавить книгу
                                    </button>
                                </div>
                            </div>
                        </div>
                    );
                case 'skills':
                    return (
                        <div className="admin-section-content">
                            <h2><Tag size={24} /> Управление навыками</h2>
                            <p>Всего навыков: {adminStats.totalSkills}</p>
                        </div>
                    );
                case 'analytics':
                    return (
                        <div className="admin-section-content">
                            <h2><TrendingUp size={24} /> Аналитика системы</h2>
                            <p>Всего пользователей: {adminStats.totalUsers}</p>
                        </div>
                    );
                default:
                    return renderDashboard();
            }
        };

        const renderDashboard = () => (
            <div className="admin-dashboard">
                <div className="admin-metrics">
                    <div className="admin-metric-card">
                        <div className="metric-icon"><Users size={24} /></div>
                        <div className="metric-content">
                            <div className="metric-value">{adminStats.totalUsers}</div>
                            <div className="metric-label">Пользователей</div>
                        </div>
                    </div>

                    <div className="admin-metric-card">
                        <div className="metric-icon"><BookOpen size={24} /></div>
                        <div className="metric-content">
                            <div className="metric-value">{adminStats.totalBooks}</div>
                            <div className="metric-label">Книг</div>
                        </div>
                    </div>

                    <div className="admin-metric-card">
                        <div className="metric-icon"><Tag size={24} /></div>
                        <div className="metric-content">
                            <div className="metric-value">{adminStats.totalSkills}</div>
                            <div className="metric-label">Навыков</div>
                        </div>
                    </div>

                    <div className="admin-metric-card">
                        <div className="metric-icon"><Activity size={24} /></div>
                        <div className="metric-content">
                            <div className="metric-value">{adminStats.activeUsers}</div>
                            <div className="metric-label">Активных</div>
                        </div>
                    </div>
                </div>

                <div className="admin-quick-section">
                    <h3>Быстрые действия</h3>
                    <div className="quick-actions-grid">
                        {quickActions.map(action => (
                            <button
                                key={action.id}
                                className={`quick-action-btn ${action.color}`}
                                onClick={() => handleAdminAction(action.action)}
                            >
                                <span className="action-icon">{action.icon}</span>
                                <span className="action-text">{action.title}</span>
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        );

        return (
            <div className="profile-admin-panel">
                <div className="admin-panel-header">
                    <div className="admin-title">
                        <Shield size={28} />
                        <div>
                            <h2>Панель администратора</h2>
                        </div>
                    </div>
                </div>

                <div className="admin-sections-nav">
                    {adminSections.map(section => (
                        <button
                            key={section.id}
                            className={`admin-nav-btn ${activeAdminSection === section.id ? 'active' : ''}`}
                            onClick={() => setActiveAdminSection(section.id)}
                        >
                            <span className="nav-btn-icon">{section.icon}</span>
                            <span className="nav-btn-text">{section.title}</span>
                            {activeAdminSection === section.id && <ChevronRight size={16} />}
                        </button>
                    ))}
                </div>

                <div className="admin-content">
                    {renderSectionContent()}
                </div>
            </div>
        );
    };

    if (loading) {
        return (
            <div className="profile-page loading">
                <div className="loading-spinner">
                    <div className="spinner"></div>
                    <p>Загрузка профиля...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="profile-page">
            <div className="profile-header">
                <div className="profile-avatar">
                    <div className="avatar-circle">
                        {userInfo.name ? userInfo.name.charAt(0).toUpperCase() : 'U'}
                    </div>
                    {isAdmin && (
                        <div className="admin-badge" title="Администратор">
                            <Shield size={14} />
                        </div>
                    )}
                </div>
                <div className="profile-info">
                    <div className="profile-header-top">
                        <h1 className="profile-name">{userInfo.name || userInfo.username || userInfo.email}</h1>
                        {userInfo.isVerified && (
                            <div className="verified-badge" title="Подтверждённый аккаунт">
                                <CheckCircle size={16} />
                            </div>
                        )}
                    </div>
                    <p className="profile-email">{userInfo.email}</p>
                    <p className="profile-role">
                        Роль: <span className={`role-badge role-${(userInfo.role || '').toLowerCase()}`}>
                            {isAdmin ? 'Администратор' : 'Пользователь'}
                        </span>
                    </p>
                    <div className="profile-actions">
                        <button
                            className="btn btn-logout"
                            onClick={handleLogout}
                        >
                            <LogOut size={16} />
                            Выйти
                        </button>
                    </div>
                </div>
            </div>

            <div className="profile-tabs">
                <button
                    className={`tab-btn ${activeTab === 'profile' ? 'active' : ''}`}
                    onClick={() => setActiveTab('profile')}
                >
                    <Eye size={18} />
                    Профиль
                </button>
                <button
                    className={`tab-btn ${activeTab === 'books' ? 'active' : ''}`}
                    onClick={() => setActiveTab('books')}
                >
                    <BookOpen size={18} />
                    Мои книги ({stats.totalBooks})
                </button>
                <button
                    className={`tab-btn ${activeTab === 'stats' ? 'active' : ''}`}
                    onClick={() => setActiveTab('stats')}
                >
                    <BarChart3 size={18} />
                    Статистика
                </button>
                {isAdmin && (
                    <button
                        className={`tab-btn ${activeTab === 'admin' ? 'active' : ''}`}
                        onClick={() => setActiveTab('admin')}
                    >
                        <Shield size={18} />
                        Админ-панель
                    </button>
                )}
            </div>

            <div className="profile-content">
                {activeTab === 'profile' && (
                    <div className="tab-content profile-tab">
                        <div className="profile-section">
                            <h2>Информация о пользователе</h2>
                            <div className="profile-details">
                                <div className="detail-row">
                                    <span className="detail-label">Имя пользователя:</span>
                                    <span className="detail-value">{userInfo.username || 'Не указано'}</span>
                                </div>
                                <div className="detail-row">
                                    <span className="detail-label">Email:</span>
                                    <span className="detail-value">{userInfo.email}</span>
                                </div>
                                <div className="detail-row">
                                    <span className="detail-label">Роль:</span>
                                    <span className="detail-value">
                                        {isAdmin ? 'Администратор' : 'Обычный пользователь'}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {error && (
                            <div className="error-message">
                                <p>{error}</p>
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'books' && (
                    <div className="tab-content books-tab">
                        <div className="books-header">
                            <h2>Мои книги</h2>
                            <div className="books-actions">
                                <div className="view-toggle">
                                    <button
                                        className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`}
                                        onClick={() => setViewMode('grid')}
                                    >
                                        <Grid size={18} />
                                    </button>
                                    <button
                                        className={`view-btn ${viewMode === 'list' ? 'active' : ''}`}
                                        onClick={() => setViewMode('list')}
                                    >
                                        <List size={18} />
                                    </button>
                                </div>
                                {isAdmin ? (
                                    <button
                                        className="btn btn-primary"
                                        onClick={() => handleAdminAction('add_book')}
                                    >
                                        <Plus size={16} />
                                        Добавить книгу
                                    </button>
                                ) : (
                                    <button className="btn btn-secondary" onClick={() => navigate('/books')}>
                                        Найти книги
                                    </button>
                                )}
                            </div>
                        </div>

                        {userBooks.length === 0 ? (
                            <div className="empty-state">
                                <BookOpen size={48} />
                                <h3>У вас пока нет книг</h3>
                                <p>Начните добавлять книги для отслеживания прогресса</p>
                                <button className="btn btn-primary" onClick={() => navigate('/books')}>
                                    Найти книги для добавления
                                </button>
                            </div>
                        ) : (
                            <>
                                <div className="books-stats-summary">
                                    <div className="stat-card">
                                        <div className="stat-value">{stats.totalBooks}</div>
                                        <div className="stat-label">Всего книг</div>
                                    </div>
                                    <div className="stat-card">
                                        <div className="stat-value">{stats.inProgressBooks}</div>
                                        <div className="stat-label">Читаю сейчас</div>
                                    </div>
                                    <div className="stat-card">
                                        <div className="stat-value">{stats.completedBooks}</div>
                                        <div className="stat-label">Прочитано</div>
                                    </div>
                                    <div className="stat-card">
                                        <div className="stat-value">{stats.plannedBooks}</div>
                                        <div className="stat-label">Хочу прочитать</div>
                                    </div>
                                </div>

                                <div className={`books-container ${viewMode}`}>
                                    {userBooks.map((book) => {
                                        const bookStatus = getBookValue(book, 'status') || getBookValue(book, 'Status') || 'WantToRead';
                                        const bookTitle = getBookValue(book, 'title') || getBookValue(book, 'Title') || 'Без названия';
                                        const bookAuthor = getBookValue(book, 'author') || getBookValue(book, 'Author');
                                        const bookId = getBookValue(book, 'id') || getBookValue(book, 'Id') || getBookValue(book, 'bookId') || getBookValue(book, 'BookId');

                                        return (
                                            <div key={bookId} className="book-item">
                                                <div className="book-item-header">
                                                    <h3 className="book-title">{bookTitle}</h3>
                                                    <div className={`book-status ${getStatusClass(bookStatus)}`}>
                                                        {getStatusText(bookStatus)}
                                                    </div>
                                                </div>
                                                <div className="book-meta">
                                                    {bookAuthor && (
                                                        <div className="book-meta-item">
                                                            <span className="meta-label">Автор:</span>
                                                            <span className="meta-value">{bookAuthor}</span>
                                                        </div>
                                                    )}
                                                    {book.pages && (
                                                        <div className="book-meta-item">
                                                            <span className="meta-label">Страниц:</span>
                                                            <span className="meta-value">{book.pages}</span>
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="book-actions">
                                                    <select
                                                        className="status-select"
                                                        value={bookStatus}
                                                        onChange={(e) => handleUpdateStatus(bookId, e.target.value)}
                                                    >
                                                        <option value="WantToRead">Хочу прочитать</option>
                                                        <option value="Reading">Читаю сейчас</option>
                                                        <option value="Completed">Прочитано</option>
                                                    </select>
                                                    <button
                                                        className="btn-icon btn-danger"
                                                        onClick={() => handleRemoveBook(bookId)}
                                                        title="Удалить книгу"
                                                    >
                                                        Удалить
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </>
                        )}
                    </div>
                )}

                {activeTab === 'stats' && (
                    <div className="tab-content stats-tab">
                        <div className="stats-header">
                            <h2>Статистика чтения</h2>
                            <div className="stats-period">
                                <span>Период:</span>
                                <select className="period-select">
                                    <option value="all">За всё время</option>
                                    <option value="month">За месяц</option>
                                    <option value="year">За год</option>
                                </select>
                            </div>
                        </div>

                        <div className="stats-overview">
                            <div className="stats-main-card">
                                <div className="stats-main-value">{stats.totalBooks}</div>
                                <div className="stats-main-label">Всего книг в библиотеке</div>
                                <div className="stats-progress">
                                    <div className="progress-bar">
                                        <div
                                            className="progress-fill"
                                            style={{
                                                width: `${stats.totalBooks > 0 ? (stats.completedBooks / stats.totalBooks) * 100 : 0}%`
                                            }}
                                        ></div>
                                    </div>
                                    <div className="progress-text">
                                        {stats.completedBooks} из {stats.totalBooks} прочитано
                                    </div>
                                </div>
                            </div>

                            <div className="stats-cards-grid">
                                <div className="stats-card">
                                    <div className="stats-card-icon reading">
                                        <BookOpen size={24} />
                                    </div>
                                    <div className="stats-card-content">
                                        <div className="stats-card-value">{stats.inProgressBooks}</div>
                                        <div className="stats-card-label">Читаю сейчас</div>
                                    </div>
                                </div>

                                <div className="stats-card">
                                    <div className="stats-card-icon completed">
                                        <CheckCircle size={24} />
                                    </div>
                                    <div className="stats-card-content">
                                        <div className="stats-card-value">{stats.completedBooks}</div>
                                        <div className="stats-card-label">Прочитано</div>
                                    </div>
                                </div>

                                <div className="stats-card">
                                    <div className="stats-card-icon planned">
                                        <Calendar size={24} />
                                    </div>
                                    <div className="stats-card-content">
                                        <div className="stats-card-value">{stats.plannedBooks}</div>
                                        <div className="stats-card-label">Хочу прочитать</div>
                                    </div>
                                </div>

                                <div className="stats-card">
                                    <div className="stats-card-icon skills">
                                        <Tag size={24} />
                                    </div>
                                    <div className="stats-card-content">
                                        <div className="stats-card-value">{stats.skillsCount}</div>
                                        <div className="stats-card-label">Навыков изучено</div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="stats-charts">
                            <div className="chart-container">
                                <h3>Распределение по статусам</h3>
                                <div className="chart-placeholder">
                                    <PieChart size={48} />
                                    <p>График распределения книг по статусам</p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'admin' && isAdmin && (
                    <div className="tab-content admin-tab">
                        {renderAdminPanel()}
                    </div>
                )}
            </div>
        </div>
    );
}