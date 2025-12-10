import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import styles from '../styles/MyLibraryPage.module.css';
import {
    bookApi,
    userBookApi
} from '../api/api';

export default function MyLibraryPage({ user, onLogout }) {
    const [userBooks, setUserBooks] = useState([]);
    const [allBooks, setAllBooks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('reading');
    const [searchTerm, setSearchTerm] = useState('');
    const [error, setError] = useState(null); // Добавляем состояние для ошибок
    const navigate = useNavigate();

    // Загрузка книг пользователя
    const fetchUserBooks = useCallback(async () => {
        if (!user) {
            setUserBooks([]);
            return;
        }

        setLoading(true);
        setError(null); // Сбрасываем ошибку
        try {
            const response = await userBookApi.getUserBooks();
            if (response.success) {
                // Безопасное преобразование данных
                const books = Array.isArray(response.data) ? response.data : [];
                const safeBooks = books.map(book => ({
                    id: book?.id || book?.bookId || `book-${Math.random()}`,
                    bookId: book?.bookId || book?.id,
                    title: book?.title || book?.bookTitle || 'Без названия',
                    author: book?.author || 'Автор не указан',
                    description: book?.description || '',
                    coverImage: book?.coverImage || book?.coverImageUrl || null,
                    status: book?.status || 'want_to_read',
                    skills: Array.isArray(book?.skills) ? book.skills : [],
                    progress: book?.progress || 0
                }));
                setUserBooks(safeBooks);
            } else {
                console.error('Ошибка загрузки книг:', response.error);
                setError(response.error);
            }
        } catch (error) {
            console.error('Ошибка при загрузке книг:', error);
            setError('Не удалось загрузить библиотеку');
        } finally {
            setLoading(false);
        }
    }, [user]);

    // Загрузка всех книг для поиска
    const fetchAllBooks = useCallback(async () => {
        try {
            const response = await bookApi.getAllBooks();
            if (response.success) {
                // Безопасное преобразование данных
                const books = Array.isArray(response.data) ? response.data : [];
                const safeBooks = books.map(book => ({
                    id: book?.id || `all-book-${Math.random()}`,
                    title: book?.title || 'Без названия',
                    author: book?.author || 'Автор не указан',
                    coverImage: book?.coverImage || book?.coverImageUrl || null,
                    description: book?.description || ''
                }));
                setAllBooks(safeBooks);
            }
        } catch (error) {
            console.error('Ошибка загрузки всех книг:', error);
        }
    }, []);

    useEffect(() => {
        fetchUserBooks();
        fetchAllBooks();
    }, [fetchUserBooks, fetchAllBooks]);

    // Фильтрация книг по активной вкладке
    const getFilteredBooks = () => {
        let filtered = userBooks;

        // Фильтрация по статусу
        if (activeTab !== 'all') {
            filtered = userBooks.filter(book => book.status === activeTab);
        }

        // Поиск по названию и автору
        if (searchTerm.trim()) {
            const term = searchTerm.toLowerCase();
            filtered = filtered.filter(book => {
                const title = (book.title || '').toLowerCase();
                const author = (book.author || '').toLowerCase();
                return title.includes(term) || author.includes(term);
            });
        }

        return filtered;
    };

    // Изменение статуса книги
    const handleStatusChange = async (bookId, newStatus) => {
        try {
            const response = await userBookApi.updateBookStatus(bookId, newStatus);
            if (response.success) {
                // Обновляем локальное состояние
                setUserBooks(prev => prev.map(book =>
                    book.id === bookId ? { ...book, status: newStatus } : book
                ));
            }
        } catch (error) {
            console.error('Ошибка при изменении статуса:', error);
            alert('Не удалось изменить статус книги');
        }
    };

    // Удаление книги из библиотеки
    const handleRemoveBook = async (bookId, bookTitle) => {
        if (!window.confirm(`Удалить "${bookTitle}" из вашей библиотеки?`)) {
            return;
        }

        try {
            const response = await userBookApi.removeBook(bookId);
            if (response.success) {
                setUserBooks(prev => prev.filter(book => book.id !== bookId));
            }
        } catch (error) {
            console.error('Ошибка при удалении книги:', error);
            alert('Не удалось удалить книгу');
        }
    };

    // Добавление книги в библиотеку
    const handleAddBook = async (bookId, initialStatus = 'want_to_read') => {
        try {
            const response = await userBookApi.addBookToUser(bookId, initialStatus);
            if (response.success) {
                // Перезагружаем книги
                await fetchUserBooks();
                // Перенаправляем на страницу книги
                navigate(`/book/${bookId}`);
            }
        } catch (error) {
            console.error('Ошибка при добавлении книги:', error);
            alert('Не удалось добавить книгу');
        }
    };

    // Получение статистики
    const getStats = () => {
        const totalBooks = userBooks.length;
        const readingBooks = userBooks.filter(b => b.status === 'reading').length;
        const completedBooks = userBooks.filter(b => b.status === 'completed').length;
        const wantToReadBooks = userBooks.filter(b => b.status === 'want_to_read').length;

        return {
            total: totalBooks,
            reading: readingBooks,
            completed: completedBooks,
            wantToRead: wantToReadBooks,
            progress: totalBooks > 0 ? Math.round((completedBooks / totalBooks) * 100) : 0
        };
    };

    // Функция для получения класса статуса
    const getStatusClass = (status) => {
        const statusClassMap = {
            'reading': styles.statusReading,
            'completed': styles.statusCompleted,
            'want_to_read': styles.statusWantToRead,
            'abandoned': styles.statusAbandoned
        };
        return statusClassMap[status] || styles.statusDefault;
    };

    // Функция для получения текста статуса
    const getStatusText = (status) => {
        const statusMap = {
            'reading': 'Читаю сейчас',
            'completed': 'Прочитано',
            'want_to_read': 'Хочу прочитать',
            'abandoned': 'Брошено'
        };
        return statusMap[status] || 'Неизвестно';
    };

    const stats = getStats();
    const filteredBooks = getFilteredBooks();

    // Если произошла ошибка
    if (error) {
        return (
            <div className={styles.page}>
                <Header
                    isAuthenticated={true}
                    onLogout={onLogout}
                    user={user}
                />
                <main className={styles.main}>
                    <div className={styles.container}>
                        <div className={styles.errorState}>
                            <h3>😔 Произошла ошибка</h3>
                            <p>{error}</p>
                            <button
                                className={styles.retryButton}
                                onClick={fetchUserBooks}
                            >
                                Попробовать снова
                            </button>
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
                    <div className={styles.headerSection}>
                        <h1 className={styles.title}>📚 Моя библиотека</h1>
                        <button
                            className={styles.exploreButton}
                            onClick={() => navigate('/')}
                        >
                            🔍 Найти новые книги
                        </button>
                    </div>

                    {/* Статистика */}
                    <div className={styles.statsContainer}>
                        <div className={styles.statCard}>
                            <div className={styles.statNumber}>{stats.total}</div>
                            <div className={styles.statLabel}>Всего книг</div>
                        </div>
                        <div className={styles.statCard}>
                            <div className={styles.statNumber}>{stats.reading}</div>
                            <div className={styles.statLabel}>Читаю сейчас</div>
                        </div>
                        <div className={styles.statCard}>
                            <div className={styles.statNumber}>{stats.completed}</div>
                            <div className={styles.statLabel}>Прочитано</div>
                        </div>
                        <div className={styles.statCard}>
                            <div className={styles.statNumber}>{stats.wantToRead}</div>
                            <div className={styles.statLabel}>Хочу прочитать</div>
                        </div>
                        <div className={styles.statCard}>
                            <div className={styles.statNumber}>{stats.progress}%</div>
                            <div className={styles.statLabel}>Прогресс</div>
                        </div>
                    </div>

                    {/* Поиск и фильтры */}
                    <div className={styles.filtersSection}>
                        <div className={styles.searchBox}>
                            <input
                                type="text"
                                placeholder="🔍 Поиск по названию или автору..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className={styles.searchInput}
                            />
                        </div>

                        <div className={styles.tabs}>
                            <button
                                className={`${styles.tab} ${activeTab === 'all' ? styles.activeTab : ''}`}
                                onClick={() => setActiveTab('all')}
                            >
                                Все книги ({userBooks.length})
                            </button>
                            <button
                                className={`${styles.tab} ${activeTab === 'reading' ? styles.activeTab : ''}`}
                                onClick={() => setActiveTab('reading')}
                            >
                                Читаю сейчас ({stats.reading})
                            </button>
                            <button
                                className={`${styles.tab} ${activeTab === 'completed' ? styles.activeTab : ''}`}
                                onClick={() => setActiveTab('completed')}
                            >
                                Прочитано ({stats.completed})
                            </button>
                            <button
                                className={`${styles.tab} ${activeTab === 'want_to_read' ? styles.activeTab : ''}`}
                                onClick={() => setActiveTab('want_to_read')}
                            >
                                Хочу прочитать ({stats.wantToRead})
                            </button>
                        </div>
                    </div>

                    {/* Список книг */}
                    {loading ? (
                        <div className={styles.loading}>
                            <div className={styles.spinner}></div>
                            <p>Загружаем вашу библиотеку...</p>
                        </div>
                    ) : filteredBooks.length === 0 ? (
                        <div className={styles.emptyState}>
                            {searchTerm ? (
                                <>
                                    <p>📭 По запросу "{searchTerm}" ничего не найдено</p>
                                    <button
                                        className={styles.clearSearchButton}
                                        onClick={() => setSearchTerm('')}
                                    >
                                        Очистить поиск
                                    </button>
                                </>
                            ) : (
                                <>
                                    <div className={styles.emptyStateIcon}>📚</div>
                                    <h3>Ваша библиотека пуста</h3>
                                    <p>Добавьте книги, чтобы начать отслеживать свои навыки</p>
                                    <div className={styles.emptyStateActions}>
                                        <button
                                            className={styles.exploreBooksButton}
                                            onClick={() => navigate('/')}
                                        >
                                            🔍 Найти книги
                                        </button>
                                        <button
                                            className={styles.viewRecommendationsButton}
                                            onClick={() => navigate('/recommendations')}
                                        >
                                            💡 Получить рекомендации
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    ) : (
                        <div className={styles.booksGrid}>
                            {filteredBooks.map(book => (
                                <div key={book.id} className={styles.bookCard}>
                                    <div className={styles.bookHeader}>
                                        <div className={styles.bookCover}>
                                            {book.coverImage ? (
                                                <img
                                                    src={book.coverImage}
                                                    alt={book.title}
                                                    className={styles.coverImage}
                                                    onError={(e) => {
                                                        e.target.style.display = 'none';
                                                        e.target.parentNode.innerHTML =
                                                            '<div class="' + styles.coverPlaceholder + '">📖</div>';
                                                    }}
                                                />
                                            ) : (
                                                <div className={styles.coverPlaceholder}>
                                                    📖
                                                </div>
                                            )}
                                        </div>
                                        <div className={styles.bookInfo}>
                                            <h3 className={styles.bookTitle}>
                                                {book.title}
                                            </h3>
                                            <p className={styles.bookAuthor}>
                                                {book.author}
                                            </p>
                                            <div className={styles.statusBadgeContainer}>
                                                <span className={`${styles.statusBadge} ${getStatusClass(book.status)}`}>
                                                    {getStatusText(book.status)}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {book.description && (
                                        <div className={styles.bookDescription}>
                                            <p className={styles.descriptionText}>
                                                {book.description.length > 150
                                                    ? `${book.description.substring(0, 150)}...`
                                                    : book.description}
                                            </p>
                                        </div>
                                    )}

                                    {book.skills.length > 0 && (
                                        <div className={styles.skillsSection}>
                                            <h4 className={styles.skillsTitle}>Навыки:</h4>
                                            <div className={styles.skillsList}>
                                                {book.skills.slice(0, 3).map((skill, index) => {
                                                    const skillName = typeof skill === 'object' ? skill.name : skill;
                                                    const skillId = typeof skill === 'object' ? skill.id : index;
                                                    return (
                                                        <span key={skillId} className={styles.skillTag}>
                                                            {skillName || 'Навык'}
                                                        </span>
                                                    );
                                                })}
                                                {book.skills.length > 3 && (
                                                    <span className={styles.moreSkillsTag}>
                                                        +{book.skills.length - 3}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    )}

                                    <div className={styles.bookActions}>
                                        {book.status === 'want_to_read' && (
                                            <>
                                                <button
                                                    className={styles.startReadingButton}
                                                    onClick={() => handleStatusChange(book.id, 'reading')}
                                                >
                                                    Начать читать
                                                </button>
                                                <button
                                                    className={styles.completeButton}
                                                    onClick={() => handleStatusChange(book.id, 'completed')}
                                                >
                                                    Отметить прочитанным
                                                </button>
                                            </>
                                        )}

                                        {book.status === 'reading' && (
                                            <>
                                                <button
                                                    className={styles.completeButton}
                                                    onClick={() => handleStatusChange(book.id, 'completed')}
                                                >
                                                    Завершить чтение
                                                </button>
                                                <button
                                                    className={styles.abandonButton}
                                                    onClick={() => handleStatusChange(book.id, 'abandoned')}
                                                >
                                                    Бросить
                                                </button>
                                            </>
                                        )}

                                        {book.status === 'completed' && (
                                            <button
                                                className={styles.rereadButton}
                                                onClick={() => handleStatusChange(book.id, 'reading')}
                                            >
                                                Перечитать
                                            </button>
                                        )}

                                        <button
                                            className={styles.viewButton}
                                            onClick={() => navigate(`/book/${book.id}`)}
                                        >
                                            Подробнее
                                        </button>

                                        <button
                                            className={styles.removeButton}
                                            onClick={() => handleRemoveBook(book.id, book.title)}
                                        >
                                            Удалить
                                        </button>
                                    </div>

                                    {book.progress > 0 && (
                                        <div className={styles.progressSection}>
                                            <div className={styles.progressBar}>
                                                <div
                                                    className={styles.progressFill}
                                                    style={{ width: `${Math.min(book.progress, 100)}%` }}
                                                ></div>
                                            </div>
                                            <span className={styles.progressText}>
                                                {book.progress}% прочитано
                                            </span>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Секция быстрого добавления книг */}
                    {userBooks.length > 0 && allBooks.length > userBooks.length && (
                        <div className={styles.quickAddSection}>
                            <h3 className={styles.quickAddTitle}>
                                ✨ Добавить еще книги в вашу библиотеку
                            </h3>
                            <p className={styles.quickAddSubtitle}>
                                Рекомендуем на основе ваших интересов
                            </p>
                            <div className={styles.quickAddGrid}>
                                {allBooks
                                    .filter(allBook =>
                                        !userBooks.some(userBook => userBook.id === allBook.id)
                                    )
                                    .slice(0, 4)
                                    .map(book => (
                                        <div key={book.id} className={styles.quickAddCard}>
                                            <div className={styles.quickAddCover}>
                                                {book.coverImage ? (
                                                    <img
                                                        src={book.coverImage}
                                                        alt={book.title}
                                                        className={styles.quickAddCoverImage}
                                                        onError={(e) => {
                                                            e.target.style.display = 'none';
                                                            e.target.parentNode.innerHTML =
                                                                '<div class="' + styles.quickAddPlaceholder + '">📘</div>';
                                                        }}
                                                    />
                                                ) : (
                                                    <div className={styles.quickAddPlaceholder}>📘</div>
                                                )}
                                            </div>
                                            <div className={styles.quickAddInfo}>
                                                <h4>{book.title}</h4>
                                                <p>{book.author}</p>
                                                <button
                                                    className={styles.quickAddButton}
                                                    onClick={() => handleAddBook(book.id)}
                                                >
                                                    + Добавить
                                                </button>
                                            </div>
                                        </div>
                                    ))
                                }
                            </div>
                        </div>
                    )}
                </div>
            </main>

            <Footer />
        </div>
    );
}