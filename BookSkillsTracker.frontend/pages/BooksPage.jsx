import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import styles from '../styles/BooksPage.module.css';
import { getUserBooks, updateBookStatus } from '../api/api';

export default function BooksPage({ user, onLogout }) {
    const [books, setBooks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [updatingBook, setUpdatingBook] = useState(null);
    const navigate = useNavigate();

    // Загрузка книг пользователя
    useEffect(() => {
        const fetchBooks = async () => {
            try {
                const response = await getUserBooks(user.id);
                if (response.success) {
                    setBooks(response.data);
                } else {
                    console.error('Ошибка загрузки книг:', response.error);
                }
            } catch (error) {
                console.error('Ошибка при загрузке книг:', error);
            } finally {
                setLoading(false);
            }
        };

        if (user?.id) {
            fetchBooks();
        }
    }, [user]);

    const handleUpdateStatus = async (bookId, status) => {
        setUpdatingBook(bookId);
        try {
            const response = await updateBookStatus(user.id, bookId, status);
            if (response.success) {
                // Обновляем локальное состояние
                const updatedBooks = books.map(book =>
                    book.id === bookId || book.bookId === bookId
                        ? { ...book, status: status }
                        : book
                );
                setBooks(updatedBooks);

                alert(`Статус книги обновлен: "${getStatusText(status)}"`);
            } else {
                alert('Ошибка при обновлении статуса: ' + response.error);
            }
        } catch (error) {
            console.error('Ошибка при обновлении статуса:', error);
            alert('Произошла ошибка при обновлении статуса');
        } finally {
            setUpdatingBook(null);
        }
    };

    const handleViewBook = (bookId) => {
        navigate(`/book/${bookId}`);
    };

    const getStatusText = (status) => {
        const statusMap = {
            'want_to_read': 'Хочу прочитать',
            'reading': 'Читаю сейчас',
            'completed': 'Прочитано',
            'abandoned': 'Брошено',
            'pending': 'В ожидании'
        };
        return statusMap[status] || status;
    };

    const getStatusClass = (status) => {
        const statusClassMap = {
            'want_to_read': styles.statusWantToRead,
            'reading': styles.statusReading,
            'completed': styles.statusCompleted,
            'abandoned': styles.statusAbandoned,
            'pending': styles.statusPending
        };
        return statusClassMap[status] || styles.statusDefault;
    };

    // Функция для получения навыков книги
    const getBookSkills = (book) => {
        if (!book.skills || book.skills.length === 0) {
            return [];
        }
        return book.skills.slice(0, 3); // Показываем только первые 3 навыка
    };

    // Подсчет книг по статусам
    const getBooksCount = () => {
        const total = books.length;
        const reading = books.filter(b => b.status === 'reading').length;
        const completed = books.filter(b => b.status === 'completed').length;
        const wantToRead = books.filter(b => b.status === 'want_to_read').length;
        
        return { total, reading, completed, wantToRead };
    };

    const bookCounts = getBooksCount();

    return (
        <div className={styles.page}>

            <main className={styles.main}>
                <div className={styles.container}>
                    <div className={styles.header}>
                        <h1 className={styles.title}>📚 Мои книги</h1>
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
                            <div className={styles.statNumber}>{bookCounts.total}</div>
                            <div className={styles.statLabel}>Всего книг</div>
                        </div>
                        <div className={styles.statCard}>
                            <div className={styles.statNumber}>{bookCounts.reading}</div>
                            <div className={styles.statLabel}>Читаю сейчас</div>
                        </div>
                        <div className={styles.statCard}>
                            <div className={styles.statNumber}>{bookCounts.completed}</div>
                            <div className={styles.statLabel}>Прочитано</div>
                        </div>
                        <div className={styles.statCard}>
                            <div className={styles.statNumber}>{bookCounts.wantToRead}</div>
                            <div className={styles.statLabel}>Хочу прочитать</div>
                        </div>
                    </div>

                    {loading ? (
                        <div className={styles.loading}>
                            <div className={styles.spinner}></div>
                            <p>Загружаем вашу библиотеку...</p>
                        </div>
                    ) : books.length === 0 ? (
                        <div className={styles.emptyState}>
                            <div className={styles.emptyIcon}>📚</div>
                            <h3>Ваша библиотека пуста</h3>
                            <p>Начните добавлять книги, чтобы отслеживать свои навыки</p>
                            <div className={styles.emptyActions}>
                                <button
                                    className={styles.browseButton}
                                    onClick={() => navigate('/')}
                                >
                                    🔍 Найти книги
                                </button>
                                <button
                                    className={styles.recommendationsButton}
                                    onClick={() => navigate('/recommendations')}
                                >
                                    💡 Получить рекомендации
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className={styles.booksGrid}>
                            {books.map(book => (
                                <div key={book.id || book.bookId} className={styles.bookCard}>
                                    <div className={styles.bookHeader}>
                                        <div className={styles.bookImage}>
                                            {book.coverImage ? (
                                                <img 
                                                    src={book.coverImage} 
                                                    alt={book.title}
                                                    className={styles.cover}
                                                />
                                            ) : (
                                                <div className={styles.coverPlaceholder}>
                                                    📖
                                                </div>
                                            )}
                                        </div>
                                        <div className={styles.bookInfo}>
                                            <h2 className={styles.bookTitle}>
                                                {book.title}
                                            </h2>
                                            <p className={styles.bookAuthor}>
                                                {book.author || 'Автор не указан'}
                                            </p>
                                            <div className={styles.bookMeta}>
                                                <span className={`${styles.statusBadge} ${getStatusClass(book.status)}`}>
                                                    {getStatusText(book.status)}
                                                </span>
                                                {book.pages && (
                                                    <span className={styles.pages}>
                                                        📄 {book.pages} стр.
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    <div className={styles.bookDetails}>
                                        {book.description && (
                                            <p className={styles.description}>
                                                {book.description.length > 150 
                                                    ? `${book.description.substring(0, 150)}...`
                                                    : book.description
                                                }
                                            </p>
                                        )}

                                        {/* Навыки книги */}
                                        {book.skills && book.skills.length > 0 && (
                                            <div className={styles.skillsSection}>
                                                <h4>Приобретаемые навыки:</h4>
                                                <div className={styles.skillsList}>
                                                    {getBookSkills(book).map((skill, index) => (
                                                        <span key={index} className={styles.skillTag}>
                                                            {skill.name || skill}
                                                        </span>
                                                    ))}
                                                    {book.skills.length > 3 && (
                                                        <span className={styles.moreSkills}>
                                                            +{book.skills.length - 3}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        )}

                                        {/* Прогресс чтения */}
                                        {book.progress && (
                                            <div className={styles.progressSection}>
                                                <div className={styles.progressBar}>
                                                    <div 
                                                        className={styles.progressFill}
                                                        style={{ width: `${book.progress}%` }}
                                                    ></div>
                                                </div>
                                                <span className={styles.progressText}>
                                                    {book.progress}% прочитано
                                                </span>
                                            </div>
                                        )}

                                        {/* Дата добавления/завершения */}
                                        <div className={styles.dates}>
                                            {book.addedAt && (
                                                <p className={styles.date}>
                                                    📅 Добавлено: {new Date(book.addedAt).toLocaleDateString()}
                                                </p>
                                            )}
                                            {book.status === 'completed' && book.completedAt && (
                                                <p className={styles.date}>
                                                    ✅ Завершено: {new Date(book.completedAt).toLocaleDateString()}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    <div className={styles.bookActions}>
                                        <button
                                            onClick={() => handleViewBook(book.id || book.bookId)}
                                            className={styles.viewButton}
                                        >
                                            📖 Подробнее
                                        </button>

                                        {/* Кнопки изменения статуса */}
                                        <div className={styles.statusButtons}>
                                            {book.status !== 'want_to_read' && (
                                                <button
                                                    onClick={() => handleUpdateStatus(book.id || book.bookId, 'want_to_read')}
                                                    disabled={updatingBook === (book.id || book.bookId) || book.status === 'want_to_read'}
                                                    className={`${styles.statusButton} ${styles.wantToReadButton}`}
                                                >
                                                    {updatingBook === (book.id || book.bookId) ? '...' : 'В план'}
                                                </button>
                                            )}
                                            {book.status !== 'reading' && (
                                                <button
                                                    onClick={() => handleUpdateStatus(book.id || book.bookId, 'reading')}
                                                    disabled={updatingBook === (book.id || book.bookId) || book.status === 'reading'}
                                                    className={`${styles.statusButton} ${styles.readingButton}`}
                                                >
                                                    {updatingBook === (book.id || book.bookId) ? '...' : 'Читать'}
                                                </button>
                                            )}
                                            {book.status !== 'completed' && (
                                                <button
                                                    onClick={() => handleUpdateStatus(book.id || book.bookId, 'completed')}
                                                    disabled={updatingBook === (book.id || book.bookId) || book.status === 'completed'}
                                                    className={`${styles.statusButton} ${styles.completedButton}`}
                                                >
                                                    {updatingBook === (book.id || book.bookId) ? '...' : 'Завершить'}
                                                </button>
                                            )}
                                            {book.status !== 'abandoned' && (
                                                <button
                                                    onClick={() => handleUpdateStatus(book.id || book.bookId, 'abandoned')}
                                                    disabled={updatingBook === (book.id || book.bookId) || book.status === 'abandoned'}
                                                    className={`${styles.statusButton} ${styles.abandonedButton}`}
                                                >
                                                    {updatingBook === (book.id || book.bookId) ? '...' : 'Бросить'}
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Секция рекомендаций */}
                    {books.length > 0 && books.length < 5 && (
                        <div className={styles.recommendationsSection}>
                            <h3>💡 Рекомендуем продолжить</h3>
                            <p>Добавьте больше книг в свою библиотеку, чтобы получить больше навыков</p>
                            <button
                                className={styles.recommendationsButton}
                                onClick={() => navigate('/recommendations')}
                            >
                                Посмотреть рекомендации
                            </button>
                        </div>
                    )}
                </div>
            </main>

            <Footer />
        </div>
    );
}