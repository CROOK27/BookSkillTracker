import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from '../styles/MyLibraryPage.module.css';
import {
    bookApi,
    userBookApi
} from '../api/api';

export default function MyLibraryPage({ user }) {
    const [userBooks, setUserBooks] = useState([]);
    const [allBooks, setAllBooks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    // Функции для преобразования статусов - СИНХРОНИЗИРОВАННЫЕ С BookDetailPage
    const convertBackendToFrontendStatus = (backendStatus) => {
        if (!backendStatus) return 'want';

        const statusMapping = {
            'WantToRead': 'want',
            'Reading': 'reading',
            'Completed': 'read',
            'want_to_read': 'want',
            'want': 'want',
            'reading': 'reading',
            'completed': 'read',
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

    // Функция для отображения текста статуса (для UI)
    const getStatusDisplayText = (frontendStatus) => {
        const statusMap = {
            'want': 'Хочу прочитать',
            'reading': 'Читаю сейчас',
            'read': 'Прочитано'
        };
        return statusMap[frontendStatus] || 'Неизвестно';
    };

    // Функция для отображения текста статуса в табах
    const getTabStatusText = (tabStatus) => {
        const tabMap = {
            'all': 'Все книги',
            'want': 'Хочу прочитать',
            'reading': 'Читаю сейчас',
            'read': 'Прочитано'
        };
        return tabMap[tabStatus] || tabStatus;
    };

    // Загрузка книг пользователя
    const fetchUserBooks = useCallback(async () => {
        if (!user) {
            setUserBooks([]);
            return;
        }

        setLoading(true);
        setError(null);
        try {
            const response = await userBookApi.getUserBooks();
            console.log('User books response:', response);

            if (response.success) {
                // Обработка разных форматов ответа
                let booksData = [];

                // Извлекаем данные с учетом возможного двойного вложения
                let actualData = response.data;

                // Если data содержит свойство data, используем его
                if (actualData && actualData.data) {
                    console.log('Found nested data structure: data.data');
                    actualData = actualData.data;
                }

                // Ищем массив UserBooks
                if (actualData && actualData.UserBooks && Array.isArray(actualData.UserBooks)) {
                    booksData = actualData.UserBooks;
                }
                else if (actualData && Array.isArray(actualData)) {
                    booksData = actualData;
                }
                else if (actualData && actualData.userBooks && Array.isArray(actualData.userBooks)) {
                    booksData = actualData.userBooks;
                }
                else if (actualData && actualData.books && Array.isArray(actualData.books)) {
                    booksData = actualData.books;
                }

                console.log('Extracted books data:', booksData);

                const safeBooks = booksData.map((book, index) => {
                    // Приводим статус к фронтенд формату
                    const backendStatus = book.Status || book.status;
                    const frontendStatus = convertBackendToFrontendStatus(backendStatus);

                    return {
                        id: book.Id || book.id || `userbook-${index}`,
                        userBookId: book.Id || book.id || `userbook-${index}`, // ID записи пользователя
                        bookId: book.BookId || book.bookId || book.BookID, // ID книги
                        title: book.BookTitle || book.bookTitle || book.Title || book.title || 'Без названия',
                        author: book.BookAuthor || book.bookAuthor || book.Author || book.author || 'Автор не указан',
                        description: book.Description || book.description || '',
                        coverImage: book.BookCoverImageUrl || book.bookCoverImageUrl || book.CoverImageUrl || book.coverImageUrl || null,
                        status: frontendStatus,
                        rating: book.Rating || book.rating || 0,
                        notes: book.Notes || book.notes || '',
                        skills: Array.isArray(book.Skills) ? book.Skills :
                            Array.isArray(book.skills) ? book.skills : [],
                        progress: book.Progress || book.progress || 0,
                        startDate: book.StartDate || book.startDate,
                        completedAt: book.EndDate || book.endDate || book.completedAt
                    };
                });

                console.log('Safe books:', safeBooks);
                setUserBooks(safeBooks);
            } else {
                console.error('Ошибка загрузки книг:', response.message || response.error);
                setError(response.message || 'Ошибка загрузки библиотеки');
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
            console.log('All books response:', response);

            if (response.success) {
                let booksData = [];

                if (Array.isArray(response.data)) {
                    booksData = response.data;
                } else if (response.data && response.data.books) {
                    booksData = response.data.books;
                } else if (response.data && Array.isArray(response.data.Books)) {
                    booksData = response.data.Books;
                } else if (response.data && Array.isArray(response.data)) {
                    booksData = response.data;
                }

                console.log('All books data:', booksData);

                const safeBooks = booksData.map(book => ({
                    id: book.id || book.Id,
                    title: book.Title || book.title || 'Без названия',
                    author: book.Author || book.author || 'Автор не указан',
                    coverImage: book.CoverImage || book.coverImage || book.CoverImageUrl || book.coverImageUrl || null,
                    description: book.Description || book.description || '',
                    skills: Array.isArray(book.Skills) ? book.Skills :
                        Array.isArray(book.skills) ? book.skills : []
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
    const handleStatusChange = async (userBookId, bookId, newStatus) => {
        try {
            console.log('Changing status for book:', {
                userBookId,
                bookId,
                newStatus
            });

            // Конвертируем статус в формат бэкенда
            const backendStatus = convertFrontendToBackendStatus(newStatus);
            console.log('Backend status:', backendStatus);

            // Используем userBookId для обновления
            const response = await userBookApi.updateBookStatus(userBookId, backendStatus);
            console.log('Update status response:', response);

            if (response.success) {
                // Обновляем локальное состояние
                setUserBooks(prev => prev.map(book =>
                    book.userBookId === userBookId
                        ? { ...book, status: newStatus }
                        : book
                ));
                alert('Статус книги обновлен!');
            } else {
                console.error('Response error:', response);
                alert('Ошибка при изменении статуса: ' + (response.error || 'Неизвестная ошибка'));
            }
        } catch (error) {
            console.error('Ошибка при изменении статуса:', error);
            alert('Не удалось изменить статус книги');
        }
    };

    // Удаление книги из библиотеки
    const handleRemoveBook = async (userBookId, bookTitle) => {
        if (!window.confirm(`Удалить "${bookTitle}" из вашей библиотеки?`)) {
            return;
        }

        try {
            console.log('Removing book:', userBookId);
            const response = await userBookApi.removeBook(userBookId);
            console.log('Remove book response:', response);

            if (response.success) {
                // Удаляем из локального состояния
                setUserBooks(prev => prev.filter(book => book.userBookId !== userBookId));
                alert('Книга удалена из библиотеки!');
            } else {
                alert('Ошибка при удалении книги: ' + response.error);
            }
        } catch (error) {
            console.error('Ошибка при удалении книги:', error);
            alert('Не удалось удалить книгу');
        }
    };

    // Добавление книги в библиотеку
    const handleAddBook = async (bookId, initialStatus = 'want') => {
        try {
            console.log('Adding book to library:', {
                bookId,
                initialStatus
            });

            // Конвертируем статус в формат бэкенда
            const backendStatus = convertFrontendToBackendStatus(initialStatus);
            console.log('Backend status:', backendStatus);

            const response = await userBookApi.addBookToUser(bookId, backendStatus);
            console.log('Add book response:', response);

            if (response.success) {
                // Перезагружаем книги
                await fetchUserBooks();
                alert('Книга успешно добавлена в библиотеку!');
                // Перенаправляем на страницу книги
                navigate(`/book/${bookId}`);
            } else {
                console.error('Response error:', response);
                alert('Ошибка при добавлении книги: ' + (response.error || 'Неизвестная ошибка'));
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
        const completedBooks = userBooks.filter(b => b.status === 'read').length;
        const wantToReadBooks = userBooks.filter(b => b.status === 'want').length;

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
            'read': styles.statusCompleted,
            'want': styles.statusWantToRead
        };
        return statusClassMap[status] || styles.statusDefault;
    };

    const stats = getStats();
    const filteredBooks = getFilteredBooks();

    // Если пользователь не авторизован
    if (!user) {
        return (
            <div className={styles.page}>
                <main className={styles.main}>
                    <div className={styles.container}>
                        <div className={styles.authRequired}>
                            <h2>📚 Для доступа к библиотеке требуется авторизация</h2>
                            <p>Войдите в систему, чтобы просматривать и управлять вашей библиотекой книг.</p>
                            <button
                                className={styles.loginButton}
                                onClick={() => navigate('/login')}
                            >
                                Войти в систему
                            </button>
                        </div>
                    </div>
                </main>
            </div>
        );
    }

    // Если произошла ошибка
    if (error) {
        return (
            <div className={styles.page}>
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
                            onClick={() => navigate('/books')}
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
                                className={`${styles.tab} ${activeTab === 'read' ? styles.activeTab : ''}`}
                                onClick={() => setActiveTab('read')}
                            >
                                Прочитано ({stats.completed})
                            </button>
                            <button
                                className={`${styles.tab} ${activeTab === 'want' ? styles.activeTab : ''}`}
                                onClick={() => setActiveTab('want')}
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
                                            onClick={() => navigate('/books')}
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
                                <div key={book.userBookId || book.id} className={styles.bookCard}>
                                    <div className={styles.bookHeader}>
                                        <div
                                            className={styles.bookCover}
                                            onClick={() => navigate(`/book/${book.bookId}`)}
                                        >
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
                                            <h3 className={styles.bookTitle} onClick={() => navigate(`/book/${book.bookId}`)}>
                                                {book.title}
                                            </h3>
                                            <p className={styles.bookAuthor}>
                                                {book.author}
                                            </p>
                                            <div className={styles.statusBadgeContainer}>
                                                <span className={`${styles.statusBadge} ${getStatusClass(book.status)}`}>
                                                    {getStatusDisplayText(book.status)}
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

                                    {book.skills && book.skills.length > 0 && (
                                        <div className={styles.skillsSection}>
                                            <h4 className={styles.skillsTitle}>Навыки:</h4>
                                            <div className={styles.skillsList}>
                                                {book.skills.slice(0, 3).map((skill, index) => {
                                                    const skillName = typeof skill === 'object' ?
                                                        (skill.Name || skill.name) : skill;
                                                    const skillId = typeof skill === 'object' ?
                                                        (skill.Id || skill.id) : index;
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
                                        {/* Кнопки в зависимости от статуса */}
                                        {book.status === 'want' && (
                                            <>
                                                <button
                                                    className={styles.startReadingButton}
                                                    onClick={() => handleStatusChange(book.userBookId, book.bookId, 'reading')}
                                                >
                                                    Начать читать
                                                </button>
                                                <button
                                                    className={styles.completeButton}
                                                    onClick={() => handleStatusChange(book.userBookId, book.bookId, 'read')}
                                                >
                                                    Отметить прочитанным
                                                </button>
                                            </>
                                        )}

                                        {book.status === 'reading' && (
                                            <>
                                                <button
                                                    className={styles.completeButton}
                                                    onClick={() => handleStatusChange(book.userBookId, book.bookId, 'read')}
                                                >
                                                    Завершить чтение
                                                </button>
                                                <button
                                                    className={styles.wantToReadButton}
                                                    onClick={() => handleStatusChange(book.userBookId, book.bookId, 'want')}
                                                >
                                                    Вернуть в план
                                                </button>
                                            </>
                                        )}

                                        {book.status === 'read' && (
                                            <>
                                                <button
                                                    className={styles.rereadButton}
                                                    onClick={() => handleStatusChange(book.userBookId, book.bookId, 'reading')}
                                                >
                                                    Перечитать
                                                </button>
                                                <button
                                                    className={styles.wantToReadButton}
                                                    onClick={() => handleStatusChange(book.userBookId, book.bookId, 'want')}
                                                >
                                                    Снова в план
                                                </button>
                                            </>
                                        )}

                                        <button
                                            className={styles.viewButton}
                                            onClick={() => navigate(`/book/${book.bookId}`)}
                                        >
                                            Подробнее
                                        </button>

                                        <button
                                            className={styles.removeButton}
                                            onClick={() => handleRemoveBook(book.userBookId, book.title)}
                                        >
                                            Удалить
                                        </button>
                                    </div>

                                    {book.rating > 0 && (
                                        <div className={styles.ratingSection}>
                                            <span className={styles.ratingText}>
                                                Оценка: {book.rating} ⭐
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
                                        !userBooks.some(userBook =>
                                            userBook.bookId === allBook.id
                                        )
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
                                                    onClick={() => handleAddBook(book.id, 'want')}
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
        </div>
    );
}