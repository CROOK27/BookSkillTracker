import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from '../styles/AddBookPage.module.css';
import { bookApi, skillApi } from '../api/api';
import { Book, User, Link as LinkIcon, Image, Tag, Plus, X, AlertCircle, Check } from 'lucide-react';

export default function AddBookPage({ user, onLogout }) {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        title: '',
        author: '',
        description: '',
        coverImageUrl: '',
        bookLink: '',
        skillIds: []
    });

    const [allSkills, setAllSkills] = useState([]);
    const [loading, setLoading] = useState(false);
    const [loadingData, setLoadingData] = useState(true);
    const [imagePreview, setImagePreview] = useState('');
    const [message, setMessage] = useState({ type: '', text: '' });
    const [newSkillInput, setNewSkillInput] = useState('');
    const [showAddSkill, setShowAddSkill] = useState(false);
    const [newSkillCategory, setNewSkillCategory] = useState('Technical');
    const [newSkillDescription, setNewSkillDescription] = useState('');

    // Маппинг категорий frontend → backend
    const categoryMapping = {
        'Technical': {
            frontendValue: 'Technical',
            displayText: '💻 Технические',
            backendValue: 'Technical'
        },
        'SoftSkills': {
            frontendValue: 'Soft',
            displayText: '🤝 Soft Skills',
            backendValue: 'SoftSkills'
        },
        'Creative': {
            frontendValue: 'Creative',
            displayText: '🎨 Творческие',
            backendValue: 'Creative'
        },
        'Business': {
            frontendValue: 'Business',
            displayText: '💰 Бизнес',
            backendValue: 'Business'
        },
        'PersonalDevelopment': {
            frontendValue: 'Personal',
            displayText: '🌟 Личностный рост',
            backendValue: 'PersonalDevelopment'
        }
    };

    // Доступные категории для формы
    const availableCategories = [
        {
            frontendValue: 'Technical',
            displayText: '💻 Технические',
            backendValue: 'Technical'
        },
        {
            frontendValue: 'Soft',
            displayText: '🤝 Soft Skills',
            backendValue: 'SoftSkills'
        },
        {
            frontendValue: 'Creative',
            displayText: '🎨 Творческие',
            backendValue: 'Creative'
        },
        {
            frontendValue: 'Business',
            displayText: '💰 Бизнес',
            backendValue: 'Business'
        },
        {
            frontendValue: 'Personal',
            displayText: '🌟 Личностный рост',
            backendValue: 'PersonalDevelopment'
        }
    ];

    useEffect(() => {
        console.log('AddBookPage: Проверка прав пользователя', {
            user,
            role: user?.role,
            isAdmin: user?.role?.toLowerCase() === 'admin'
        });

        if (user?.role?.toLowerCase() !== 'admin') {
            console.log('AddBookPage: Пользователь не админ, перенаправление');
            navigate('/');
        } else {
            console.log('AddBookPage: Пользователь является администратором');
        }
    }, [user, navigate]);

    // Загрузка навыков
    useEffect(() => {
        const fetchSkills = async () => {
            try {
                setLoadingData(true);
                console.log('AddBookPage: Загрузка навыков...');

                const response = await skillApi.getAllSkills();
                console.log('AddBookPage: Полный ответ от skillApi:', response);

                if (response.success) {
                    let skillsData = response.data;

                    // Обрабатываем разные форматы ответа
                    if (Array.isArray(skillsData)) {
                        // Если массив пришел напрямую
                        console.log('AddBookPage: Навыки загружены (массив)', skillsData.length);
                        setAllSkills(skillsData);
                    } else if (skillsData && Array.isArray(skillsData.Skills)) {
                        // Если данные в свойстве Skills
                        console.log('AddBookPage: Навыки загружены (Skills)', skillsData.Skills.length);
                        setAllSkills(skillsData.Skills);
                    } else if (skillsData && Array.isArray(skillsData.skills)) {
                        // Если данные в свойстве skills
                        console.log('AddBookPage: Навыки загружены (skills)', skillsData.skills.length);
                        setAllSkills(skillsData.skills);
                    } else if (skillsData && typeof skillsData === 'object') {
                        // Ищем массив в объекте
                        for (const key in skillsData) {
                            if (Array.isArray(skillsData[key])) {
                                console.log('AddBookPage: Навыки загружены (ключ:', key, ')', skillsData[key].length);
                                setAllSkills(skillsData[key]);
                                break;
                            }
                        }
                    } else {
                        console.warn('AddBookPage: Неизвестный формат данных навыков:', skillsData);
                        setAllSkills([]);
                    }
                } else {
                    console.error('AddBookPage: Ошибка загрузки навыков', response.error);
                    setAllSkills([]);
                    setMessage({
                        type: 'error',
                        text: response.error || 'Не удалось загрузить навыки'
                    });
                }
            } catch (error) {
                console.error('AddBookPage: Исключение при загрузке навыков:', error);
                setAllSkills([]);
                setMessage({
                    type: 'error',
                    text: 'Ошибка при загрузке данных'
                });
            } finally {
                setLoadingData(false);
            }
        };

        fetchSkills();
    }, []);

    // Обновление превью изображения
    useEffect(() => {
        if (formData.coverImageUrl.trim()) {
            setImagePreview(formData.coverImageUrl);
        } else {
            setImagePreview('');
        }
    }, [formData.coverImageUrl]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSkillToggle = (skillId) => {
        setFormData(prev => ({
            ...prev,
            skillIds: prev.skillIds.includes(skillId)
                ? prev.skillIds.filter(id => id !== skillId)
                : [...prev.skillIds, skillId]
        }));
    };

    const handleAddNewSkill = async () => {
        if (!newSkillInput.trim()) {
            setMessage({
                type: 'error',
                text: 'Введите название навыка'
            });
            return;
        }

        try {
            // Находим backend значение категории
            const categoryEntry = availableCategories.find(
                cat => cat.frontendValue === newSkillCategory
            );

            const skillData = {
                name: newSkillInput.trim(),
                description: newSkillDescription.trim() || '',
                category: newSkillCategory // frontend значение, будет преобразовано в api
            };

            console.log('AddBookPage: Создание навыка', skillData);
            const response = await skillApi.createSkill(skillData);

            if (response.success) {
                console.log('AddBookPage: Навык создан успешно', response.data);

                // Создаем новый объект навыка для добавления в список
                const newSkill = {
                    id: response.data.id || response.data.Id || response.data.ID,
                    name: newSkillInput.trim(),
                    description: newSkillDescription.trim() || '',
                    category: response.data.category || response.data.Category || newSkillCategory
                };

                // Добавляем новый навык в список
                setAllSkills(prev => [...prev, newSkill]);

                // Автоматически выбираем новый навык
                setFormData(prev => ({
                    ...prev,
                    skillIds: [...prev.skillIds, newSkill.id]
                }));

                // Сброс формы
                setNewSkillInput('');
                setNewSkillDescription('');
                setNewSkillCategory('Technical');
                setShowAddSkill(false);

                setMessage({
                    type: 'success',
                    text: 'Навык успешно добавлен и выбран для книги'
                });

                setTimeout(() => setMessage({ type: '', text: '' }), 3000);
            } else {
                console.error('AddBookPage: Ошибка создания навыка', response);
                let errorMessage = response.error;

                if (response.details?.message?.includes('Invalid category')) {
                    errorMessage = 'Некорректная категория. Доступные: Technical, SoftSkills, Creative, Business, PersonalDevelopment';
                }

                setMessage({
                    type: 'error',
                    text: errorMessage || 'Ошибка при создании навыка'
                });
            }
        } catch (error) {
            console.error('AddBookPage: Ошибка при добавлении навыка:', error);
            setMessage({
                type: 'error',
                text: 'Ошибка при создании навыка. Проверьте консоль для деталей.'
            });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage({ type: '', text: '' });

        try {
            const bookData = {
                title: formData.title.trim(),
                author: formData.author.trim(),
                description: formData.description.trim(),
                coverImageUrl: formData.coverImageUrl.trim() || undefined,
                bookLink: formData.bookLink.trim() || undefined,
                skillIds: formData.skillIds
            };

            console.log('AddBookPage: Отправка данных книги', bookData);
            const response = await bookApi.createBook(bookData);

            if (response.success) {
                console.log('AddBookPage: Книга добавлена успешно', response.data);
                setMessage({
                    type: 'success',
                    text: 'Книга успешно добавлена в каталог! Перенаправление через 2 секунды...'
                });

                // Очистка формы
                setFormData({
                    title: '',
                    author: '',
                    description: '',
                    coverImageUrl: '',
                    bookLink: '',
                    skillIds: []
                });
                setImagePreview('');

                // Перенаправление через 2 секунды
                setTimeout(() => {
                    navigate('/admin/books');
                }, 2000);
            } else {
                console.error('AddBookPage: Ошибка добавления книги', response);
                setMessage({
                    type: 'error',
                    text: response.error || 'Ошибка при добавлении книги'
                });
            }
        } catch (error) {
            console.error('AddBookPage: Ошибка при добавлении книги:', error);
            setMessage({
                type: 'error',
                text: 'Ошибка при добавлении книги'
            });
        } finally {
            setLoading(false);
        }
    };

    const isFormValid = () => {
        return formData.title.trim() !== '' &&
            formData.author.trim() !== '' &&
            formData.description.trim() !== '' &&
            formData.skillIds.length > 0;
    };

    // Функция для преобразования backend категории в отображаемый текст
    const getCategoryDisplayText = (backendCategory) => {
        const categoryEntry = Object.values(categoryMapping).find(
            cat => cat.backendValue === backendCategory
        );
        return categoryEntry ? categoryEntry.displayText : backendCategory;
    };

    // Группируем навыки по категориям
    const getSkillsByCategory = () => {
        const groups = {};

        allSkills.forEach(skill => {
            const backendCategory = skill.category || skill.Category;

            // Создаем ключ для группировки на основе backend категории
            let categoryKey = backendCategory;

            // Для SoftSkills используем отдельную группу
            if (backendCategory === 'SoftSkills') {
                categoryKey = 'SoftSkills';
            }

            if (!groups[categoryKey]) {
                groups[categoryKey] = [];
            }
            groups[categoryKey].push(skill);
        });

        return groups;
    };

    const skillsByCategory = getSkillsByCategory();

    if (loadingData) {
        return (
            <div className={styles.page}>
                <main className={styles.main}>
                    <div className={styles.loadingContainer}>
                        <div className={styles.spinner}></div>
                        <p className={styles.loadingText}>Загрузка навыков...</p>
                    </div>
                </main>
            </div>
        );
    }

    return (
        <div className={styles.page}>
            <main className={styles.main}>
                <div className={styles.container}>
                    <div className={styles.header}>
                        <button
                            className={styles.backButton}
                            onClick={() => navigate('/admin/books')}
                        >
                            ← Назад к книгам
                        </button>
                        <h1 className={styles.title}>
                            <Book className={styles.titleIcon} />
                            Добавить новую книгу
                        </h1>
                        <p className={styles.subtitle}>
                            Заполните информацию о книге и выберите связанные навыки
                        </p>
                    </div>

                    {/* Сообщение об успехе/ошибке */}
                    {message.text && (
                        <div className={`${styles.message} ${styles[message.type]}`}>
                            {message.type === 'success' ? (
                                <Check size={20} />
                            ) : (
                                <AlertCircle size={20} />
                            )}
                            <span>{message.text}</span>
                        </div>
                    )}

                    <div className={styles.formWrapper}>
                        <form onSubmit={handleSubmit} className={styles.form}>
                            {/* Левая колонка - основная информация */}
                            <div className={styles.formColumn}>
                                <div className={styles.section}>
                                    <h2 className={styles.sectionTitle}>
                                        <Book size={20} />
                                        Основная информация
                                    </h2>

                                    <div className={styles.inputGroup}>
                                        <label className={styles.label}>
                                            <span className={styles.required}>*</span>
                                            Название книги
                                        </label>
                                        <div className={styles.inputWithIcon}>
                                            <Book className={styles.inputIcon} size={18} />
                                            <input
                                                type="text"
                                                name="title"
                                                value={formData.title}
                                                onChange={handleChange}
                                                placeholder="Введите название книги"
                                                className={styles.input}
                                                required
                                                maxLength="200"
                                            />
                                        </div>
                                        <div className={styles.charCount}>
                                            {formData.title.length}/200 символов
                                        </div>
                                    </div>

                                    <div className={styles.inputGroup}>
                                        <label className={styles.label}>
                                            <span className={styles.required}>*</span>
                                            Автор
                                        </label>
                                        <div className={styles.inputWithIcon}>
                                            <User className={styles.inputIcon} size={18} />
                                            <input
                                                type="text"
                                                name="author"
                                                value={formData.author}
                                                onChange={handleChange}
                                                placeholder="Введите имя автора"
                                                className={styles.input}
                                                required
                                                maxLength="100"
                                            />
                                        </div>
                                        <div className={styles.charCount}>
                                            {formData.author.length}/100 символов
                                        </div>
                                    </div>

                                    <div className={styles.inputGroup}>
                                        <label className={styles.label}>
                                            <span className={styles.required}>*</span>
                                            Описание
                                        </label>
                                        <textarea
                                            name="description"
                                            value={formData.description}
                                            onChange={handleChange}
                                            placeholder="Опишите книгу, её содержание и ключевые идеи..."
                                            className={styles.textarea}
                                            rows="5"
                                            required
                                            maxLength="2000"
                                        />
                                        <div className={styles.charCount}>
                                            {formData.description.length}/2000 символов
                                        </div>
                                    </div>
                                </div>

                                {/* Ссылки и изображение */}
                                <div className={styles.section}>
                                    <h2 className={styles.sectionTitle}>
                                        <LinkIcon size={20} />
                                        Ссылки и обложка
                                    </h2>

                                    <div className={styles.inputGroup}>
                                        <label className={styles.label}>
                                            Ссылка на книгу
                                        </label>
                                        <div className={styles.inputWithIcon}>
                                            <LinkIcon className={styles.inputIcon} size={18} />
                                            <input
                                                type="url"
                                                name="bookLink"
                                                value={formData.bookLink}
                                                onChange={handleChange}
                                                placeholder="https://example.com/book или ссылка на Amazon"
                                                className={styles.input}
                                            />
                                        </div>
                                        <p className={styles.helperText}>
                                            Ссылка на покупку, PDF или онлайн-чтение
                                        </p>
                                    </div>

                                    <div className={styles.inputGroup}>
                                        <label className={styles.label}>
                                            Ссылка на обложку
                                        </label>
                                        <div className={styles.inputWithIcon}>
                                            <Image className={styles.inputIcon} size={18} />
                                            <input
                                                type="url"
                                                name="coverImageUrl"
                                                value={formData.coverImageUrl}
                                                onChange={handleChange}
                                                placeholder="https://example.com/book-cover.jpg"
                                                className={styles.input}
                                                onBlur={() => {
                                                    if (formData.coverImageUrl.trim()) {
                                                        setImagePreview(formData.coverImageUrl);
                                                    }
                                                }}
                                            />
                                        </div>
                                        <p className={styles.helperText}>
                                            Рекомендуемый размер: 400×600 px
                                        </p>
                                    </div>

                                    {/* Предпросмотр обложки */}
                                    {imagePreview && (
                                        <div className={styles.imagePreviewContainer}>
                                            <p className={styles.previewLabel}>Предпросмотр обложки:</p>
                                            <div className={styles.imagePreview}>
                                                <img
                                                    src={imagePreview}
                                                    alt="Предпросмотр обложки"
                                                    className={styles.previewImage}
                                                    onError={() => {
                                                        setImagePreview('');
                                                        setMessage({
                                                            type: 'error',
                                                            text: 'Не удалось загрузить изображение'
                                                        });
                                                    }}
                                                />
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Правая колонка - навыки */}
                            <div className={styles.formColumn}>
                                <div className={styles.section}>
                                    <div className={styles.sectionHeader}>
                                        <h2 className={styles.sectionTitle}>
                                            <Tag size={20} />
                                            Навыки книги
                                            <span className={styles.required}>*</span>
                                        </h2>
                                        <button
                                            type="button"
                                            className={styles.addSkillButton}
                                            onClick={() => setShowAddSkill(!showAddSkill)}
                                        >
                                            <Plus size={16} />
                                            {showAddSkill ? 'Скрыть форму' : 'Добавить навык'}
                                        </button>
                                    </div>

                                    {/* Форма добавления нового навыка */}
                                    {showAddSkill && (
                                        <div className={styles.newSkillForm}>
                                            <div className={styles.newSkillHeader}>
                                                <h3 className={styles.newSkillTitle}>
                                                    <Plus size={16} />
                                                    Добавить новый навык
                                                </h3>
                                                <button
                                                    type="button"
                                                    className={styles.closeButton}
                                                    onClick={() => {
                                                        setShowAddSkill(false);
                                                        setNewSkillInput('');
                                                        setNewSkillDescription('');
                                                    }}
                                                >
                                                    <X size={18} />
                                                </button>
                                            </div>

                                            <div className={styles.inputGroup}>
                                                <label className={styles.label}>
                                                    Название навыка
                                                </label>
                                                <input
                                                    type="text"
                                                    value={newSkillInput}
                                                    onChange={(e) => setNewSkillInput(e.target.value)}
                                                    placeholder="Например: React, Лидерство, Дизайн-мышление"
                                                    className={styles.input}
                                                />
                                            </div>

                                            <div className={styles.inputGroup}>
                                                <label className={styles.label}>Описание (опционально)</label>
                                                <textarea
                                                    value={newSkillDescription}
                                                    onChange={(e) => setNewSkillDescription(e.target.value)}
                                                    placeholder="Краткое описание навыка"
                                                    className={styles.textarea}
                                                    rows="3"
                                                    maxLength="500"
                                                />
                                                <div className={styles.charCount}>
                                                    {newSkillDescription.length}/500 символов
                                                </div>
                                            </div>

                                            <div className={styles.inputGroup}>
                                                <label className={styles.label}>Категория</label>
                                                <select
                                                    value={newSkillCategory}
                                                    onChange={(e) => setNewSkillCategory(e.target.value)}
                                                    className={styles.select}
                                                >
                                                    {availableCategories.map(cat => (
                                                        <option key={cat.frontendValue} value={cat.frontendValue}>
                                                            {cat.displayText}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>

                                            <button
                                                type="button"
                                                className={styles.submitSkillButton}
                                                onClick={handleAddNewSkill}
                                                disabled={!newSkillInput.trim() || loading}
                                            >
                                                {loading ? 'Добавление...' : 'Добавить навык'}
                                            </button>
                                        </div>
                                    )}

                                    <p className={styles.sectionDescription}>
                                        Выберите навыки, которые можно получить из этой книги
                                    </p>

                                    {/* Список навыков по категориям */}
                                    {Object.entries(skillsByCategory).map(([category, skills]) => (
                                        <div key={category} className={styles.skillCategory}>
                                            <h3 className={styles.categoryTitle}>
                                                {getCategoryDisplayText(category)}
                                            </h3>
                                            {skills.length > 0 ? (
                                                <div className={styles.skillsGrid}>
                                                    {skills.map(skill => {
                                                        const skillId = skill.id || skill.Id || skill.ID;
                                                        return (
                                                            <div
                                                                key={skillId}
                                                                className={`${styles.skillItem} ${formData.skillIds.includes(skillId) ? styles.selected : ''
                                                                    }`}
                                                                onClick={() => handleSkillToggle(skillId)}
                                                            >
                                                                <div className={styles.skillContent}>
                                                                    <span className={styles.skillName}>
                                                                        {skill.name || skill.Name}
                                                                    </span>
                                                                    {(skill.description || skill.Description) && (
                                                                        <span className={styles.skillDescription}>
                                                                            {skill.description || skill.Description}
                                                                        </span>
                                                                    )}
                                                                </div>
                                                                <div className={styles.checkbox}>
                                                                    {formData.skillIds.includes(skillId) && (
                                                                        <Check size={14} />
                                                                    )}
                                                                </div>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            ) : (
                                                <p className={styles.noSkills}>
                                                    Навыки в этой категории отсутствуют
                                                </p>
                                            )}
                                        </div>
                                    ))}

                                    {allSkills.length === 0 && !showAddSkill && (
                                        <div className={styles.noSkillsContainer}>
                                            <p className={styles.noSkillsText}>
                                                Навыки еще не добавлены в систему.
                                            </p>
                                            <button
                                                type="button"
                                                className={styles.addFirstSkillButton}
                                                onClick={() => setShowAddSkill(true)}
                                            >
                                                <Plus size={16} />
                                                Добавить первый навык
                                            </button>
                                        </div>
                                    )}
                                </div>

                                {/* Выбранные навыки */}
                                {formData.skillIds.length > 0 && (
                                    <div className={styles.selectedSkills}>
                                        <h3 className={styles.selectedTitle}>
                                            <Check size={16} />
                                            Выбрано навыков: {formData.skillIds.length}
                                        </h3>
                                        <div className={styles.selectedList}>
                                            {formData.skillIds.map(skillId => {
                                                const skill = allSkills.find(s =>
                                                    (s.id === skillId) || (s.Id === skillId) || (s.ID === skillId)
                                                );
                                                return skill ? (
                                                    <span key={skillId} className={styles.selectedSkill}>
                                                        {skill.name || skill.Name}
                                                        <button
                                                            type="button"
                                                            className={styles.removeSkill}
                                                            onClick={() => handleSkillToggle(skillId)}
                                                        >
                                                            <X size={12} />
                                                        </button>
                                                    </span>
                                                ) : null;
                                            })}
                                        </div>
                                    </div>
                                )}

                                {/* Статистика формы */}
                                <div className={styles.formStats}>
                                    <div className={styles.statItem}>
                                        <span className={styles.statLabel}>Название:</span>
                                        <span className={styles.statValue}>
                                            {formData.title ? `${formData.title.length}/200` : 'Не заполнено'}
                                        </span>
                                    </div>
                                    <div className={styles.statItem}>
                                        <span className={styles.statLabel}>Автор:</span>
                                        <span className={styles.statValue}>
                                            {formData.author ? `${formData.author.length}/100` : 'Не заполнено'}
                                        </span>
                                    </div>
                                    <div className={styles.statItem}>
                                        <span className={styles.statLabel}>Описание:</span>
                                        <span className={styles.statValue}>
                                            {formData.description ? `${formData.description.length}/2000` : 'Не заполнено'}
                                        </span>
                                    </div>
                                    <div className={styles.statItem}>
                                        <span className={styles.statLabel}>Навыки:</span>
                                        <span className={styles.statValue}>
                                            {formData.skillIds.length} выбрано
                                        </span>
                                    </div>
                                </div>

                                {/* Кнопка отправки */}
                                <div className={styles.submitSection}>
                                    <button
                                        type="submit"
                                        className={styles.submitButton}
                                        disabled={!isFormValid() || loading}
                                    >
                                        {loading ? (
                                            <>
                                                <div className={styles.spinnerSmall}></div>
                                                Добавление книги...
                                            </>
                                        ) : (
                                            'Добавить книгу в каталог'
                                        )}
                                    </button>

                                    <p className={styles.formHelp}>
                                        <span className={styles.required}>*</span> — обязательные поля
                                    </p>
                                    {!isFormValid() && (
                                        <p className={styles.formError}>
                                            Заполните все обязательные поля и выберите хотя бы один навык
                                        </p>
                                    )}
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            </main>
        </div>
    );
}