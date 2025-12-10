import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { bookApi, userBookApi, userSkillApi } from '../api/api';
import styles from '../styles/BookDetailPage.module.css';
import {
    Book,
    User,
    Star,
    BookOpen,
    Award,
    ChevronLeft,
    Clock,
    Tag,
    ExternalLink,
    Plus,
    Check,
    Edit,
    Trash2,
    AlertCircle,
    Download,
    Heart,
    Share2,
    Bookmark
} from 'lucide-react';

export default function BookDetailPage({ user, onLogout }) {
    const [book, setBook] = useState(null);
    const [userBook, setUserBook] = useState(null);
    const [relatedBooks, setRelatedBooks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [activeTab, setActiveTab] = useState('overview');
    const [rating, setRating] = useState(0);
    const [notes, setNotes] = useState('');
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

    const { id } = useParams();
    const navigate = useNavigate();
    const isAdmin = user?.role?.toLowerCase() === 'admin';
    const isAuthenticated = !!user;

    useEffect(() => {
        const fetchBookData = async () => {
            try {
                setLoading(true);

                // Загружаем данные книги
                const bookResponse = await bookApi.getBookById(id);

                if (bookResponse.success) {
                    const bookData = bookResponse.data;

                    // Преобразуем данные из API в наш формат
                    const transformedBook = {
                        id: bookData.Id,
                        title: bookData.Title,
                        author: bookData.Author,
                        description: bookData.Description,
                        coverImageUrl: bookData.CoverImageUrl,
                        bookLink: bookData.BookLink,
                        createdAt: bookData.CreatedAt,
                        skills: bookData.Skills?.map(skill => ({
                            id: skill.Id,
                            name: skill.Name,
                            description: skill.Description,
                            category: skill.Category
                        })) || []
                    };

                    setBook(transformedBook);

                    // Загружаем статус книги у пользователя
                    if (isAuthenticated) {
                        const userBooksResponse = await userBookApi.getUserBooks();
                        console.log('UserBooks API Response:', userBooksResponse);

                        if (userBooksResponse.success) {
                            // Универсальное извлечение массива userBooks
                            let userBooksArray = [];

                            // Вариант 1: response.data.userBooks (массив)
                            if (Array.isArray(userBooksResponse.data?.userBooks)) {
                                userBooksArray = userBooksResponse.data.userBooks;
                            }
                            // Вариант 2: response.data (массив)
                            else if (Array.isArray(userBooksResponse.data)) {
                                userBooksArray = userBooksResponse.data;
                            }
                            // Вариант 3: response.userBooks (массив) 
                            else if (Array.isArray(userBooksResponse.userBooks)) {
                                userBooksArray = userBooksResponse.userBooks;
                            }
                            // Вариант 4: response.data.UserBooks (с большой буквы)
                            else if (Array.isArray(userBooksResponse.data?.UserBooks)) {
                                userBooksArray = userBooksResponse.data.UserBooks;
                            }

                            console.log('Extracted userBooks array:', userBooksArray);

                            // Находим книгу пользователя
                            const currentUserBook = userBooksArray.find(ub => {
                                const bookId = ub.bookId || ub.BookId;
                                return bookId === id;
                            });

                            if (currentUserBook) {
                                // Преобразуем статус бэкенда в фронтенд-формат для отображения
                                const frontendStatus = convertBackendToFrontendStatus(
                                    currentUserBook.status || currentUserBook.Status
                                );

                                setUserBook({
                                    ...currentUserBook,
                                    status: frontendStatus
                                });

                                setRating(currentUserBook.rating || currentUserBook.Rating || 0);
                                setNotes(currentUserBook.notes || currentUserBook.Notes || '');
                            }
                        }
                    }

                    // Загружаем похожие книги
                    const relatedResponse = await bookApi.getAllBooks({
                        skill: transformedBook.skills?.[0]?.name
                    });

                    if (relatedResponse.success) {
                        // Преобразуем данные похожих книг
                        let allBooksArray = [];

                        if (Array.isArray(relatedResponse.data?.books)) {
                            allBooksArray = relatedResponse.data.books;
                        } else if (Array.isArray(relatedResponse.data)) {
                            allBooksArray = relatedResponse.data;
                        } else if (Array.isArray(relatedResponse.books)) {
                            allBooksArray = relatedResponse.books;
                        } else if (Array.isArray(relatedResponse.data?.Books)) {
                            allBooksArray = relatedResponse.data.Books;
                        }

                        // Преобразуем каждую книгу в нужный формат
                        const related = allBooksArray
                            .filter(b => {
                                const bookId = b.id || b.Id;
                                return bookId !== id;
                            })
                            .slice(0, 3)
                            .map(bookItem => ({
                                id: bookItem.id || bookItem.Id,
                                title: bookItem.title || bookItem.Title,
                                author: bookItem.author || bookItem.Author,
                                coverImageUrl: bookItem.coverImageUrl || bookItem.CoverImageUrl
                            }));

                        setRelatedBooks(related);
                    }
                } else {
                    console.error('Ошибка загрузки книги:', bookResponse.error);
                }
            } catch (error) {
                console.error('Ошибка при загрузке данных:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchBookData();
    }, [id, isAuthenticated]);

    // Функции для преобразования статусов
    const convertFrontendToBackendStatus = (frontendStatus) => {
        const statusMapping = {
            'want': 'WantToRead',
            'reading': 'Reading',
            'read': 'Completed'
        };
        return statusMapping[frontendStatus] || frontendStatus;
    };

    const convertBackendToFrontendStatus = (backendStatus) => {
        const statusMapping = {
            'WantToRead': 'want',
            'Reading': 'reading',
            'Completed': 'read'
        };
        return statusMapping[backendStatus] || backendStatus;
    };

    const handleStatusChange = async (frontendStatus) => {
        if (!isAuthenticated) {
            navigate('/login');
            return;
        }

        setActionLoading(true);
        try {
            // Конвертируем статус фронтенда в формат бэкенда
            const backendStatus = convertFrontendToBackendStatus(frontendStatus);

            if (!backendStatus) {
                throw new Error(`Неизвестный статус: ${frontendStatus}`);
            }

            let response;

            if (backendStatus === 'WantToRead') {
                // Добавляем книгу со статусом "Хочу прочитать"
                response = await userBookApi.addBookToUser(id, backendStatus);
            } else if (backendStatus === 'Completed') {
                // Отмечаем как прочитанную с рейтингом и заметками
                response = await userBookApi.markAsCompleted(id, rating, notes);
            } else {
                // Обновляем статус на "Читаю сейчас" или другой
                response = await userBookApi.updateBookStatus(id, backendStatus);
            }

            if (response.success) {
                // Обновляем локальное состояние с фронтенд-статусом
                setUserBook(prev => ({
                    ...prev,
                    status: frontendStatus,
                    rating: frontendStatus === 'read' ? rating : prev?.rating,
                    notes: frontendStatus === 'read' ? notes : prev?.notes
                }));

                // Обновляем список навыков пользователя
                if (frontendStatus === 'read') {
                    const skillsResponse = await userSkillApi.getUserSkills();
                    if (skillsResponse.success) {
                        // Можно обновить состояние с новыми навыками
                    }
                }

                alert(`Книга добавлена в "${getStatusText(frontendStatus)}"`);
            } else {
                alert('Ошибка: ' + response.error);
            }
        } catch (error) {
            console.error('Ошибка при изменении статуса:', error);
            alert('Произошла ошибка');
        } finally {
            setActionLoading(false);
        }
    };

    const handleRemoveFromLibrary = async () => {
        if (!userBook) return;

        setActionLoading(true);
        try {
            const response = await userBookApi.removeBook(id);

            if (response.success) {
                setUserBook(null);
                setRating(0);
                setNotes('');
                alert('Книга удалена из вашей библиотеки');
            } else {
                alert('Ошибка: ' + response.error);
            }
        } catch (error) {
            console.error('Ошибка при удалении книги:', error);
            alert('Произошла ошибка');
        } finally {
            setActionLoading(false);
            setShowDeleteConfirm(false);
        }
    };

    const handleEditBook = () => {
        navigate(`/admin/books/edit/${id}`);
    };

    const handleDeleteBook = async () => {
        if (!isAdmin) return;

        setActionLoading(true);
        try {
            const response = await bookApi.deleteBook(id);

            if (response.success) {
                alert('Книга удалена из каталога');
                navigate('/admin/books');
            } else {
                alert('Ошибка: ' + response.error);
            }
        } catch (error) {
            console.error('Ошибка при удалении книги:', error);
            alert('Произошла ошибка');
        } finally {
            setActionLoading(false);
            setShowDeleteConfirm(false);
        }
    };

    const handleShare = () => {
        const shareUrl = window.location.href;
        const shareText = `Посмотрите книгу "${book?.title}" на Book Skills Tracker`;

        if (navigator.share) {
            navigator.share({
                title: book?.title,
                text: shareText,
                url: shareUrl
            });
        } else {
            navigator.clipboard.writeText(shareUrl);
            alert('Ссылка скопирована в буфер обмена!');
        }
    };

    const getStatusText = (frontendStatus) => {
        const statusMap = {
            'want': 'Хочу прочитать',
            'reading': 'Читаю сейчас',
            'read': 'Прочитано'
        };
        return statusMap[frontendStatus] || frontendStatus;
    };

    const getStatusIcon = (frontendStatus) => {
        const iconMap = {
            'want': <Bookmark size={16} />,
            'reading': <BookOpen size={16} />,
            'read': <Check size={16} />
        };
        return iconMap[frontendStatus] || <Book size={16} />;
    };

    const formatDate = (dateString) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        return date.toLocaleDateString('ru-RU', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });
    };

    if (loading) {
        return (
            <div className={styles.page}>
                <main className={styles.main}>
                    <div className={styles.loadingContainer}>
                        <div className={styles.spinner}></div>
                        <p className={styles.loadingText}>Загрузка книги...</p>
                    </div>
                </main>
            </div>
        );
    }

    if (!book) {
        return (
            <div className={styles.page}>
                <main className={styles.main}>
                    <div className={styles.container}>
                        <div className={styles.errorContainer}>
                            <AlertCircle size={48} className={styles.errorIcon} />
                            <h1 className={styles.errorTitle}>Книга не найдена</h1>
                            <p className={styles.errorMessage}>
                                Книга с ID {id} не существует или была удалена.
                            </p>
                            <button
                                className={styles.backButton}
                                onClick={() => navigate('/')}
                            >
                                <ChevronLeft size={20} />
                                Вернуться в каталог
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
                    {/* Навигация */}
                    <div className={styles.navigation}>
                        <button
                            className={styles.backLink}
                            onClick={() => navigate(-1)}
                        >
                            <ChevronLeft size={20} />
                            Назад
                        </button>

                        <div className={styles.breadcrumbs}>
                            <span onClick={() => navigate('/')}>Каталог</span>
                            <span>›</span>
                            <span className={styles.current}>{book.title}</span>
                        </div>
                    </div>

                    {/* Основная информация */}
                    <div className={styles.bookHeader}>
                        <div className={styles.bookCoverSection}>
                            <div className={styles.bookCoverContainer}>
                                <img
                                    src={book.coverImageUrl || 'https://via.placeholder.com/300x450?text=No+Cover'}
                                    alt={book.title}
                                    className={styles.bookCover}
                                    onError={(e) => {
                                        e.target.src = 'https://via.placeholder.com/300x450?text=No+Image';
                                    }}
                                />
                                {userBook && (
                                    <div className={styles.bookStatusBadge}>
                                        {getStatusIcon(userBook.status)}
                                        <span>{getStatusText(userBook.status)}</span>
                                    </div>
                                )}
                            </div>

                            <div className={styles.coverActions}>
                                <button
                                    className={styles.iconButton}
                                    onClick={handleShare}
                                    title="Поделиться"
                                >
                                    <Share2 size={20} />
                                </button>
                                <button
                                    className={styles.iconButton}
                                    onClick={() => window.open(book.bookLink, '_blank')}
                                    title="Открыть ссылку на книгу"
                                    disabled={!book.bookLink}
                                >
                                    <ExternalLink size={20} />
                                </button>
                                <button
                                    className={styles.iconButton}
                                    onClick={() => {/* Добавить в избранное */ }}
                                    title="Добавить в избранное"
                                >
                                    <Heart size={20} />
                                </button>
                            </div>
                        </div>

                        <div className={styles.bookInfo}>
                            <div className={styles.bookHeaderContent}>
                                <h1 className={styles.bookTitle}>{book.title}</h1>
                                <h2 className={styles.bookAuthor}>
                                    <User size={18} />
                                    {book.author}
                                </h2>

                                <div className={styles.bookMeta}>
                                    <div className={styles.metaItem}>
                                        <Clock size={16} />
                                        <span>Добавлено: {formatDate(book.createdAt)}</span>
                                    </div>
                                </div>

                                {/* Навыки книги */}
                                <div className={styles.bookSkills}>
                                    <h3 className={styles.skillsTitle}>
                                        <Award size={18} />
                                        Навыки из этой книги:
                                    </h3>
                                    <div className={styles.skillsGrid}>
                                        {book.skills?.map((skill, index) => (
                                            <div
                                                key={skill.id || index}
                                                className={styles.skillBadge}
                                                style={{
                                                    backgroundColor: skill.category === 'Technical' ? '#dbeafe' :
                                                        skill.category === 'Soft' ? '#d1fae5' : '#ede9fe',
                                                    color: skill.category === 'Technical' ? '#1e40af' :
                                                        skill.category === 'Soft' ? '#065f46' : '#5b21b6'
                                                }}
                                            >
                                                {skill.name}
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Действия с книгой */}
                                <div className={styles.bookActions}>
                                    {!userBook ? (
                                        <>
                                            <button
                                                className={styles.actionButton}
                                                onClick={() => handleStatusChange('want')}
                                                disabled={actionLoading}
                                            >
                                                <Bookmark size={18} />
                                                Хочу прочитать
                                            </button>
                                            <button
                                                className={styles.actionButton}
                                                onClick={() => handleStatusChange('reading')}
                                                disabled={actionLoading}
                                            >
                                                <BookOpen size={18} />
                                                Начать читать
                                            </button>
                                        </>
                                    ) : (
                                        <>
                                            {userBook.status !== 'read' && (
                                                <button
                                                    className={styles.completeButton}
                                                    onClick={() => handleStatusChange('read')}
                                                    disabled={actionLoading}
                                                >
                                                    <Check size={18} />
                                                    Отметить как прочитанную
                                                </button>
                                            )}
                                            <button
                                                className={styles.removeButton}
                                                onClick={() => setShowDeleteConfirm(true)}
                                                disabled={actionLoading}
                                            >
                                                <Trash2 size={18} />
                                                Удалить из библиотеки
                                            </button>
                                        </>
                                    )}

                                    {isAdmin && (
                                        <div className={styles.adminActions}>
                                            <button
                                                className={styles.editButton}
                                                onClick={handleEditBook}
                                            >
                                                <Edit size={18} />
                                                Редактировать
                                            </button>
                                            <button
                                                className={styles.deleteButton}
                                                onClick={() => setShowDeleteConfirm(true)}
                                            >
                                                <Trash2 size={18} />
                                                Удалить книгу
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Табы */}
                    <div className={styles.tabsContainer}>
                        <div className={styles.tabs}>
                            <button
                                className={`${styles.tab} ${activeTab === 'overview' ? styles.active : ''}`}
                                onClick={() => setActiveTab('overview')}
                            >
                                <Book size={18} />
                                Обзор
                            </button>
                            <button
                                className={`${styles.tab} ${activeTab === 'skills' ? styles.active : ''}`}
                                onClick={() => setActiveTab('skills')}
                            >
                                <Award size={18} />
                                Навыки
                            </button>
                            {isAuthenticated && (
                                <button
                                    className={`${styles.tab} ${activeTab === 'notes' ? styles.active : ''}`}
                                    onClick={() => setActiveTab('notes')}
                                >
                                    <Edit size={18} />
                                    Мои заметки
                                </button>
                            )}
                        </div>

                        <div className={styles.tabContent}>
                            {activeTab === 'overview' && (
                                <div className={styles.overviewContent}>
                                    <h3 className={styles.contentTitle}>Описание</h3>
                                    <p className={styles.description}>
                                        {book.description || 'Описание книги отсутствует.'}
                                    </p>

                                    {book.bookLink && (
                                        <div className={styles.externalLink}>
                                            <a
                                                href={book.bookLink}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className={styles.linkButton}
                                            >
                                                <ExternalLink size={18} />
                                                Открыть книгу
                                            </a>
                                        </div>
                                    )}
                                </div>
                            )}

                            {activeTab === 'skills' && (
                                <div className={styles.skillsContent}>
                                    <h3 className={styles.contentTitle}>Что вы узнаете</h3>
                                    <div className={styles.skillsDetailed}>
                                        {book.skills?.map((skill, index) => (
                                            <div key={skill.id || index} className={styles.skillDetail}>
                                                <div className={styles.skillHeader}>
                                                    <div
                                                        className={styles.skillCategory}
                                                        style={{
                                                            backgroundColor: skill.category === 'Technical' ? '#3b82f6' :
                                                                skill.category === 'Soft' ? '#10b981' : '#8b5cf6'
                                                        }}
                                                    >
                                                        {skill.category === 'Technical' ? '💻 Технические' :
                                                            skill.category === 'Soft' ? '🤝 Soft Skills' : '🎨 Творческие'}
                                                    </div>
                                                    <h4 className={styles.skillName}>{skill.name}</h4>
                                                </div>
                                                {skill.description && (
                                                    <p className={styles.skillDescription}>{skill.description}</p>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {activeTab === 'notes' && userBook && (
                                <div className={styles.notesContent}>
                                    <h3 className={styles.contentTitle}>Мои заметки</h3>

                                    <div className={styles.ratingSection}>
                                        <h4>Ваша оценка:</h4>
                                        <div className={styles.starRating}>
                                            {[1, 2, 3, 4, 5].map((star) => (
                                                <button
                                                    key={star}
                                                    className={`${styles.star} ${rating >= star ? styles.active : ''}`}
                                                    onClick={() => setRating(star)}
                                                >
                                                    <Star size={24} />
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <div className={styles.notesEditor}>
                                        <h4>Заметки о книге:</h4>
                                        <textarea
                                            value={notes}
                                            onChange={(e) => setNotes(e.target.value)}
                                            className={styles.notesTextarea}
                                            placeholder="Запишите свои мысли, идеи, цитаты..."
                                            rows="8"
                                        />
                                        <button
                                            className={styles.saveNotesButton}
                                            onClick={() => handleStatusChange('read')}
                                            disabled={actionLoading}
                                        >
                                            Сохранить заметки
                                        </button>
                                    </div>

                                    {userBook.status === 'read' && userBook.endDate && (
                                        <div className={styles.readingInfo}>
                                            <p>
                                                <strong>Прочитана:</strong> {formatDate(userBook.endDate)}
                                            </p>
                                            {userBook.rating && (
                                                <p>
                                                    <strong>Ваша оценка:</strong> {userBook.rating}/5
                                                </p>
                                            )}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Похожие книги */}
                    {relatedBooks.length > 0 && (
                        <div className={styles.relatedBooks}>
                            <h3 className={styles.relatedTitle}>Похожие книги</h3>
                            <div className={styles.relatedGrid}>
                                {relatedBooks.map(relatedBook => (
                                    <div
                                        key={relatedBook.id}
                                        className={styles.relatedCard}
                                        onClick={() => navigate(`/book/${relatedBook.id}`)}
                                    >
                                        <img
                                            src={relatedBook.coverImageUrl || 'https://via.placeholder.com/120x180?text=No+Cover'}
                                            alt={relatedBook.title}
                                            className={styles.relatedCover}
                                        />
                                        <div className={styles.relatedInfo}>
                                            <h4 className={styles.relatedBookTitle}>{relatedBook.title}</h4>
                                            <p className={styles.relatedBookAuthor}>{relatedBook.author}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Модальное окно подтверждения удаления */}
                    {showDeleteConfirm && (
                        <div className={styles.modalOverlay}>
                            <div className={styles.modal}>
                                <h3 className={styles.modalTitle}>
                                    {isAdmin ? 'Удалить книгу из каталога?' : 'Удалить книгу из библиотеки?'}
                                </h3>
                                <p className={styles.modalText}>
                                    {isAdmin
                                        ? 'Книга будет полностью удалена из системы. Это действие нельзя отменить.'
                                        : 'Книга будет удалена из вашей библиотеки. Вы можете добавить её снова позже.'
                                    }
                                </p>
                                <div className={styles.modalActions}>
                                    <button
                                        className={styles.modalCancel}
                                        onClick={() => setShowDeleteConfirm(false)}
                                        disabled={actionLoading}
                                    >
                                        Отмена
                                    </button>
                                    <button
                                        className={styles.modalConfirm}
                                        onClick={isAdmin ? handleDeleteBook : handleRemoveFromLibrary}
                                        disabled={actionLoading}
                                    >
                                        {actionLoading ? 'Удаление...' : 'Удалить'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </main>

            <Footer />
        </div>
    );
}