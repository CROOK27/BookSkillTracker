import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi, userBookApi, skillApi, bookApi } from '../api/api';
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

    const [adminStats, setAdminStats] = useState({
        totalUsers: 0,
        totalBooks: 0,
        totalSkills: 0,
        activeUsers: 0,
        newUsersToday: 0,
        totalReviews: 0,
        pendingModeration: 0,
        systemHealth: 'unknown'
    });

    const [adminSearchQuery, setAdminSearchQuery] = useState('');
    const [activeAdminSection, setActiveAdminSection] = useState('books');
    const [viewMode, setViewMode] = useState('grid');

    const isAdmin = userInfo.role === 'Admin';

    // Функции для преобразования статусов (синхронизированные с остальным приложением)
    const convertBackendToFrontendStatus = (backendStatus) => {
        if (!backendStatus) return 'want';

        const statusMapping = {
            'WantToRead': 'want',
            'Reading': 'reading',
            'Completed': 'read',
            'want': 'want',
            'reading': 'reading',
            'read': 'read'
        };

        return statusMapping[backendStatus] || 'want';
    };

    const convertFrontendToBackendStatus = (frontendStatus) => {
        const statusMapping = {
            'want': 'WantToRead',
            'reading': 'Reading',
            'read': 'Completed'
        };
        return statusMapping[frontendStatus] || 'WantToRead';
    };

    const getStatusDisplayText = (frontendStatus) => {
        const statusMap = {
            'want': 'Хочу прочитать',
            'reading': 'Читаю сейчас',
            'read': 'Прочитано'
        };
        return statusMap[frontendStatus] || 'Неизвестно';
    };

    const getStatusClass = (frontendStatus) => {
        const statusClassMap = {
            'want': 'status-planned',
            'reading': 'status-reading',
            'read': 'status-completed'
        };
        return statusClassMap[frontendStatus] || '';
    };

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

    const fetchUserBooksAndStats = async () => {
        try {
            // Получаем книги пользователя
            const booksResult = await userBookApi.getUserBooks();
            console.log('Books result:', booksResult);

            if (booksResult.success && booksResult.data) {
                let booksArray = [];

                // Извлекаем книги из структуры ответа
                // Данные находятся в booksResult.data.data.UserBooks
                if (booksResult.data.data && booksResult.data.data.UserBooks && Array.isArray(booksResult.data.data.UserBooks)) {
                    booksArray = booksResult.data.data.UserBooks;
                    console.log('Found books in data.data.UserBooks:', booksArray);
                }
                // Проверяем другие возможные структуры
                else if (booksResult.data.UserBooks && Array.isArray(booksResult.data.UserBooks)) {
                    booksArray = booksResult.data.UserBooks;
                    console.log('Found books in data.UserBooks:', booksArray);
                }
                else if (Array.isArray(booksResult.data)) {
                    booksArray = booksResult.data;
                    console.log('Found books in data array:', booksArray);
                }
                else if (booksResult.data.userBooks && Array.isArray(booksResult.data.userBooks)) {
                    booksArray = booksResult.data.userBooks;
                    console.log('Found books in data.userBooks:', booksArray);
                }
                else if (booksResult.data && typeof booksResult.data === 'object') {
                    // Ищем массив в объекте
                    for (const key in booksResult.data) {
                        if (Array.isArray(booksResult.data[key])) {
                            booksArray = booksResult.data[key];
                            console.log(`Found books in data.${key}:`, booksArray);
                            break;
                        }
                    }
                }

                console.log('Extracted books array:', booksArray);

                if (booksArray.length === 0) {
                    console.log('No books found in the response');
                    setUserBooks([]);
                    setStats({
                        totalBooks: 0,
                        completedBooks: 0,
                        inProgressBooks: 0,
                        plannedBooks: 0,
                        skillsCount: 0
                    });
                    return;
                }

                // Преобразуем книги в единый формат
                const formattedBooks = booksArray.map(book => {
                    const backendStatus = book.Status || book.status || 'WantToRead';
                    const frontendStatus = convertBackendToFrontendStatus(backendStatus);

                    // Получаем ID записи пользователя и ID книги
                    const userBookId = book.Id || book.id;
                    const bookId = book.BookId || book.bookId || book.BookID;

                    // Обработка навыков - они могут быть массивом строк или объектов
                    let skillsArray = [];
                    if (Array.isArray(book.Skills)) {
                        skillsArray = book.Skills.map(skill => {
                            if (typeof skill === 'string') {
                                return { name: skill };
                            }
                            return skill;
                        });
                    } else if (Array.isArray(book.skills)) {
                        skillsArray = book.skills.map(skill => {
                            if (typeof skill === 'string') {
                                return { name: skill };
                            }
                            return skill;
                        });
                    }

                    return {
                        id: userBookId || `userbook-${Math.random()}`,
                        userBookId: userBookId,
                        bookId: bookId,
                        title: book.BookTitle || book.bookTitle || book.Title || book.title || 'Без названия',
                        author: book.BookAuthor || book.bookAuthor || book.Author || book.author || 'Автор не указан',
                        description: book.Description || book.description || '',
                        coverImage: book.BookCoverImageUrl || book.bookCoverImageUrl || book.CoverImageUrl || book.coverImageUrl || null,
                        status: frontendStatus,
                        rating: book.Rating || book.rating || 0,
                        notes: book.Notes || book.notes || '',
                        skills: skillsArray,
                        progress: book.Progress || book.progress || 0,
                        startDate: book.StartDate || book.startDate,
                        endDate: book.EndDate || book.endDate || book.completedAt
                    };
                });

                console.log('Formatted books:', formattedBooks);
                setUserBooks(formattedBooks);

                // Рассчитываем статистику на основе userBookApi
                const completed = formattedBooks.filter(book => book.status === 'read').length;
                const inProgress = formattedBooks.filter(book => book.status === 'reading').length;
                const planned = formattedBooks.filter(book => book.status === 'want').length;

                // Считаем уникальные навыки из всех книг пользователя
                const allSkills = new Set();
                formattedBooks.forEach(book => {
                    if (book.skills && Array.isArray(book.skills)) {
                        book.skills.forEach(skill => {
                            const skillName = typeof skill === 'object' ? skill.name : skill;
                            if (skillName) {
                                allSkills.add(skillName);
                            }
                        });
                    }
                });

                setStats({
                    totalBooks: formattedBooks.length,
                    completedBooks: completed,
                    inProgressBooks: inProgress,
                    plannedBooks: planned,
                    skillsCount: allSkills.size
                });

                console.log('Calculated stats:', {
                    totalBooks: formattedBooks.length,
                    completedBooks: completed,
                    inProgressBooks: inProgress,
                    plannedBooks: planned,
                    skillsCount: allSkills.size
                });
            } else {
                console.log('No user books found or failed response');
                setUserBooks([]);
                setStats({
                    totalBooks: 0,
                    completedBooks: 0,
                    inProgressBooks: 0,
                    plannedBooks: 0,
                    skillsCount: 0
                });
            }
        } catch (err) {
            console.error('Ошибка загрузки книг и статистики:', err);
            setUserBooks([]);
            setStats({
                totalBooks: 0,
                completedBooks: 0,
                inProgressBooks: 0,
                plannedBooks: 0,
                skillsCount: 0
            });
        }
    };

    const fetchAdminStats = async () => {
        if (!isAdmin) return;

        try {
            // Получаем общее количество книг через bookApi
            const booksResult = await bookApi.getAllBooks();
            console.log('Admin books result:', booksResult);

            if (booksResult.success) {
                let totalBooks = 0;
                const booksData = booksResult.data;

                if (Array.isArray(booksData)) {
                    totalBooks = booksData.length;
                } else if (booksData && Array.isArray(booksData.Books)) {
                    totalBooks = booksData.Books.length;
                } else if (booksData && Array.isArray(booksData.books)) {
                    totalBooks = booksData.books.length;
                }

                setAdminStats(prev => ({
                    ...prev,
                    totalBooks: totalBooks
                }));
            }

            // Получаем общее количество навыков через skillApi
            const skillsResult = await skillApi.getAllSkills();
            console.log('Admin skills result:', skillsResult);

            if (skillsResult.success) {
                let totalSkills = 0;
                const skillsData = skillsResult.data;

                if (Array.isArray(skillsData)) {
                    totalSkills = skillsData.length;
                } else if (skillsData && Array.isArray(skillsData.Skills)) {
                    totalSkills = skillsData.Skills.length;
                } else if (skillsData && Array.isArray(skillsData.skills)) {
                    totalSkills = skillsData.skills.length;
                }

                setAdminStats(prev => ({
                    ...prev,
                    totalSkills: totalSkills
                }));
            }

        } catch (err) {
            console.error('Ошибка загрузки статистики для админа:', err);
        }
    };

    useEffect(() => {
        if (user) {
            setUserInfo(user);
            fetchUserProfile();
            fetchUserBooksAndStats();
        } else {
            const savedUser = localStorage.getItem('book_skills_user');
            if (savedUser) {
                try {
                    const parsedUser = JSON.parse(savedUser);
                    setUserInfo(parsedUser);
                    fetchUserProfile();
                    fetchUserBooksAndStats();
                } catch (e) {
                    console.error('Ошибка парсинга пользователя:', e);
                    navigate('/login');
                }
            } else {
                navigate('/login');
            }
        }
    }, [user, navigate]);

    useEffect(() => {
        if (isAdmin) {
            fetchAdminStats();
        }
    }, [isAdmin]);

    const handleLogout = () => {
        if (onLogout) {
            onLogout();
        }
        localStorage.removeItem('book_skills_user');
        localStorage.removeItem('token');
        navigate('/');
    };

    const handleRemoveBook = async (userBookId) => {
        if (!userBookId) {
            console.error('No userBookId provided');
            alert('Ошибка: отсутствует ID записи книги');
            return;
        }

        // Находим книгу для отображения названия в подтверждении
        const bookToRemove = userBooks.find(book => book.userBookId === userBookId);
        if (!bookToRemove) {
            alert('Книга не найдена');
            return;
        }

        if (window.confirm(`Вы уверены, что хотите удалить книгу "${bookToRemove.title}" из своей библиотеки?`)) {
            try {
                console.log('Removing book with userBookId:', userBookId);
                const result = await userBookApi.removeBook(userBookId);
                console.log('Remove result:', result);

                if (result.success) {
                    // Удаляем из локального состояния
                    setUserBooks(prev => prev.filter(book => book.userBookId !== userBookId));

                    // Пересчитываем статистику
                    const updatedBooks = userBooks.filter(book => book.userBookId !== userBookId);
                    const completed = updatedBooks.filter(book => book.status === 'read').length;
                    const inProgress = updatedBooks.filter(book => book.status === 'reading').length;
                    const planned = updatedBooks.filter(book => book.status === 'want').length;

                    // Считаем уникальные навыки
                    const allSkills = new Set();
                    updatedBooks.forEach(book => {
                        if (book.skills && Array.isArray(book.skills)) {
                            book.skills.forEach(skill => {
                                const skillName = typeof skill === 'object' ? skill.name : skill;
                                if (skillName) {
                                    allSkills.add(skillName);
                                }
                            });
                        }
                    });

                    setStats({
                        totalBooks: updatedBooks.length,
                        completedBooks: completed,
                        inProgressBooks: inProgress,
                        plannedBooks: planned,
                        skillsCount: allSkills.size
                    });

                    alert(`Книга "${bookToRemove.title}" успешно удалена из библиотеки`);
                } else {
                    alert('Ошибка при удалении книги: ' + result.error);
                }
            } catch (err) {
                console.error('Ошибка удаления книги:', err);
                alert('Не удалось удалить книгу: ' + err.message);
            }
        }
    };

    const handleUpdateStatus = async (userBookId, newFrontendStatus) => {
        try {
            const backendStatus = convertFrontendToBackendStatus(newFrontendStatus);
            console.log('Updating status:', { userBookId, newFrontendStatus, backendStatus });

            // Находим книгу для получения bookId
            const bookToUpdate = userBooks.find(book => book.userBookId === userBookId);
            if (!bookToUpdate) {
                alert('Книга не найдена');
                return;
            }

            const result = await userBookApi.updateBookStatus(userBookId, backendStatus);
            console.log('Update status result:', result);

            if (result.success) {
                // Обновляем локальное состояние
                setUserBooks(prev => prev.map(book =>
                    book.userBookId === userBookId
                        ? { ...book, status: newFrontendStatus }
                        : book
                ));

                // Пересчитываем статистику
                const updatedBooks = userBooks.map(book =>
                    book.userBookId === userBookId
                        ? { ...book, status: newFrontendStatus }
                        : book
                );

                const completed = updatedBooks.filter(book => book.status === 'read').length;
                const inProgress = updatedBooks.filter(book => book.status === 'reading').length;
                const planned = updatedBooks.filter(book => book.status === 'want').length;

                // Считаем уникальные навыки
                const allSkills = new Set();
                updatedBooks.forEach(book => {
                    if (book.skills && Array.isArray(book.skills)) {
                        book.skills.forEach(skill => {
                            const skillName = typeof skill === 'object' ? skill.name : skill;
                            if (skillName) {
                                allSkills.add(skillName);
                            }
                        });
                    }
                });

                setStats({
                    totalBooks: updatedBooks.length,
                    completedBooks: completed,
                    inProgressBooks: inProgress,
                    plannedBooks: planned,
                    skillsCount: allSkills.size
                });

                alert('Статус книги успешно обновлен');
            } else {
                alert('Ошибка при обновлении статуса: ' + result.error);
            }
        } catch (err) {
            console.error('Ошибка обновления статуса:', err);
            alert('Не удалось обновить статус книги: ' + err.message);
        }
    };

    const handleAdminAction = (action) => {
        switch (action) {
            case 'add_book':
                navigate('/admin/books/add');
                break;
            case 'add_skill':
                navigate('/admin/skills');
                break;
            case 'manage_skills':
                navigate('/admin/skills');
                break;
            default:
                console.log('Неизвестное действие:', action);
        }
    };

    const adminSections = [
        { id: 'books', title: 'Книги', icon: <BookOpen size={20} /> },
        { id: 'skills', title: 'Навыки', icon: <Tag size={20} /> },
        { id: 'analytics', title: 'Аналитика', icon: <TrendingUp size={20} /> },
    ];

    const quickActions = [
        { id: 'add_book', title: 'Добавить книгу', icon: <Plus />, action: 'add_book', color: 'green' },
        { id: 'add_skill', title: 'Добавить навык', icon: <Tag />, action: 'add_skill', color: 'blue' },
    ];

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
                            <div className="stats-summary">
                                <div className="stat-item">
                                    <span className="stat-label">Всего книг в системе:</span>
                                    <span className="stat-value">{adminStats.totalBooks}</span>
                                </div>
                            </div>
                        </div>
                    );
                case 'skills':
                    return (
                        <div className="admin-section-content">
                            <h2><Tag size={24} /> Управление навыками</h2>
                            <div className="section-toolbar">
                                <div className="search-box">
                                    <Search size={18} />
                                    <input
                                        type="text"
                                        placeholder="Поиск навыков..."
                                        value={adminSearchQuery}
                                        onChange={(e) => setAdminSearchQuery(e.target.value)}
                                    />
                                </div>
                                <div className="toolbar-actions">
                                    <button
                                        className="btn-primary"
                                        onClick={() => handleAdminAction('add_skill')}
                                    >
                                        <Plus size={16} /> Добавить навык
                                    </button>
                                </div>
                            </div>
                            <div className="stats-summary">
                                <div className="stat-item">
                                    <span className="stat-label">Всего навыков в системе:</span>
                                    <span className="stat-value">{adminStats.totalSkills}</span>
                                </div>
                            </div>
                        </div>
                    );
                case 'analytics':
                    return (
                        <div className="admin-section-content">
                            <h2><TrendingUp size={24} /> Аналитика системы</h2>
                            <div className="analytics-stats">
                                <div className="analytics-card">
                                    <div className="analytics-card-icon">
                                        <BookOpen size={32} />
                                    </div>
                                    <div className="analytics-card-content">
                                        <div className="analytics-value">{adminStats.totalBooks}</div>
                                        <div className="analytics-label">Всего книг</div>
                                    </div>
                                </div>
                                <div className="analytics-card">
                                    <div className="analytics-card-icon">
                                        <Tag size={32} />
                                    </div>
                                    <div className="analytics-card-content">
                                        <div className="analytics-value">{adminStats.totalSkills}</div>
                                        <div className="analytics-label">Всего навыков</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                default:
                    return null;
            }
        };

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
                                        const bookStatus = book.status || 'want';
                                        const bookTitle = book.title || 'Без названия';
                                        const bookAuthor = book.author || 'Автор не указан';
                                        const userBookId = book.userBookId || book.id;
                                        const bookId = book.bookId || book.id;

                                        return (
                                            <div key={userBookId} className="book-item">
                                                <div className="book-item-header">
                                                    <h3 className="book-title">{bookTitle}</h3>
                                                    <div className={`book-status ${getStatusClass(bookStatus)}`}>
                                                        {getStatusDisplayText(bookStatus)}
                                                    </div>
                                                </div>
                                                <div className="book-meta">
                                                    {bookAuthor && (
                                                        <div className="book-meta-item">
                                                            <span className="meta-label">Автор:</span>
                                                            <span className="meta-value">{bookAuthor}</span>
                                                        </div>
                                                    )}
                                                    {book.coverImage && (
                                                        <div className="book-cover-preview">
                                                            <img
                                                                src={book.coverImage}
                                                                alt={bookTitle}
                                                                className="cover-image-small"
                                                                onError={(e) => {
                                                                    e.target.style.display = 'none';
                                                                    e.target.parentNode.innerHTML =
                                                                        '<div class="cover-placeholder">📖</div>';
                                                                }}
                                                            />
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="book-actions">
                                                    <select
                                                        className="status-select"
                                                        value={bookStatus}
                                                        onChange={(e) => handleUpdateStatus(userBookId, e.target.value)}
                                                    >
                                                        <option value="want">Хочу прочитать</option>
                                                        <option value="reading">Читаю сейчас</option>
                                                        <option value="read">Прочитано</option>
                                                    </select>
                                                    <button
                                                        className="btn-icon btn-danger"
                                                        onClick={() => handleRemoveBook(userBookId)}
                                                        title="Удалить книгу"
                                                    >
                                                        Удалить
                                                    </button>
                                                    <button
                                                        className="btn-icon btn-secondary"
                                                        onClick={() => navigate(`/book/${bookId}`)}
                                                        title="Подробнее о книге"
                                                    >
                                                        Подробнее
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
                                    <div className="chart-stats">
                                        <div className="chart-stat-item">
                                            <span className="chart-stat-color" style={{ backgroundColor: '#3b82f6' }}></span>
                                            <span>Хочу прочитать: {stats.plannedBooks}</span>
                                        </div>
                                        <div className="chart-stat-item">
                                            <span className="chart-stat-color" style={{ backgroundColor: '#10b981' }}></span>
                                            <span>Читаю сейчас: {stats.inProgressBooks}</span>
                                        </div>
                                        <div className="chart-stat-item">
                                            <span className="chart-stat-color" style={{ backgroundColor: '#8b5cf6' }}></span>
                                            <span>Прочитано: {stats.completedBooks}</span>
                                        </div>
                                    </div>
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