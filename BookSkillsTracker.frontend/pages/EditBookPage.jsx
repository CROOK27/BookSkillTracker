import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { bookApi, skillApi } from '../api/api';
import styles from '../styles/EditBookPage.module.css'; // ИМПОРТ CSS КАК МОДУЛЬ

export default function EditBookPage({ user, onLogout }) {
    const { id } = useParams();
    const navigate = useNavigate();

    const [book, setBook] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const [allSkills, setAllSkills] = useState([]);
    const [selectedSkills, setSelectedSkills] = useState([]);
    const [searchSkill, setSearchSkill] = useState('');

    const [formData, setFormData] = useState({
        title: '',
        author: '',
        description: '',
        coverImage: '',
        bookLink: '',
        pages: '',
        isbn: '',
        publishedYear: '',
        category: 'technical'
    });

    // 🔹 Функция для извлечения массива из API ответа
    const extractSkillsArray = (response) => {
        if (!response) return [];

        console.log('Extracting skills from response:', response);

        // Вариант 1: response.data.Skills (с большой буквы S)
        if (Array.isArray(response.data?.Skills)) {
            console.log('Found Skills in response.data.Skills');
            return response.data.Skills;
        }
        // Вариант 2: response.Skills (с большой буквы S)
        else if (Array.isArray(response.Skills)) {
            console.log('Found Skills in response.Skills');
            return response.Skills;
        }
        // Вариант 3: response.data.skills (с маленькой буквы s)
        else if (Array.isArray(response.data?.skills)) {
            console.log('Found Skills in response.data.skills');
            return response.data.skills;
        }
        // Вариант 4: response.data (массив)
        else if (Array.isArray(response.data)) {
            console.log('Found Skills in response.data');
            return response.data;
        }
        // Вариант 5: response (массив)
        else if (Array.isArray(response)) {
            console.log('Response itself is array');
            return response;
        }
        // Вариант 6: response.success и что-то еще
        else if (response.success && response.data) {
            console.log('Trying to find any array in response.data');
            const data = response.data;

            // Ищем любой массив в объекте data
            for (const key in data) {
                if (Array.isArray(data[key])) {
                    console.log(`Found array in response.data.${key}`);
                    return data[key];
                }
            }
        }

        console.warn('Could not extract skills array, returning empty array');
        return [];
    };

    // 🔹 Функция для получения книги по ID
    const getBookById = async (bookId) => {
        return await bookApi.getBookById(bookId);
    };

    // 🔹 Функция для обновления книги
    const updateBook = async (bookId, bookData) => {
        return await bookApi.updateBook(bookId, bookData);
    };

    // 🔹 Функция для получения всех навыков
    const getAllSkills = async () => {
        return await skillApi.getAllSkills();
    };

    // 🔹 Функция для загрузки изображения (заглушка)
    const uploadImage = async (file) => {
        try {
            await new Promise(resolve => setTimeout(resolve, 1000));
            const imageUrl = URL.createObjectURL(file);

            return {
                success: true,
                data: { url: imageUrl }
            };
        } catch (error) {
            console.error('Ошибка загрузки изображения:', error);
            return { success: false, error: 'Ошибка загрузки изображения' };
        }
    };

    useEffect(() => {
        fetchBookAndSkills();
    }, [id]);

    const fetchBookAndSkills = async () => {
        setLoading(true);
        try {
            const [bookResponse, skillsResponse] = await Promise.all([
                getBookById(id),
                getAllSkills()
            ]);

            console.log('Book Response:', bookResponse);
            console.log('Skills Response:', skillsResponse);

            if (bookResponse.success) {
                const bookData = bookResponse.data;
                setBook(bookData);

                // Извлекаем навыки из книги
                const bookSkills = bookData.skills || [];
                console.log('Book skills:', bookSkills);
                setSelectedSkills(bookSkills);

                setFormData({
                    title: bookData.title || '',
                    author: bookData.author || '',
                    description: bookData.description || '',
                    coverImage: bookData.coverImage || bookData.coverImageUrl || '',
                    bookLink: bookData.bookLink || '',
                    pages: bookData.pages || '',
                    isbn: bookData.isbn || '',
                    publishedYear: bookData.publishedYear || '',
                    category: bookData.category || 'technical'
                });
            } else {
                setError(bookResponse.error || 'Книга не найдена');
                setTimeout(() => navigate('/admin/books'), 2000);
            }

            // Извлекаем массив навыков из ответа API
            const skillsArray = extractSkillsArray(skillsResponse);
            console.log('Extracted skills array:', skillsArray);
            setAllSkills(skillsArray);

        } catch (error) {
            console.error('Ошибка загрузки данных:', error);
            setError('Не удалось загрузить данные книги');
            setAllSkills([]);
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
        setError('');
        setSuccess('');
    };

    const handleSkillToggle = (skill) => {
        setSelectedSkills(prev => {
            const isSelected = prev.some(s => {
                const skillId = s.id || s.Id;
                const currentSkillId = skill.id || skill.Id;
                return skillId === currentSkillId;
            });

            if (isSelected) {
                return prev.filter(s => {
                    const skillId = s.id || s.Id;
                    const currentSkillId = skill.id || skill.Id;
                    return skillId !== currentSkillId;
                });
            } else {
                return [...prev, skill];
            }
        });
    };

    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        if (!file.type.startsWith('image/')) {
            setError('Пожалуйста, выберите файл изображения');
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setError('Размер файла не должен превышать 5MB');
            return;
        }

        setSaving(true);
        try {
            const response = await uploadImage(file);
            if (response.success) {
                setFormData(prev => ({
                    ...prev,
                    coverImage: response.data.url
                }));
                setSuccess('Изображение успешно загружено');
            } else {
                setError(response.error || 'Ошибка загрузки изображения');
            }
        } catch (error) {
            console.error('Ошибка загрузки изображения:', error);
            setError('Не удалось загрузить изображение');
        } finally {
            setSaving(false);
        }
    };

    const validateForm = () => {
        if (!formData.title.trim()) {
            setError('Название книги обязательно');
            return false;
        }
        if (!formData.author.trim()) {
            setError('Автор книги обязателен');
            return false;
        }
        if (!formData.description.trim()) {
            setError('Описание книги обязательно');
            return false;
        }
        if (formData.pages && parseInt(formData.pages) <= 0) {
            setError('Количество страниц должно быть положительным числом');
            return false;
        }
        return true;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (!validateForm()) {
            return;
        }

        setSaving(true);
        try {
            const bookData = {
                ...formData,
                pages: formData.pages ? parseInt(formData.pages) : null,
                publishedYear: formData.publishedYear ? parseInt(formData.publishedYear) : null,
                skillIds: selectedSkills.map(skill => skill.id || skill.Id),
                skills: selectedSkills
            };

            const response = await updateBook(id, bookData);

            if (response.success) {
                setSuccess('Книга успешно обновлена!');
                setTimeout(() => {
                    navigate('/admin/books');
                }, 2000);
            } else {
                setError(response.error || 'Ошибка обновления книги');
            }
        } catch (error) {
            console.error('Ошибка при обновлении книги:', error);
            setError('Произошла ошибка сервера при сохранении');
        } finally {
            setSaving(false);
        }
    };

    const handleCancel = () => {
        if (window.confirm('Вы уверены? Все несохраненные изменения будут потеряны.')) {
            navigate('/admin/books');
        }
    };

    const handleDeleteBook = () => {
        if (window.confirm(`Вы уверены, что хотите удалить книгу "${formData.title}"? Это действие нельзя отменить.`)) {
            alert('Функция удаления книги временно недоступна');
        }
    };

    // 🔹 Фильтрация навыков по поиску
    const filteredSkills = Array.isArray(allSkills) ? allSkills.filter(skill => {
        const skillName = skill.name || skill.Name || '';
        const skillDescription = skill.description || skill.Description || '';

        const searchTerm = searchSkill.toLowerCase();

        return (
            skillName.toLowerCase().includes(searchTerm) ||
            skillDescription.toLowerCase().includes(searchTerm)
        );
    }) : [];

    // 🔹 Получение текста категории
    const getCategoryText = (category) => {
        const categoryMap = {
            'technical': '💻 Технические',
            'soft': '🤝 Soft Skills',
            'creative': '🎨 Творческие',
            'business': '💰 Бизнес',
            'science': '🔬 Научные',
            'fiction': '📖 Художественная',
            'non-fiction': '📚 Нехудожественная'
        };
        return categoryMap[category] || category;
    };

    if (loading) {
        return (
            <div className={styles.page}>
                <Header isAuthenticated={true} user={user} onLogout={onLogout} />
                <main className={styles.main}>
                    <div className={styles.container}>
                        <div className={styles.loadingContainer}>
                            <div className={styles.spinner}></div>
                            <p>Загружаем данные книги...</p>
                        </div>
                    </div>
                </main>
                <Footer />
            </div>
        );
    }

    if (!book) {
        return (
            <div className={styles.page}>
                <Header isAuthenticated={true} user={user} onLogout={onLogout} />
                <main className={styles.main}>
                    <div className={styles.container}>
                        <div className={styles.errorContainer}>
                            <div className={styles.errorIcon}>❌</div>
                            <h2>Книга не найдена</h2>
                            <p>Книга с ID {id} не существует или была удалена</p>
                            <button
                                className={styles.backButton}
                                onClick={() => navigate('/admin/books')}
                            >
                                ← Вернуться к списку книг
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
                    {/* Заголовок */}
                    <div className={styles.headerSection}>
                        <h1 className={styles.title}>📝 Редактирование книги</h1>
                        <p className={styles.subtitle}>
                            Измените информацию о книге и связанные с ней навыки
                        </p>
                    </div>

                    {/* Сообщения */}
                    {error && (
                        <div className={styles.errorMessage}>
                            ⚠️ {error}
                        </div>
                    )}

                    {success && (
                        <div className={styles.successMessage}>
                            ✅ {success}
                        </div>
                    )}

                    <div className={styles.editContainer}>
                        <form onSubmit={handleSubmit} className={styles.editForm}>
                            {/* Основная информация */}
                            <div className={styles.formSection}>
                                <h2 className={styles.sectionTitle}>📖 Основная информация</h2>

                                <div className={styles.formGroup}>
                                    <label htmlFor="title" className={styles.label}>
                                        Название книги *
                                    </label>
                                    <input
                                        type="text"
                                        id="title"
                                        name="title"
                                        value={formData.title}
                                        onChange={handleInputChange}
                                        className={styles.input}
                                        placeholder="Введите название книги"
                                        required
                                    />
                                </div>

                                <div className={styles.formGroup}>
                                    <label htmlFor="author" className={styles.label}>
                                        Автор *
                                    </label>
                                    <input
                                        type="text"
                                        id="author"
                                        name="author"
                                        value={formData.author}
                                        onChange={handleInputChange}
                                        className={styles.input}
                                        placeholder="Введите имя автора"
                                        required
                                    />
                                </div>

                                <div className={styles.formRow}>
                                    <div className={styles.formGroup}>
                                        <label htmlFor="pages" className={styles.label}>
                                            Количество страниц
                                        </label>
                                        <input
                                            type="number"
                                            id="pages"
                                            name="pages"
                                            value={formData.pages}
                                            onChange={handleInputChange}
                                            className={styles.input}
                                            placeholder="Например: 320"
                                            min="1"
                                        />
                                    </div>
                                    <div className={styles.formGroup}>
                                        <label htmlFor="publishedYear" className={styles.label}>
                                            Год издания
                                        </label>
                                        <input
                                            type="number"
                                            id="publishedYear"
                                            name="publishedYear"
                                            value={formData.publishedYear}
                                            onChange={handleInputChange}
                                            className={styles.input}
                                            placeholder="Например: 2023"
                                            min="1900"
                                            max={new Date().getFullYear()}
                                        />
                                    </div>
                                </div>

                                <div className={styles.formGroup}>
                                    <label htmlFor="isbn" className={styles.label}>
                                        ISBN
                                    </label>
                                    <input
                                        type="text"
                                        id="isbn"
                                        name="isbn"
                                        value={formData.isbn}
                                        onChange={handleInputChange}
                                        className={styles.input}
                                        placeholder="ISBN-13 или ISBN-10"
                                    />
                                </div>

                                <div className={styles.formGroup}>
                                    <label htmlFor="category" className={styles.label}>
                                        Категория
                                    </label>
                                    <select
                                        id="category"
                                        name="category"
                                        value={formData.category}
                                        onChange={handleInputChange}
                                        className={styles.select}
                                    >
                                        <option value="technical">💻 Технические</option>
                                        <option value="soft">🤝 Soft Skills</option>
                                        <option value="creative">🎨 Творческие</option>
                                        <option value="business">💰 Бизнес</option>
                                        <option value="science">🔬 Научные</option>
                                        <option value="fiction">📖 Художественная</option>
                                        <option value="non-fiction">📚 Нехудожественная</option>
                                    </select>
                                </div>
                            </div>

                            {/* Обложка и ссылки */}
                            <div className={styles.formSection}>
                                <h2 className={styles.sectionTitle}>🖼️ Обложка и ссылки</h2>

                                <div className={styles.imageSection}>
                                    <div className={styles.currentImage}>
                                        <h4>Текущая обложка:</h4>
                                        {formData.coverImage ? (
                                            <div className={styles.imagePreview}>
                                                <img
                                                    src={formData.coverImage}
                                                    alt={formData.title}
                                                    className={styles.previewImage}
                                                    onError={(e) => {
                                                        e.target.src = 'https://via.placeholder.com/300x450?text=No+Cover';
                                                    }}
                                                />
                                            </div>
                                        ) : (
                                            <div className={styles.noImage}>
                                                🖼️ Обложка не загружена
                                            </div>
                                        )}
                                    </div>

                                    <div className={styles.imageUpload}>
                                        <label htmlFor="coverImage" className={styles.uploadLabel}>
                                            📤 Загрузить новое изображение
                                        </label>
                                        <input
                                            type="file"
                                            id="coverImage"
                                            name="coverImage"
                                            accept="image/*"
                                            onChange={handleImageUpload}
                                            className={styles.fileInput}
                                            disabled={saving}
                                        />
                                        <p className={styles.uploadHelp}>
                                            Поддерживаются JPG, PNG, GIF. Максимальный размер: 5MB
                                        </p>
                                    </div>
                                </div>

                                <div className={styles.formGroup}>
                                    <label htmlFor="coverImage" className={styles.label}>
                                        Или укажите URL обложки:
                                    </label>
                                    <input
                                        type="url"
                                        id="coverImageUrl"
                                        name="coverImage"
                                        value={formData.coverImage}
                                        onChange={handleInputChange}
                                        className={styles.input}
                                        placeholder="https://example.com/book-cover.jpg"
                                    />
                                </div>

                                <div className={styles.formGroup}>
                                    <label htmlFor="bookLink" className={styles.label}>
                                        Ссылка на книгу
                                    </label>
                                    <input
                                        type="url"
                                        id="bookLink"
                                        name="bookLink"
                                        value={formData.bookLink}
                                        onChange={handleInputChange}
                                        className={styles.input}
                                        placeholder="https://example.com/book или ссылка на PDF"
                                    />
                                    <p className={styles.helperText}>
                                        Ссылка на покупку, PDF версию или онлайн чтение
                                    </p>
                                </div>
                            </div>

                            {/* Описание */}
                            <div className={styles.formSection}>
                                <h2 className={styles.sectionTitle}>📝 Описание книги</h2>

                                <div className={styles.formGroup}>
                                    <label htmlFor="description" className={styles.label}>
                                        Описание *
                                    </label>
                                    <textarea
                                        id="description"
                                        name="description"
                                        value={formData.description}
                                        onChange={handleInputChange}
                                        className={styles.textarea}
                                        placeholder="Опишите книгу, её содержание, основные идеи и чем она полезна..."
                                        rows="8"
                                        required
                                    />
                                </div>
                            </div>

                            {/* Навыки */}
                            <div className={styles.formSection}>
                                <h2 className={styles.sectionTitle}>💡 Связанные навыки</h2>

                                <div className={styles.skillsSection}>
                                    <div className={styles.searchSkills}>
                                        <input
                                            type="text"
                                            placeholder="🔍 Поиск навыков..."
                                            value={searchSkill}
                                            onChange={(e) => setSearchSkill(e.target.value)}
                                            className={styles.searchInput}
                                        />
                                    </div>

                                    <div className={styles.selectedSkills}>
                                        <h4>Выбранные навыки ({selectedSkills.length}):</h4>
                                        {selectedSkills.length > 0 ? (
                                            <div className={styles.skillsList}>
                                                {selectedSkills.map(skill => {
                                                    const skillId = skill.id || skill.Id;
                                                    const skillName = skill.name || skill.Name || 'Без названия';
                                                    return (
                                                        <div key={skillId} className={styles.selectedSkill}>
                                                            <span className={styles.skillName}>{skillName}</span>
                                                            <button
                                                                type="button"
                                                                className={styles.removeSkill}
                                                                onClick={() => handleSkillToggle(skill)}
                                                            >
                                                                ✕
                                                            </button>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        ) : (
                                            <p className={styles.noSkillsText}>
                                                Навыки еще не добавлены. Выберите их из списка ниже.
                                            </p>
                                        )}
                                    </div>

                                    <div className={styles.availableSkills}>
                                        <h4>Доступные навыки ({filteredSkills.length}):</h4>
                                        {filteredSkills.length > 0 ? (
                                            <div className={styles.skillsGrid}>
                                                {filteredSkills.map(skill => {
                                                    const skillId = skill.id || skill.Id;
                                                    const skillName = skill.name || skill.Name || 'Без названия';
                                                    const skillDescription = skill.description || skill.Description || '';
                                                    const skillCategory = skill.category || skill.Category || 'technical';

                                                    const isSelected = selectedSkills.some(s => {
                                                        const sId = s.id || s.Id;
                                                        return sId === skillId;
                                                    });

                                                    return (
                                                        <div
                                                            key={skillId}
                                                            className={`${styles.skillCard} ${isSelected ? styles.selected : ''}`}
                                                            onClick={() => handleSkillToggle(skill)}
                                                        >
                                                            <div className={styles.skillIcon}>
                                                                {skillCategory === 'technical' ? '💻' :
                                                                    skillCategory === 'soft' ? '🤝' :
                                                                        skillCategory === 'creative' ? '🎨' : '📚'}
                                                            </div>
                                                            <div className={styles.skillContent}>
                                                                <h5 className={styles.skillTitle}>{skillName}</h5>
                                                                <p className={styles.skillDescription}>
                                                                    {skillDescription.length > 80
                                                                        ? `${skillDescription.substring(0, 80)}...`
                                                                        : skillDescription || 'Нет описания'
                                                                    }
                                                                </p>
                                                            </div>
                                                            <div className={styles.skillCheck}>
                                                                {isSelected ? '✅' : '➕'}
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        ) : (
                                            <div className={styles.noSkillsFound}>
                                                <p>Навыки не найдены. {searchSkill ? 'Попробуйте другой поисковый запрос.' : 'Список навыков пуст.'}</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Кнопки действий */}
                            <div className={styles.formActions}>
                                <div className={styles.mainActions}>
                                    <button
                                        type="submit"
                                        className={styles.saveButton}
                                        disabled={saving}
                                    >
                                        {saving ? (
                                            <>
                                                <span className={styles.buttonSpinner}></span>
                                                Сохранение...
                                            </>
                                        ) : (
                                            'Сохранить изменения'
                                        )}
                                    </button>
                                    <button
                                        type="button"
                                        className={styles.cancelButton}
                                        onClick={handleCancel}
                                        disabled={saving}
                                    >
                                        Отмена
                                    </button>
                                </div>

                                <div className={styles.dangerActions}>
                                    <button
                                        type="button"
                                        className={styles.deleteButton}
                                        onClick={handleDeleteBook}
                                        disabled={saving}
                                    >
                                        🗑️ Удалить книгу
                                    </button>
                                </div>
                            </div>
                        </form>

                        {/* Информация о книге */}
                        <div className={styles.bookInfoSidebar}>
                            <div className={styles.infoCard}>
                                <h3 className={styles.infoTitle}>📊 Информация о книге</h3>

                                <div className={styles.infoItem}>
                                    <span className={styles.infoLabel}>ID:</span>
                                    <span className={styles.infoValue}>{book.id || book.Id}</span>
                                </div>

                                <div className={styles.infoItem}>
                                    <span className={styles.infoLabel}>Создана:</span>
                                    <span className={styles.infoValue}>
                                        {book.createdAt ? new Date(book.createdAt).toLocaleDateString('ru-RU') : 'Нет данных'}
                                    </span>
                                </div>

                                <div className={styles.infoItem}>
                                    <span className={styles.infoLabel}>Обновлена:</span>
                                    <span className={styles.infoValue}>
                                        {book.updatedAt ? new Date(book.updatedAt).toLocaleDateString('ru-RU') : 'Нет данных'}
                                    </span>
                                </div>

                                <div className={styles.infoItem}>
                                    <span className={styles.infoLabel}>Добавил:</span>
                                    <span className={styles.infoValue}>
                                        {book.createdBy?.username || 'Неизвестно'}
                                    </span>
                                </div>

                                <div className={styles.infoItem}>
                                    <span className={styles.infoLabel}>Пользователей:</span>
                                    <span className={styles.infoValue}>
                                        {book.userCount || 0} читают эту книгу
                                    </span>
                                </div>

                                <div className={styles.infoItem}>
                                    <span className={styles.infoLabel}>Прочитали:</span>
                                    <span className={styles.infoValue}>
                                        {book.completedCount || 0} завершили чтение
                                    </span>
                                </div>

                                <div className={styles.statsCard}>
                                    <h4>Статистика книги:</h4>
                                    <div className={styles.statsGrid}>
                                        <div className={styles.stat}>
                                            <div className={styles.statNumber}>{book.rating || 0}</div>
                                            <div className={styles.statLabel}>Средний рейтинг</div>
                                        </div>
                                        <div className={styles.stat}>
                                            <div className={styles.statNumber}>{book.reviewCount || 0}</div>
                                            <div className={styles.statLabel}>Отзывов</div>
                                        </div>
                                    </div>
                                </div>

                                <div className={styles.previewCard}>
                                    <h4>Предпросмотр:</h4>
                                    <div className={styles.preview}>
                                        <div className={styles.previewCover}>
                                            {formData.coverImage ? (
                                                <img
                                                    src={formData.coverImage}
                                                    alt="Preview"
                                                    onError={(e) => {
                                                        e.target.src = 'https://via.placeholder.com/150x225?text=No+Cover';
                                                    }}
                                                />
                                            ) : (
                                                <div className={styles.previewPlaceholder}>📖</div>
                                            )}
                                        </div>
                                        <div className={styles.previewContent}>
                                            <h5>{formData.title || 'Название книги'}</h5>
                                            <p>{formData.author || 'Автор'}</p>
                                            <p className={styles.previewCategory}>
                                                {getCategoryText(formData.category)}
                                            </p>
                                        </div>
                                    </div>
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