import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { bookApi } from '../api/api';
import styles from '../styles/AdminBooksPage.module.css';

export default function AdminBooksPage({ user, onLogout }) {
    const navigate = useNavigate();
    const [books, setBooks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [filterCategory, setFilterCategory] = useState('');
    const [filterSkill, setFilterSkill] = useState('');
    const [selectedBooks, setSelectedBooks] = useState([]);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [bookToDelete, setBookToDelete] = useState(null);
    const [stats, setStats] = useState({
        totalBooks: 0,
        withSkills: 0,
        withoutSkills: 0
    });

    const categories = [
        'Программирование',
        'Дизайн',
        'Маркетинг',
        'Менеджмент',
        'Личностный рост',
        'Наука',
        'Художественная литература',
        'Другое'
    ];

    // Проверка прав администратора
    useEffect(() => {
        if (!user || user.role !== 'Admin') {
            navigate('/');
        }
    }, [user, navigate]);

    // Загрузка книг с правильной обработкой структуры данных
    const fetchBooks = async () => {
        try {
            setLoading(true);
            setError('');

            const params = {};
            if (searchTerm) params.search = searchTerm;
            if (filterCategory) params.category = filterCategory;
            if (filterSkill) params.skill = filterSkill;

            console.log('Запрос книг с параметрами:', params);

            const result = await bookApi.getAllBooks(params);
            console.log('Ответ от API:', result);

            // Обрабатываем разные возможные форматы ответа
            let booksData = [];

            if (result && result.Books && Array.isArray(result.Books)) {
                // Формат: { "Books": [...] }
                booksData = result.Books;
            } else if (result && result.books && Array.isArray(result.books)) {
                // Формат: { "books": [...] }
                booksData = result.books;
            } else if (result && result.data && result.data.Books && Array.isArray(result.data.Books)) {
                // Формат: { "data": { "Books": [...] } }
                booksData = result.data.Books;
            } else if (result && result.data && result.data.books && Array.isArray(result.data.books)) {
                // Формат: { "data": { "books": [...] } }
                booksData = result.data.books;
            } else if (Array.isArray(result)) {
                // Формат: [...]
                booksData = result;
            } else if (result && Array.isArray(result.data)) {
                // Формат: { "data": [...] }
                booksData = result.data;
            } else {
                console.error('Неизвестный формат ответа:', result);
                setError('Неверный формат данных от сервера');
                setBooks([]);
                return;
            }

            console.log('Извлеченные книги:', booksData);

            // Приводим структуру к единому формату
            const normalizedBooks = booksData.map(book => ({
                id: book.Id || book.id || book.ID,
                title: book.Title || book.title || 'Без названия',
                author: book.Author || book.author || 'Автор не указан',
                coverImageUrl: book.CoverImageUrl || book.coverImageUrl || book.coverUrl || book.cover,
                skills: book.Skills || book.skills || book.skillIds || [],
                description: book.Description || book.description || '',
                category: book.Category || book.category || 'Не указана',
                createdAt: book.CreatedAt || book.createdAt || book.dateAdded || new Date().toISOString()
            }));

            setBooks(normalizedBooks);

            // Считаем статистику
            const withSkills = normalizedBooks.filter(book =>
                book.skills && Array.isArray(book.skills) && book.skills.length > 0
            ).length;

            setStats({
                totalBooks: normalizedBooks.length,
                withSkills,
                withoutSkills: normalizedBooks.length - withSkills
            });

        } catch (err) {
            console.error('Ошибка загрузки книг:', err);
            setError('Ошибка соединения с сервером: ' + (err.message || 'Неизвестная ошибка'));
            setBooks([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBooks();
    }, [searchTerm, filterCategory, filterSkill]);

    const handleAddBook = () => {
        navigate('/admin/books/add');
    };

    const handleEditBook = (bookId) => {
        navigate(`/admin/books/edit/${bookId}`);
    };

    const handleViewBook = (bookId) => {
        navigate(`/book/${bookId}`);
    };

    const confirmDeleteBook = (book) => {
        setBookToDelete(book);
        setShowDeleteModal(true);
    };

    const handleDeleteBook = async () => {
        if (!bookToDelete) return;

        try {
            setLoading(true);
            const result = await bookApi.deleteBook(bookToDelete.id);

            if (result && (result.success || result.deleted || result.message)) {
                // Удаляем книгу из списка
                setBooks(prevBooks => prevBooks.filter(book => book.id !== bookToDelete.id));
                setStats(prev => ({
                    ...prev,
                    totalBooks: prev.totalBooks - 1
                }));
            } else {
                setError(result?.error || 'Ошибка удаления книги');
            }
        } catch (err) {
            console.error('Ошибка удаления:', err);
            setError('Ошибка удаления книги: ' + (err.message || 'Неизвестная ошибка'));
        } finally {
            setLoading(false);
            setShowDeleteModal(false);
            setBookToDelete(null);
        }
    };

    const handleSelectBook = (bookId) => {
        setSelectedBooks(prev =>
            prev.includes(bookId)
                ? prev.filter(id => id !== bookId)
                : [...prev, bookId]
        );
    };

    const handleSelectAll = () => {
        if (selectedBooks.length === books.length) {
            setSelectedBooks([]);
        } else {
            setSelectedBooks(books.map(book => book.id));
        }
    };

    const handleBulkDelete = async () => {
        if (selectedBooks.length === 0) return;

        const confirmed = window.confirm(`Вы уверены, что хотите удалить ${selectedBooks.length} книг?`);
        if (!confirmed) return;

        try {
            setLoading(true);

            // Удаляем каждую книгу по очереди
            const deleteResults = await Promise.allSettled(
                selectedBooks.map(bookId => bookApi.deleteBook(bookId))
            );

            // Проверяем результаты
            const failedDeletes = deleteResults.filter(result => result.status === 'rejected');

            if (failedDeletes.length > 0) {
                console.error('Некоторые книги не удалены:', failedDeletes);
                setError(`Удалено ${selectedBooks.length - failedDeletes.length} из ${selectedBooks.length} книг`);
            }

            // Обновляем список
            await fetchBooks();
            setSelectedBooks([]);

            if (failedDeletes.length === 0) {
                setError(`Успешно удалено ${selectedBooks.length} книг`);
                setTimeout(() => setError(''), 3000);
            }

        } catch (err) {
            console.error('Ошибка массового удаления:', err);
            setError('Ошибка удаления книг: ' + (err.message || 'Неизвестная ошибка'));
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'Не указана';
        try {
            return new Date(dateString).toLocaleDateString('ru-RU', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric'
            });
        } catch (e) {
            return 'Неверная дата';
        }
    };

    const truncateText = (text, maxLength = 100) => {
        if (!text) return 'Нет описания';
        if (text.length <= maxLength) return text;
        return text.substring(0, maxLength) + '...';
    };

    const getSkillCount = (book) => {
        if (!book || !book.skills) return 0;
        return Array.isArray(book.skills) ? book.skills.length : 0;
    };

    const getSkillDisplay = (book) => {
        const skills = book?.skills || [];
        if (!Array.isArray(skills)) return [];

        return skills.map(skill => {
            if (typeof skill === 'string') return skill;
            if (skill && skill.name) return skill.name;
            if (skill && skill.Name) return skill.Name;
            return String(skill);
        });
    };

    const formatId = (id) => {
        if (!id) return 'Без ID';
        return id.substring(0, 8) + '...';
    };

    const handleDebug = () => {
        console.log('Текущие книги:', books);
        console.log('Статистика:', stats);
        console.log('Выбранные книги:', selectedBooks);
    };

    const handleRefresh = () => {
        fetchBooks();
    };

    if (loading && books.length === 0) {
        return (
            <div className={`${styles['admin-books-page']} ${styles.loading}`}>
                <div className={styles['loading-spinner']}>
                    <div className={styles.spinner}></div>
                    <p>Загрузка книг...</p>
                </div>
            </div>
        );
    }

    return (
        <div className={styles['admin-books-page']}>
            <div className={styles['admin-header']}>
                <h1>Управление книгами</h1>
                <p>Административная панель для управления книгами системы</p>
                <div className={styles['debug-controls']}>
                    <button
                        onClick={handleDebug}
                        className={`${styles.btn} ${styles['btn-secondary']}`}
                    >
                        🐛 Debug Info
                    </button>
                    <button
                        onClick={handleRefresh}
                        className={`${styles.btn} ${styles['btn-secondary']}`}
                    >
                        🔄 Обновить
                    </button>
                </div>
            </div>

            <div className={styles['admin-stats']}>
                <div className={styles['stat-card']}>
                    <div className={styles['stat-value']}>{stats.totalBooks}</div>
                    <div className={styles['stat-label']}>Всего книг</div>
                </div>
                <div className={styles['stat-card']}>
                    <div className={styles['stat-value']}>{stats.withSkills}</div>
                    <div className={styles['stat-label']}>С навыками</div>
                </div>
                <div className={styles['stat-card']}>
                    <div className={styles['stat-value']}>{stats.withoutSkills}</div>
                    <div className={styles['stat-label']}>Без навыков</div>
                </div>
                <div className={styles['stat-card']}>
                    <div className={styles['stat-value']}>{selectedBooks.length}</div>
                    <div className={styles['stat-label']}>Выбрано</div>
                </div>
            </div>

            <div className={styles['admin-controls']}>
                <div className={styles['search-filters']}>
                    <div className={styles['search-box']}>
                        <input
                            type="text"
                            placeholder="Поиск по названию или автору..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className={styles['search-input']}
                        />
                    </div>

                    <div className={styles['filter-group']}>
                        <select
                            value={filterCategory}
                            onChange={(e) => setFilterCategory(e.target.value)}
                            className={styles['filter-select']}
                        >
                            <option value="">Все категории</option>
                            {categories.map(category => (
                                <option key={category} value={category}>
                                    {category}
                                </option>
                            ))}
                        </select>

                        <select
                            value={filterSkill}
                            onChange={(e) => setFilterSkill(e.target.value)}
                            className={styles['filter-select']}
                        >
                            <option value="">Все навыки</option>
                            <option value="with_skills">С навыками</option>
                            <option value="without_skills">Без навыков</option>
                        </select>
                    </div>
                </div>

                <div className={styles['action-buttons']}>
                    {selectedBooks.length > 0 && (
                        <button
                            className={`${styles.btn} ${styles['btn-danger']}`}
                            onClick={handleBulkDelete}
                            disabled={loading}
                        >
                            Удалить выбранные ({selectedBooks.length})
                        </button>
                    )}
                    <button
                        className={`${styles.btn} ${styles['btn-primary']}`}
                        onClick={handleAddBook}
                    >
                        📖 Добавить книгу
                    </button>
                </div>
            </div>

            {error && (
                <div className={styles['error-message']}>
                    <p>{error}</p>
                    <button onClick={() => setError('')} className={styles['close-error']}>×</button>
                </div>
            )}

            <div className={styles['books-table-container']}>
                {books.length === 0 ? (
                    <div className={styles['empty-state']}>
                        <div className={styles['empty-icon']}>📚</div>
                        <h3>Книги не найдены</h3>
                        <p>Попробуйте изменить параметры поиска или добавьте первую книгу</p>
                        <button
                            className={`${styles.btn} ${styles['btn-primary']}`}
                            onClick={handleAddBook}
                        >
                            Добавить книгу
                        </button>
                    </div>
                ) : (
                    <table className={styles['books-table']}>
                        <thead>
                            <tr>
                                <th className={styles['select-column']}>
                                    <input
                                        type="checkbox"
                                        checked={selectedBooks.length === books.length && books.length > 0}
                                        onChange={handleSelectAll}
                                        disabled={books.length === 0}
                                    />
                                </th>
                                <th className={styles['cover-column']}>Обложка</th>
                                <th>Название</th>
                                <th>Автор</th>
                                <th>Навыки</th>
                                <th>Дата добавления</th>
                                <th className={styles['actions-column']}>Действия</th>
                            </tr>
                        </thead>
                        <tbody>
                            {books.map(book => {
                                const skillDisplay = getSkillDisplay(book);
                                const skillCount = skillDisplay.length;

                                return (
                                    <tr key={book.id} className={selectedBooks.includes(book.id) ? styles.selected : ''}>
                                        <td className={styles['select-column']}>
                                            <input
                                                type="checkbox"
                                                checked={selectedBooks.includes(book.id)}
                                                onChange={() => handleSelectBook(book.id)}
                                            />
                                        </td>
                                        <td className={styles['cover-column']}>
                                            {book.coverImageUrl ? (
                                                <img
                                                    src={book.coverImageUrl}
                                                    alt={book.title}
                                                    className={styles['book-cover-small']}
                                                    onError={(e) => {
                                                        e.target.onerror = null;
                                                        e.target.src = 'https://via.placeholder.com/60x85?text=No+Cover';
                                                    }}
                                                />
                                            ) : (
                                                <div className={styles['book-cover-placeholder']}>
                                                    📚
                                                </div>
                                            )}
                                        </td>
                                        <td className={styles['title-cell']}>
                                            <div className={styles['book-title']} title={book.title}>
                                                {book.title}
                                            </div>
                                            <div className={styles['book-description']}>
                                                {truncateText(book.description, 60)}
                                            </div>
                                            <div className={styles['book-id']} title={book.id}>
                                                ID: {formatId(book.id)}
                                            </div>
                                        </td>
                                        <td>{book.author || 'Не указан'}</td>
                                        <td>
                                            <div className={styles['skills-badges']}>
                                                {skillCount > 0 ? (
                                                    <>
                                                        <span className={styles['skill-count']}>
                                                            {skillCount} навык{skillCount === 1 ? '' : skillCount < 5 ? 'а' : 'ов'}
                                                        </span>
                                                        <div className={styles['skill-tags']}>
                                                            {skillDisplay.slice(0, 2).map((skill, index) => (
                                                                <span key={index} className={styles['skill-tag']}>
                                                                    {skill}
                                                                </span>
                                                            ))}
                                                            {skillCount > 2 && (
                                                                <span className={styles['skill-more']}>
                                                                    +{skillCount - 2}
                                                                </span>
                                                            )}
                                                        </div>
                                                    </>
                                                ) : (
                                                    <span className={styles['no-skills']}>Нет навыков</span>
                                                )}
                                            </div>
                                        </td>
                                        <td>{formatDate(book.createdAt)}</td>
                                        <td className={styles['actions-column']}>
                                            <div className={styles['action-buttons-small']}>
                                                <button
                                                    className={`${styles['btn-action']} ${styles['btn-view']}`}
                                                    onClick={() => handleViewBook(book.id)}
                                                    title="Просмотреть"
                                                >
                                                    👁️
                                                </button>
                                                <button
                                                    className={`${styles['btn-action']} ${styles['btn-edit']}`}
                                                    onClick={() => handleEditBook(book.id)}
                                                    title="Редактировать"
                                                >
                                                    ✏️
                                                </button>
                                                <button
                                                    className={`${styles['btn-action']} ${styles['btn-delete']}`}
                                                    onClick={() => confirmDeleteBook(book)}
                                                    title="Удалить"
                                                >
                                                    🗑️
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Модальное окно подтверждения удаления */}
            {showDeleteModal && bookToDelete && (
                <div className={styles['modal-overlay']}>
                    <div className={styles['modal-content']}>
                        <div className={styles['modal-header']}>
                            <h3>⚠️ Подтверждение удаления</h3>
                            <button
                                className={styles['modal-close']}
                                onClick={() => setShowDeleteModal(false)}
                            >
                                ×
                            </button>
                        </div>
                        <div className={styles['modal-body']}>
                            <p>Вы уверены, что хотите удалить книгу?</p>
                            <div className={styles['book-to-delete']}>
                                <strong>Название:</strong> {bookToDelete.title}<br />
                                <strong>Автор:</strong> {bookToDelete.author || 'Не указан'}<br />
                                <strong>ID:</strong> {formatId(bookToDelete.id)}
                            </div>
                            <p className={styles['warning-text']}>
                                ⚠️ Это действие нельзя отменить. Все связанные данные будут удалены.
                            </p>
                        </div>
                        <div className={styles['modal-footer']}>
                            <button
                                className={`${styles.btn} ${styles['btn-secondary']}`}
                                onClick={() => setShowDeleteModal(false)}
                            >
                                Отмена
                            </button>
                            <button
                                className={`${styles.btn} ${styles['btn-danger']}`}
                                onClick={handleDeleteBook}
                                disabled={loading}
                            >
                                {loading ? 'Удаление...' : 'Удалить'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}