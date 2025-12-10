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

    // Проверяем, является ли пользователь админом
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

    // Загрузка навыков с бэкенда
    // Загрузка навыков с бэкенда
    useEffect(() => {
        const fetchSkills = async () => {
            try {
                setLoadingData(true);
                console.log('AddBookPage: Загрузка навыков...');

                const response = await skillApi.getAllSkills();
                console.log('AddBookPage: Полный ответ от skillApi:', response);

                if (response.success) {
                    // API возвращает { data: { Skills: [...] } }
                    const skillsData = response.data?.Skills;

                    if (Array.isArray(skillsData)) {
                        console.log('AddBookPage: Навыки загружены успешно', skillsData);
                        setAllSkills(skillsData);
                    } else {
                        console.error('AddBookPage: Данные не являются массивом:', skillsData);
                        setAllSkills([]);
                        setMessage({
                            type: 'error',
                            text: 'Неверный формат данных навыков'
                        });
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
        if (!newSkillInput.trim()) return;

        try {
            const skillData = {
                name: newSkillInput.trim(),
                description: '',
                category: newSkillCategory
            };

            console.log('AddBookPage: Создание навыка', skillData);
            const response = await skillApi.createSkill(skillData);

            if (response.success) {
                console.log('AddBookPage: Навык создан успешно', response.data);
                // Обновляем список навыков
                const newSkill = {
                    id: response.data,
                    name: newSkillInput.trim(),
                    category: newSkillCategory
                };

                setAllSkills(prev => [...prev, newSkill]);
                setFormData(prev => ({
                    ...prev,
                    skillIds: [...prev.skillIds, response.data]
                }));

                setNewSkillInput('');
                setShowAddSkill(false);

                setMessage({
                    type: 'success',
                    text: 'Навык успешно добавлен'
                });

                setTimeout(() => setMessage({ type: '', text: '' }), 3000);
            } else {
                console.error('AddBookPage: Ошибка создания навыка', response.error);
                setMessage({
                    type: 'error',
                    text: response.error || 'Ошибка при создании навыка'
                });
            }
        } catch (error) {
            console.error('AddBookPage: Ошибка при добавлении навыка:', error);
            setMessage({
                type: 'error',
                text: 'Ошибка при создании навыка'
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
                console.log('AddBookPage: Книга добавлена успешно');
                setMessage({
                    type: 'success',
                    text: 'Книга успешно добавлена в каталог!'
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

                console.log('AddBookPage: Перенаправление на /admin/books через 2 секунды');
                // Перенаправление через 2 секунды
                setTimeout(() => {
                    console.log('AddBookPage: Выполняем перенаправление на /admin/books');
                    navigate('/admin/books');
                }, 2000);
            } else {
                console.error('AddBookPage: Ошибка добавления книги', response.error);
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

    // Группируем навыки по категориям
    const skillsByCategory = {
        Technical: allSkills.filter(skill => skill.category === 'Technical'),
        Soft: allSkills.filter(skill => skill.category === 'Soft'),
        Creative: allSkills.filter(skill => skill.category === 'Creative')
    };

    if (loadingData) {
        return (
            <div className={styles.page}>
                <main className={styles.main}>
                    <div className={styles.loadingContainer}>
                        <div className={styles.spinner}></div>
                        <p className={styles.loadingText}>Загрузка данных...</p>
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
                            onClick={() => {
                                console.log('AddBookPage: Кнопка "Назад" нажата');
                                navigate('/admin/books');
                            }}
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
                                            />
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
                                            />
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
                                                    onError={() => setImagePreview('')}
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
                                            Добавить навык
                                        </button>
                                    </div>

                                    {/* Форма добавления нового навыка */}
                                    {showAddSkill && (
                                        <div className={styles.newSkillForm}>
                                            <div className={styles.newSkillHeader}>
                                                <h3 className={styles.newSkillTitle}>Новый навык</h3>
                                                <button
                                                    type="button"
                                                    className={styles.closeButton}
                                                    onClick={() => setShowAddSkill(false)}
                                                >
                                                    <X size={18} />
                                                </button>
                                            </div>

                                            <div className={styles.inputGroup}>
                                                <input
                                                    type="text"
                                                    value={newSkillInput}
                                                    onChange={(e) => setNewSkillInput(e.target.value)}
                                                    placeholder="Введите название навыка"
                                                    className={styles.input}
                                                />
                                            </div>

                                            <div className={styles.inputGroup}>
                                                <label className={styles.label}>Категория</label>
                                                <select
                                                    value={newSkillCategory}
                                                    onChange={(e) => setNewSkillCategory(e.target.value)}
                                                    className={styles.select}
                                                >
                                                    <option value="Technical">Технические</option>
                                                    <option value="Soft">Soft Skills</option>
                                                    <option value="Creative">Творческие</option>
                                                </select>
                                            </div>

                                            <button
                                                type="button"
                                                className={styles.submitSkillButton}
                                                onClick={handleAddNewSkill}
                                                disabled={!newSkillInput.trim()}
                                            >
                                                Добавить навык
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
                                                {category === 'Technical' && '💻 Технические навыки'}
                                                {category === 'Soft' && '🤝 Soft Skills'}
                                                {category === 'Creative' && '🎨 Творческие навыки'}
                                            </h3>
                                            {skills.length > 0 ? (
                                                <div className={styles.skillsGrid}>
                                                    {skills.map(skill => (
                                                        <div
                                                            key={skill.id}
                                                            className={`${styles.skillItem} ${formData.skillIds.includes(skill.id) ? styles.selected : ''
                                                                }`}
                                                            onClick={() => handleSkillToggle(skill.id)}
                                                        >
                                                            <div className={styles.skillContent}>
                                                                <span className={styles.skillName}>{skill.name}</span>
                                                                {skill.description && (
                                                                    <span className={styles.skillDescription}>
                                                                        {skill.description}
                                                                    </span>
                                                                )}
                                                            </div>
                                                            <div className={styles.checkbox}>
                                                                {formData.skillIds.includes(skill.id) && (
                                                                    <Check size={14} />
                                                                )}
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            ) : (
                                                <p className={styles.noSkills}>
                                                    Навыки в этой категории отсутствуют
                                                </p>
                                            )}
                                        </div>
                                    ))}
                                </div>

                                {/* Выбранные навыки */}
                                {formData.skillIds.length > 0 && (
                                    <div className={styles.selectedSkills}>
                                        <h3 className={styles.selectedTitle}>Выбрано навыков: {formData.skillIds.length}</h3>
                                        <div className={styles.selectedList}>
                                            {formData.skillIds.map(skillId => {
                                                const skill = allSkills.find(s => s.id === skillId);
                                                return skill ? (
                                                    <span key={skillId} className={styles.selectedSkill}>
                                                        {skill.name}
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
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            </main>
        </div>
    );
}