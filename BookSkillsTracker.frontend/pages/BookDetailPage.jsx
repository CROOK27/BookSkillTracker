import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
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
    const [showRemoveFromLibraryConfirm, setShowRemoveFromLibraryConfirm] = useState(false);

    const { id } = useParams();
    const navigate = useNavigate();
    const isAdmin = user?.role?.toLowerCase() === 'admin';
    const isAuthenticated = !!user;

    useEffect(() => {
        console.log('=== BOOK DETAIL PAGE MOUNTED ===');
        console.log('Book ID from URL:', id);
        console.log('Is authenticated:', isAuthenticated);
        console.log('User:', user);

        const fetchBookData = async () => {
            try {
                setLoading(true);

                // Загружаем данные книги
                const bookResponse = await bookApi.getBookById(id);
                console.log('Book API Response:', bookResponse);

                if (bookResponse.success) {
                    const bookData = bookResponse.data;

                    // Преобразуем данные из API в наш формат
                    const transformedBook = {
                        id: bookData.Id || bookData.id,
                        title: bookData.Title || bookData.title,
                        author: bookData.Author || bookData.author,
                        description: bookData.Description || bookData.description,
                        coverImageUrl: bookData.CoverImageUrl || bookData.coverImageUrl,
                        bookLink: bookData.BookLink || bookData.bookLink,
                        createdAt: bookData.CreatedAt || bookData.createdAt,
                        skills: Array.isArray(bookData.Skills) ? bookData.Skills.map(skill => ({
                            id: skill.Id || skill.id,
                            name: skill.Name || skill.name,
                            description: skill.Description || skill.description,
                            category: skill.Category || skill.category
                        })) : []
                    };

                    setBook(transformedBook);

                    // Загружаем статус книги у пользователя
                    if (isAuthenticated) {
                        await fetchUserBookStatus(transformedBook.id);
                    }

                    // Загружаем похожие книги
                    await fetchRelatedBooks();

                } else {
                    console.error('Ошибка загрузки книги:', bookResponse.error);
                }
            } catch (error) {
                console.error('Ошибка при загрузке данных:', error);
            } finally {
                setLoading(false);
            }
        };

        const fetchUserBookStatus = async (bookId) => {
            try {
                // Получаем ВСЕ книги пользователя
                const userBooksResponse = await userBookApi.getUserBooks();
                console.log('UserBooks API FULL Response:', userBooksResponse);

                if (userBooksResponse.success && userBooksResponse.data) {
                    // Извлекаем данные с учетом возможного двойного вложения
                    let actualData = userBooksResponse.data;

                    // Если data содержит свойство data, используем его
                    if (actualData && actualData.data) {
                        console.log('Found nested data structure: data.data');
                        actualData = actualData.data;
                    }

                    console.log('Actual data after extraction:', actualData);

                    // Извлекаем массив книг из actualData
                    let userBooksArray = [];

                    // Пробуем найти UserBooks
                    if (actualData.UserBooks && Array.isArray(actualData.UserBooks)) {
                        userBooksArray = actualData.UserBooks;
                        console.log('Found UserBooks array');
                    }
                    else if (actualData.userBooks && Array.isArray(actualData.userBooks)) {
                        userBooksArray = actualData.userBooks;
                        console.log('Found userBooks array');
                    }
                    else if (Array.isArray(actualData)) {
                        userBooksArray = actualData;
                        console.log('Found array directly in data');
                    }

                    console.log('Extracted userBooks array:', userBooksArray);
                    console.log('Array length:', userBooksArray.length);

                    // Если нашли массив, ищем книгу
                    if (Array.isArray(userBooksArray) && userBooksArray.length > 0) {
                        const currentBookId = bookId || id;
                        console.log('Looking for book with ID:', currentBookId);

                        // Ищем книгу по BookId
                        const currentUserBook = userBooksArray.find(ub => {
                            const ubBookId = ub.BookId || ub.bookId;
                            return ubBookId && String(ubBookId) === String(currentBookId);
                        });

                        console.log('Found user book:', currentUserBook);

                        if (currentUserBook) {
                            // Получаем статус
                            const backendStatus = currentUserBook.Status ||
                                currentUserBook.status ||
                                'WantToRead';

                            const frontendStatus = convertBackendToFrontendStatus(backendStatus);

                            // Создаем объект userBook
                            const userBookData = {
                                id: currentUserBook.Id || currentUserBook.id,
                                bookId: currentUserBook.BookId || currentUserBook.bookId,
                                bookTitle: currentUserBook.BookTitle || currentUserBook.bookTitle,
                                bookAuthor: currentUserBook.BookAuthor || currentUserBook.bookAuthor,
                                bookCoverImageUrl: currentUserBook.BookCoverImageUrl || currentUserBook.bookCoverImageUrl,
                                status: frontendStatus,
                                rating: currentUserBook.Rating || currentUserBook.rating || 0,
                                notes: currentUserBook.Notes || currentUserBook.notes || '',
                                startDate: currentUserBook.StartDate || currentUserBook.startDate,
                                endDate: currentUserBook.EndDate || currentUserBook.endDate,
                                skills: currentUserBook.Skills || currentUserBook.skills || []
                            };

                            console.log('Setting user book data:', userBookData);
                            setUserBook(userBookData);

                            // Устанавливаем рейтинг и заметки
                            setRating(userBookData.rating);
                            setNotes(userBookData.notes);
                        } else {
                            console.log('Book not found in user library');
                            setUserBook(null);
                        }
                    } else {
                        console.log('No user books found or empty array');
                        setUserBook(null);
                    }
                } else {
                    console.log('No user books response or failed response');
                    setUserBook(null);
                }
            } catch (userBookError) {
                console.error('Error fetching user books:', userBookError);
                setUserBook(null);
            }
        };

        const fetchRelatedBooks = async () => {
            try {
                const relatedResponse = await bookApi.getAllBooks();

                if (relatedResponse.success) {
                    let allBooksArray = [];

                    if (Array.isArray(relatedResponse.data)) {
                        allBooksArray = relatedResponse.data;
                    } else if (relatedResponse.data && Array.isArray(relatedResponse.data.books)) {
                        allBooksArray = relatedResponse.data.books;
                    } else if (relatedResponse.data && Array.isArray(relatedResponse.data.Books)) {
                        allBooksArray = relatedResponse.data.Books;
                    }

                    const related = allBooksArray
                        .filter(b => {
                            const bookIdVal = b.id || b.Id;
                            return String(bookIdVal) !== id && Array.isArray(b.Skills) && b.Skills.length > 0;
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
            } catch (relatedError) {
                console.error('Error fetching related books:', relatedError);
            }
        };

        fetchBookData();
    }, [id, isAuthenticated]);

    // Функции для преобразования статусов - УНИФИЦИРОВАННЫЙ ФОРМАТ
    const convertFrontendToBackendStatus = (frontendStatus) => {
        // Принимаем 'want', 'reading', 'read' и возвращаем 'WantToRead', 'Reading', 'Completed'
        const statusMapping = {
            'want': 'WantToRead',
            'reading': 'Reading',
            'read': 'Completed'
        };
        return statusMapping[frontendStatus] || 'WantToRead';
    };

    const convertBackendToFrontendStatus = (backendStatus) => {
        // Принимаем 'WantToRead', 'Reading', 'Completed' и возвращаем 'want', 'reading', 'read'
        if (!backendStatus) return 'want';

        const statusMapping = {
            'WantToRead': 'want',
            'Reading': 'reading',
            'Completed': 'read'
        };

        return statusMapping[backendStatus] || 'want';
    };

    const handleStatusChange = async (frontendStatus) => {
        if (!isAuthenticated) {
            navigate('/login');
            return;
        }

        setActionLoading(true);
        try {
            const backendStatus = convertFrontendToBackendStatus(frontendStatus);

            if (!backendStatus) {
                throw new Error(`Неизвестный статус: ${frontendStatus}`);
            }

            console.log('=== ИЗМЕНЕНИЕ СТАТУСА КНИГИ ===');
            console.log('Frontend статус:', frontendStatus);
            console.log('Backend статус:', backendStatus);
            console.log('ID книги:', id);
            console.log('Книга в библиотеке:', !!userBook);

            let response;

            if (frontendStatus === 'read') {
                // ОТМЕТКА КНИГИ КАК ПРОЧИТАННОЙ
                console.log('1. Отмечаем книгу как прочитанную...');

                // Если книги нет в библиотеке, сначала добавляем
                if (!userBook) {
                    console.log('1.1 Сначала добавляем книгу в библиотеку со статусом WantToRead');
                    const addResponse = await userBookApi.addBookToUser(id, 'WantToRead');

                    if (!addResponse.success) {
                        console.error('Ошибка добавления книги:', addResponse.error);
                        throw new Error('Не удалось добавить книгу: ' + addResponse.error);
                    }

                    console.log('✅ Книга добавлена в библиотеку');

                    // Создаем временный объект userBook
                    const tempUserBook = {
                        id: addResponse.data?.data?.id || addResponse.data?.id || `temp-${Date.now()}`,
                        bookId: id,
                        bookTitle: book?.title,
                        bookAuthor: book?.author,
                        status: 'want',
                        rating: 0,
                        notes: ''
                    };

                    setUserBook(tempUserBook);
                }

                console.log('1.2 Отмечаем книгу как прочитанную...');
                response = await userBookApi.markAsCompleted(id, rating || 5, notes || '');
                console.log('Ответ markAsCompleted:', response);

                if (response.success) {
                    // Обновляем локальное состояние
                    const updatedUserBook = {
                        ...userBook,
                        status: 'read',
                        rating: rating || 5,
                        notes: notes || '',
                        endDate: new Date().toISOString()
                    };

                    setUserBook(updatedUserBook);

                    // Обновляем навыки пользователя
                    console.log('🔄 Обновляем навыки пользователя...');
                    try {
                        const skillsResponse = await userSkillApi.getUserSkills();
                        if (skillsResponse.success) {
                            console.log('✅ Навыки обновлены');
                        }
                    } catch (skillsError) {
                        console.warn('Не удалось обновить навыки:', skillsError);
                    }

                    alert('✅ Книга отмечена как прочитанная! Навыки добавлены в ваш профиль.');
                } else {
                    throw new Error(response.error || 'Ошибка при отметке книги как прочитанной');
                }

            } else {
                // ИЗМЕНЕНИЕ ОБЫЧНОГО СТАТУСА
                console.log('2. Изменяем статус книги...');

                if (!userBook) {
                    // Добавляем книгу в библиотеку
                    console.log('2.1 Добавляем книгу в библиотеку...');
                    response = await userBookApi.addBookToUser(id, backendStatus);
                    console.log('Ответ добавления:', response);

                    if (response.success) {
                        const newUserBook = {
                            id: response.data?.data?.id || response.data?.id || `temp-${Date.now()}`,
                            bookId: id,
                            bookTitle: book?.title,
                            bookAuthor: book?.author,
                            status: frontendStatus,
                            rating: 0,
                            notes: ''
                        };

                        setUserBook(newUserBook);
                        alert(`✅ Книга добавлена в "${getStatusText(frontendStatus)}"`);
                    } else {
                        console.error('Ошибка добавления:', response.error);
                        throw new Error('Ошибка при добавлении книги: ' + response.error);
                    }
                } else {
                    // Обновляем статус существующей книги
                    console.log('2.2 Обновляем статус существующей книги...');
                    console.log('ID записи для обновления:', userBook.id);

                    // Используем userBook.id для обновления существующей записи
                    response = await userBookApi.updateBookStatus(userBook.id, backendStatus);
                    console.log('Ответ обновления:', response);

                    if (response.success) {
                        const updatedUserBook = {
                            ...userBook,
                            status: frontendStatus
                        };

                        setUserBook(updatedUserBook);
                        alert(`✅ Статус изменен на "${getStatusText(frontendStatus)}"`);
                    } else {
                        console.error('Ошибка обновления:', response.error);
                        throw new Error('Ошибка при обновлении статуса: ' + response.error);
                    }
                }
            }

        } catch (error) {
            console.error('❌ Ошибка при изменении статуса:', error);
            alert('❌ Ошибка: ' + error.message);
        } finally {
            setActionLoading(false);
        }
    };

    const handleRemoveFromLibrary = async () => {
        if (!userBook) return;

        setActionLoading(true);
        try {
            console.log('Удаляем книгу из библиотеки пользователя...');
            console.log('ID записи для удаления:', userBook.id);

            // Используем userBook.id для удаления
            const response = await userBookApi.removeBook(userBook.id);
            console.log('Ответ удаления:', response);

            if (response.success) {
                setUserBook(null);
                setRating(0);
                setNotes('');
                alert('✅ Книга удалена из вашей библиотеки');
            } else {
                alert('Ошибка: ' + response.error);
            }
        } catch (error) {
            console.error('Ошибка при удалении книги из библиотеки:', error);
            alert('Произошла ошибка при удалении книги из библиотеки');
        } finally {
            setActionLoading(false);
            setShowRemoveFromLibraryConfirm(false);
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
                alert('✅ Книга удалена из каталога');
                navigate('/admin/books');
            } else {
                alert('Ошибка: ' + response.error);
            }
        } catch (error) {
            console.error('Ошибка при удалении книги из каталога:', error);
            alert('Произошла ошибка при удалении книги из каталога');
        } finally {
            setActionLoading(false);
            setShowDeleteConfirm(false);
        }
    };

    const handleSaveNotes = async () => {
        if (!isAuthenticated || !userBook) return;

        setActionLoading(true);
        try {
            console.log('Сохранение заметок...');

            // Используем markAsCompleted для сохранения заметок
            const response = await userBookApi.markAsCompleted(id, rating, notes);

            if (response.success) {
                setUserBook({
                    ...userBook,
                    rating,
                    notes,
                    status: 'read' // Убедимся, что статус "прочитано"
                });
                alert('✅ Заметки сохранены');
            } else {
                alert('Ошибка: ' + response.error);
            }
        } catch (error) {
            console.error('Ошибка при сохранении заметок:', error);
            alert('Произошла ошибка при сохранении заметок');
        } finally {
            setActionLoading(false);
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
        if (!dateString) return 'Дата не указана';
        try {
            const date = new Date(dateString);
            return date.toLocaleDateString('ru-RU', {
                day: 'numeric',
                month: 'long',
                year: 'numeric'
            });
        } catch (error) {
            return 'Неверная дата';
        }
    };

    const renderActionButtons = () => {
        console.log('Rendering action buttons. userBook:', userBook);
        console.log('UserBook status:', userBook?.status);
        console.log('Is authenticated:', isAuthenticated);

        if (!isAuthenticated) {
            return (
                <div className={styles.authPrompt}>
                    <p>Войдите, чтобы добавить книгу в библиотеку</p>
                    <button
                        className={styles.loginButton}
                        onClick={() => navigate('/login')}
                    >
                        Войти
                    </button>
                </div>
            );
        }

        // Проверяем, есть ли userBook
        if (!userBook) {
            // Книги нет в библиотеке - показываем кнопки для добавления
            console.log('Book is NOT in user library');
            return (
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
                        Читаю сейчас
                    </button>
                    <button
                        className={styles.completeButton}
                        onClick={() => {
                            // Предлагаем выбрать рейтинг перед добавлением как прочитанной
                            const userRating = window.prompt('Оцените книгу от 1 до 5 звезд:', '5');
                            const userNotes = window.prompt('Добавьте заметки (необязательно):', '');

                            if (userRating !== null) {
                                setRating(parseInt(userRating) || 5);
                                setNotes(userNotes || '');
                                setTimeout(() => handleStatusChange('read'), 100);
                            }
                        }}
                        disabled={actionLoading}
                    >
                        <Check size={18} />
                        Прочитано
                    </button>
                </>
            );
        }

        // Книга есть в библиотеке - показываем кнопки в зависимости от текущего статуса
        const currentStatus = userBook.status;
        console.log('Book IS in user library. Status:', currentStatus);

        return (
            <>
                {/* Кнопки для изменения статуса в зависимости от текущего статуса */}
                {currentStatus !== 'want' && (
                    <button
                        className={styles.actionButton}
                        onClick={() => handleStatusChange('want')}
                        disabled={actionLoading}
                    >
                        <Bookmark size={18} />
                        Вернуть в "Хочу прочитать"
                    </button>
                )}

                {currentStatus !== 'reading' && (
                    <button
                        className={styles.actionButton}
                        onClick={() => handleStatusChange('reading')}
                        disabled={actionLoading}
                    >
                        <BookOpen size={18} />
                        {currentStatus === 'want' ? 'Начать читать' : 'Вернуться к чтению'}
                    </button>
                )}

                {currentStatus !== 'read' && (
                    <button
                        className={styles.completeButton}
                        onClick={() => handleStatusChange('read')}
                        disabled={actionLoading}
                    >
                        <Check size={18} />
                        Завершить чтение
                    </button>
                )}

                {/* Кнопка удаления из библиотеки пользователя */}
                <button
                    className={styles.removeButton}
                    onClick={() => setShowRemoveFromLibraryConfirm(true)}
                    disabled={actionLoading}
                >
                    <Trash2 size={18} />
                    Удалить из библиотеки
                </button>
            </>
        );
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
                                    onClick={() => book.bookLink && window.open(book.bookLink, '_blank')}
                                    title="Открыть ссылку на книгу"
                                    disabled={!book.bookLink}
                                >
                                    <ExternalLink size={20} />
                                </button>
                            </div>
                        </div>

                        <div className={styles.bookInfo}>
                            <div className={styles.bookHeaderContent}>
                                <h1 className={styles.bookTitle}>{book.title}</h1>
                                <h2 className={styles.bookAuthor}>
                                    <User size={18} />
                                    {book.author || 'Автор не указан'}
                                </h2>

                                <div className={styles.bookMeta}>
                                    <div className={styles.metaItem}>
                                        <Clock size={16} />
                                        <span>Добавлено: {formatDate(book.createdAt)}</span>
                                    </div>
                                </div>

                                {/* Навыки книги */}
                                {book.skills && book.skills.length > 0 && (
                                    <div className={styles.bookSkills}>
                                        <h3 className={styles.skillsTitle}>
                                            <Award size={18} />
                                            Навыки из этой книги:
                                        </h3>
                                        <div className={styles.skillsGrid}>
                                            {book.skills.map((skill, index) => (
                                                <div
                                                    key={skill.id || index}
                                                    className={styles.skillBadge}
                                                    style={{
                                                        backgroundColor: skill.category === 'Technical' ? '#dbeafe' :
                                                            skill.category === 'SoftSkills' ? '#d1fae5' : '#ede9fe',
                                                        color: skill.category === 'Technical' ? '#1e40af' :
                                                            skill.category === 'SoftSkills' ? '#065f46' : '#5b21b6'
                                                    }}
                                                >
                                                    {skill.name}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Действия с книгой */}
                                <div className={styles.bookActions}>
                                    {renderActionButtons()}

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
                                                Удалить книгу из каталога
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
                            {book.skills && book.skills.length > 0 && (
                                <button
                                    className={`${styles.tab} ${activeTab === 'skills' ? styles.active : ''}`}
                                    onClick={() => setActiveTab('skills')}
                                >
                                    <Award size={18} />
                                    Навыки
                                </button>
                            )}
                            {isAuthenticated && userBook && (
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

                            {activeTab === 'skills' && book.skills && book.skills.length > 0 && (
                                <div className={styles.skillsContent}>
                                    <h3 className={styles.contentTitle}>Что вы узнаете</h3>
                                    <div className={styles.skillsDetailed}>
                                        {book.skills.map((skill, index) => (
                                            <div key={skill.id || index} className={styles.skillDetail}>
                                                <div className={styles.skillHeader}>
                                                    <div
                                                        className={styles.skillCategory}
                                                        style={{
                                                            backgroundColor: skill.category === 'Technical' ? '#3b82f6' :
                                                                skill.category === 'SoftSkills' ? '#10b981' : '#8b5cf6'
                                                        }}
                                                    >
                                                        {skill.category === 'Technical' ? '💻 Технические' :
                                                            skill.category === 'SoftSkills' ? '🤝 Soft Skills' : '🎨 Творческие'}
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

                            {activeTab === 'notes' && isAuthenticated && userBook && (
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
                                            onClick={handleSaveNotes}
                                            disabled={actionLoading}
                                        >
                                            {actionLoading ? 'Сохранение...' : 'Сохранить заметки'}
                                        </button>
                                    </div>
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
                                            <p className={styles.relatedBookAuthor}>{relatedBook.author || 'Автор не указан'}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Модальное окно подтверждения удаления из каталога (для админа) */}
                    {showDeleteConfirm && (
                        <div className={styles.modalOverlay}>
                            <div className={styles.modal}>
                                <h3 className={styles.modalTitle}>
                                    Удалить книгу из каталога?
                                </h3>
                                <p className={styles.modalText}>
                                    Книга будет полностью удалена из системы. Это действие нельзя отменить.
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
                                        onClick={handleDeleteBook}
                                        disabled={actionLoading}
                                    >
                                        {actionLoading ? 'Удаление...' : 'Удалить из каталога'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Модальное окно подтверждения удаления из библиотеки пользователя */}
                    {showRemoveFromLibraryConfirm && (
                        <div className={styles.modalOverlay}>
                            <div className={styles.modal}>
                                <h3 className={styles.modalTitle}>
                                    Удалить книгу из библиотеки?
                                </h3>
                                <p className={styles.modalText}>
                                    Книга будет удалена из вашей библиотеки. Вы можете добавить её снова позже.
                                </p>
                                <div className={styles.modalActions}>
                                    <button
                                        className={styles.modalCancel}
                                        onClick={() => setShowRemoveFromLibraryConfirm(false)}
                                        disabled={actionLoading}
                                    >
                                        Отмена
                                    </button>
                                    <button
                                        className={styles.modalConfirm}
                                        onClick={handleRemoveFromLibrary}
                                        disabled={actionLoading}
                                    >
                                        {actionLoading ? 'Удаление...' : 'Удалить из библиотеки'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}