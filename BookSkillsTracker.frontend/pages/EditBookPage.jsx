import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { bookApi, skillApi } from '../api/api';
import styles from '../styles/EditBookPage.module.css';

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
        Title: '',
        Author: '',
        Description: '',
        CoverImageUrl: '',
        BookLink: '',
        pages: '',
        isbn: '',
        publishedYear: '',
        category: 'Technical'
    });

    // 🔹 Извлечение массива навыков из API ответа
    const extractSkillsArray = (response) => {
        if (!response) return [];

        console.log('Extracting skills from response:', response);

        // Вариант 1: response.data (массив)
        if (Array.isArray(response.data)) {
            console.log('Found Skills in response.data');
            return response.data;
        }
        // Вариант 2: response (массив)
        else if (Array.isArray(response)) {
            console.log('Response itself is array');
            return response;
        }
        // Вариант 3: response.data.skills
        else if (Array.isArray(response.data?.skills)) {
            console.log('Found Skills in response.data.skills');
            return response.data.skills;
        }
        // Вариант 4: response.data.Skills
        else if (Array.isArray(response.data?.Skills)) {
            console.log('Found Skills in response.data.Skills');
            return response.data.Skills;
        }
        // Вариант 5: response.success и есть данные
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

    // 🔹 Загрузка данных книги и навыков
    useEffect(() => {
        const fetchBookAndSkills = async () => {
            setLoading(true);
            try {
                const [bookResponse, skillsResponse] = await Promise.all([
                    bookApi.getBookById(id),
                    skillApi.getAllSkills()
                ]);

                console.log('Book Response:', bookResponse);
                console.log('Skills Response:', skillsResponse);

                if (bookResponse.success && bookResponse.data) {
                    const bookData = bookResponse.data;
                    setBook(bookData);

                    // Извлекаем навыки из книги
                    const bookSkills = bookData.Skills || bookData.skills || [];
                    console.log('Book skills:', bookSkills);
                    setSelectedSkills(bookSkills);

                    // Устанавливаем форму с данными из API
                    setFormData({
                        Title: bookData.Title || bookData.title || '',
                        Author: bookData.Author || bookData.author || '',
                        Description: bookData.Description || bookData.description || '',
                        CoverImageUrl: bookData.CoverImageUrl || bookData.coverImageUrl || '',
                        BookLink: bookData.BookLink || bookData.bookLink || '',
                        pages: '',
                        isbn: '',
                        publishedYear: '',
                        category: bookData.Category || bookData.category || 'Technical'
                    });
                } else {
                    setError(bookResponse.error || 'Книга не найдена');
                    setTimeout(() => navigate('/admin/books'), 3000);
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

        fetchBookAndSkills();
    }, [id]);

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
            // В реальном приложении здесь была бы загрузка на сервер
            // Сейчас используем локальный URL
            const imageUrl = URL.createObjectURL(file);
            setFormData(prev => ({
                ...prev,
                CoverImageUrl: imageUrl
            }));
            setSuccess('Изображение успешно загружено (локально)');
        } catch (error) {
            console.error('Ошибка загрузки изображения:', error);
            setError('Не удалось загрузить изображение');
        } finally {
            setSaving(false);
        }
    };

    const validateForm = () => {
        if (!formData.Title.trim()) {
            setError('Название книги обязательно');
            return false;
        }
        if (!formData.Author.trim()) {
            setError('Автор книги обязателен');
            return false;
        }
        if (!formData.Description.trim()) {
            setError('Описание книги обязательно');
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
            // Подготавливаем данные для отправки
            const bookData = {
                ...formData,
                skillIds: selectedSkills.map(skill => skill.id || skill.Id),
                Skills: selectedSkills
            };

            console.log('Отправляемые данные:', bookData);

            // Используем существующий метод API или создаем новый
            const response = await bookApi.updateBook(id, bookData);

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

    const handleDeleteBook = async () => {
        if (!window.confirm(`Вы уверены, что хотите удалить книгу "${formData.Title}"? Это действие нельзя отменить.`)) {
            return;
        }

        setSaving(true);
        try {
            const response = await bookApi.deleteBook(id);
            if (response.success) {
                alert('Книга успешно удалена');
                navigate('/admin/books');
            } else {
                alert('Ошибка при удалении книги: ' + (response.error || 'Неизвестная ошибка'));
            }
        } catch (error) {
            console.error('Ошибка удаления книги:', error);
            alert('Не удалось удалить книгу');
        } finally {
            setSaving(false);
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
            'Technical': '💻 Технические',
            'SoftSkills': '🤝 Soft Skills',
            'Creative': '🎨 Творческие',
            'Business': '💰 Бизнес',
            'PersonalDevelopment': '📈 Саморазвитие'
        };
        return categoryMap[category] || category;
    };

    // 🔹 Форматирование даты
    const formatDate = (dateString) => {
        if (!dateString) return 'Нет данных';
        try {
            return new Date(dateString).toLocaleDateString('ru-RU', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        } catch (e) {
            return 'Неверный формат';
        }
    };

    // 🔹 Форматирование ID
    const formatId = (id) => {
        if (!id) return 'Без ID';
        return id;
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
                                    <label htmlFor="Title" className={styles.label}>
                                        Название книги *
                                    </label>
                                    <input
                                        type="text"
                                        id="Title"
                                        name="Title"
                                        value={formData.Title}
                                        onChange={handleInputChange}
                                        className={styles.input}
                                        placeholder="Введите название книги"
                                        required
                                    />
                                </div>

                                <div className={styles.formGroup}>
                                    <label htmlFor="Author" className={styles.label}>
                                        Автор *
                                    </label>
                                    <input
                                        type="text"
                                        id="Author"
                                        name="Author"
                                        value={formData.Author}
                                        onChange={handleInputChange}
                                        className={styles.input}
                                        placeholder="Введите имя автора"
                                        required
                                    />
                                </div>

                                <div className={styles.formRow}>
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
                                            <option value="Technical">💻 Технические</option>
                                            <option value="SoftSkills">🤝 Soft Skills</option>
                                            <option value="Creative">🎨 Творческие</option>
                                            <option value="Business">💰 Бизнес</option>
                                            <option value="PersonalDevelopment">📈 Саморазвитие</option>
                                        </select>
                                    </div>
                                </div>
                            </div>

                            {/* Обложка и ссылки */}
                            <div className={styles.formSection}>
                                <h2 className={styles.sectionTitle}>🖼️ Обложка и ссылки</h2>

                                <div className={styles.imageSection}>
                                    <div className={styles.currentImage}>
                                        <h4>Текущая обложка:</h4>
                                        {formData.CoverImageUrl ? (
                                            <div className={styles.imagePreview}>
                                                <img
                                                    src={formData.CoverImageUrl}
                                                    alt={formData.Title}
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
                                    <label htmlFor="CoverImageUrl" className={styles.label}>
                                        Или укажите URL обложки:
                                    </label>
                                    <input
                                        type="url"
                                        id="CoverImageUrl"
                                        name="CoverImageUrl"
                                        value={formData.CoverImageUrl}
                                        onChange={handleInputChange}
                                        className={styles.input}
                                        placeholder="https://example.com/book-cover.jpg"
                                    />
                                </div>

                                <div className={styles.formGroup}>
                                    <label htmlFor="BookLink" className={styles.label}>
                                        Ссылка на книгу
                                    </label>
                                    <input
                                        type="url"
                                        id="BookLink"
                                        name="BookLink"
                                        value={formData.BookLink}
                                        onChange={handleInputChange}
                                        className={styles.input}
                                        placeholder="https://example.com/book"
                                    />
                                </div>
                            </div>

                            {/* Описание */}
                            <div className={styles.formSection}>
                                <h2 className={styles.sectionTitle}>📝 Описание книги</h2>

                                <div className={styles.formGroup}>
                                    <label htmlFor="Description" className={styles.label}>
                                        Описание *
                                    </label>
                                    <textarea
                                        id="Description"
                                        name="Description"
                                        value={formData.Description}
                                        onChange={handleInputChange}
                                        className={styles.textarea}
                                        placeholder="Опишите книгу, её содержание, основные идеи..."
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
                                                {selectedSkills.map((skill, index) => {
                                                    const skillId = skill.id || skill.Id || index;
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
                                                Навыки еще не добавлены
                                            </p>
                                        )}
                                    </div>

                                    <div className={styles.availableSkills}>
                                        <h4>Доступные навыки ({filteredSkills.length}):</h4>
                                        {filteredSkills.length > 0 ? (
                                            <div className={styles.skillsGrid}>
                                                {filteredSkills.map((skill, index) => {
                                                    const skillId = skill.id || skill.Id || index;
                                                    const skillName = skill.name || skill.Name || 'Без названия';
                                                    const skillDescription = skill.description || skill.Description || '';
                                                    const skillCategory = skill.category || skill.Category || 'Technical';

                                                    const isSelected = selectedSkills.some(s => {
                                                        const sId = s.id || s.Id;
                                                        const currentSkillId = skill.id || skill.Id;
                                                        return sId === currentSkillId;
                                                    });

                                                    return (
                                                        <div
                                                            key={skillId}
                                                            className={`${styles.skillCard} ${isSelected ? styles.selected : ''}`}
                                                            onClick={() => handleSkillToggle(skill)}
                                                        >
                                                            <div className={styles.skillContent}>
                                                                <h5 className={styles.skillTitle}>{skillName}</h5>
                                                                <p className={styles.skillDescription}>
                                                                    {skillDescription || 'Нет описания'}
                                                                </p>
                                                                <span className={styles.skillCategory}>
                                                                    {getCategoryText(skillCategory)}
                                                                </span>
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
                                                <p>Навыки не найдены</p>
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
                                            '💾 Сохранить изменения'
                                        )}
                                    </button>
                                    <button
                                        type="button"
                                        className={styles.cancelButton}
                                        onClick={handleCancel}
                                        disabled={saving}
                                    >
                                        ❌ Отмена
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

                        {/* Информация о книге - ОБНОВЛЕННЫЙ БЛОК */}
                        <div className={styles.bookInfoSidebar}>
                            <div className={styles.infoCard}>
                                <h3 className={styles.infoTitle}>📊 Информация о книге</h3>

                                <div className={styles.infoItem}>
                                    <span className={styles.infoLabel}>ID:</span>
                                    <span className={styles.infoValue} title={book.Id || book.id}>
                                        {formatId(book.Id || book.id)}
                                    </span>
                                </div>

                                <div className={styles.infoItem}>
                                    <span className={styles.infoLabel}>Создана:</span>
                                    <span className={styles.infoValue}>
                                        {formatDate(book.CreatedAt || book.createdAt)}
                                    </span>
                                </div>

                                <div className={styles.infoItem}>
                                    <span className={styles.infoLabel}>Добавил:</span>
                                    <span className={styles.infoValue}>
                                        {book.CreatedBy ? `ID: ${formatId(book.CreatedBy)}` : 'Неизвестно'}
                                    </span>
                                </div>

                                <div className={styles.infoItem}>
                                    <span className={styles.infoLabel}>Навыков:</span>
                                    <span className={styles.infoValue}>
                                        {(book.Skills || book.skills || []).length}
                                    </span>
                                </div>

                                <div className={styles.statsCard}>
                                    <h4>Предпросмотр изменений:</h4>
                                    <div className={styles.previewCard}>
                                        <div className={styles.previewCover}>
                                            {formData.CoverImageUrl ? (
                                                <img
                                                    src={formData.CoverImageUrl}
                                                    alt="Preview"
                                                    className={styles.previewImageSmall}
                                                    onError={(e) => {
                                                        e.target.src = 'https://via.placeholder.com/120x180?text=No+Cover';
                                                    }}
                                                />
                                            ) : (
                                                <div className={styles.previewPlaceholder}>📖</div>
                                            )}
                                        </div>
                                        <div className={styles.previewContent}>
                                            <h5>{formData.Title || 'Название книги'}</h5>
                                            <p>{formData.Author || 'Автор'}</p>
                                            <p className={styles.previewCategory}>
                                                {getCategoryText(formData.category)}
                                            </p>
                                            <p className={styles.previewSkills}>
                                                Навыков: {selectedSkills.length}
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