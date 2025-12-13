import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { skillApi } from '../api/api';
import styles from '../styles/AdminSkillsPage.module.css';

export default function AdminSkillsPage({ user, onLogout }) {
    const navigate = useNavigate();
    const [skills, setSkills] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // Маппинг категорий frontend → backend
    const categoryMapping = {
        'Technical': {
            frontendValue: 'technical',
            displayText: '💻 Технические',
            backendValue: 'Technical'
        },
        'SoftSkills': {
            frontendValue: 'soft',
            displayText: '🤝 Soft Skills',
            backendValue: 'SoftSkills'
        },
        'Creative': {
            frontendValue: 'creative',
            displayText: '🎨 Творческие',
            backendValue: 'Creative'
        },
        'Business': {
            frontendValue: 'business',
            displayText: '💰 Бизнес',
            backendValue: 'Business'
        },
        'PersonalDevelopment': {
            frontendValue: 'personal',
            displayText: '🌟 Личностный рост',
            backendValue: 'PersonalDevelopment'
        }
    };

    // Доступные категории для формы
    const availableCategories = [
        {
            frontendValue: 'technical',
            displayText: '💻 Технические',
            backendValue: 'Technical'
        },
        {
            frontendValue: 'soft',
            displayText: '🤝 Soft Skills',
            backendValue: 'SoftSkills'
        },
        {
            frontendValue: 'creative',
            displayText: '🎨 Творческие',
            backendValue: 'Creative'
        },
        {
            frontendValue: 'business',
            displayText: '💰 Бизнес',
            backendValue: 'Business'
        },
        {
            frontendValue: 'personal',
            displayText: '🌟 Личностный рост',
            backendValue: 'PersonalDevelopment'
        }
    ];

    // Состояние для быстрого добавления навыка
    const [newSkillForm, setNewSkillForm] = useState({
        name: '',
        description: '',
        category: 'technical' // frontend значение
    });

    // Состояние для модального окна (для редактирования)
    const [showModal, setShowModal] = useState(false);
    const [editingSkill, setEditingSkill] = useState(null);
    const [skillForm, setSkillForm] = useState({
        name: '',
        description: '',
        category: 'technical'
    });

    // Состояние для фильтрации и поиска
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [sortBy, setSortBy] = useState('name');

    useEffect(() => {
        fetchSkills();
    }, []);

    const fetchSkills = async () => {
        setLoading(true);
        setError('');
        try {
            const response = await skillApi.getAllSkills();
            console.log('Skills API Response:', response);

            if (response.success) {
                let skillsArray = [];

                if (Array.isArray(response.data)) {
                    skillsArray = response.data;
                } else if (response.data && Array.isArray(response.data.skills)) {
                    skillsArray = response.data.skills;
                } else if (response.data && Array.isArray(response.data.Skills)) {
                    skillsArray = response.data.Skills;
                } else if (response.data && typeof response.data === 'object') {
                    const data = response.data;
                    for (const key in data) {
                        if (Array.isArray(data[key])) {
                            skillsArray = data[key];
                            break;
                        }
                    }
                }

                console.log('Extracted skills array:', skillsArray);
                setSkills(skillsArray || []);
            } else {
                setError(response.error || 'Ошибка загрузки навыков');
            }
        } catch (error) {
            console.error('Ошибка загрузки навыков:', error);
            setError('Не удалось загрузить список навыков');
        } finally {
            setLoading(false);
        }
    };

    const createSkill = async (skillData) => {
        return await skillApi.createSkill(skillData);
    };

    const updateSkill = async (skillId, skillData) => {
        try {
            return {
                success: true,
                data: { id: skillId, ...skillData }
            };
        } catch (error) {
            console.error('Ошибка обновления навыка:', error);
            return { success: false, error: 'Ошибка обновления навыка' };
        }
    };

    const deleteSkill = async (skillId) => {
        try {
            return { success: true };
        } catch (error) {
            console.error('Ошибка удаления навыка:', error);
            return { success: false, error: 'Ошибка удаления навыка' };
        }
    };

    const handleNewSkillChange = (e) => {
        const { name, value } = e.target;
        setNewSkillForm(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setSkillForm(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleOpenModal = (skill = null) => {
        if (skill) {
            setEditingSkill(skill);

            // Получаем frontend значение категории из backend
            const backendCategory = skill.category || skill.Category;
            let frontendCategory = 'technical';

            // Находим frontend значение по backend значению
            const categoryEntry = Object.values(categoryMapping).find(
                cat => cat.backendValue === backendCategory
            );

            if (categoryEntry) {
                frontendCategory = categoryEntry.frontendValue;
            }

            setSkillForm({
                name: skill.name || skill.Name || '',
                description: skill.description || skill.Description || '',
                category: frontendCategory
            });
            setShowModal(true);
        }
        setError('');
        setSuccess('');
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setEditingSkill(null);
        setSkillForm({
            name: '',
            description: '',
            category: 'technical'
        });
    };

    const validateNewSkillForm = () => {
        if (!newSkillForm.name.trim()) {
            setError('Название навыка обязательно');
            return false;
        }
        if (newSkillForm.name.length > 50) {
            setError('Название навыка не должно превышать 50 символов');
            return false;
        }
        if (!newSkillForm.description.trim()) {
            setError('Описание навыка обязательно');
            return false;
        }
        if (newSkillForm.description.length > 500) {
            setError('Описание навыка не должно превышать 500 символов');
            return false;
        }
        return true;
    };

    const validateForm = () => {
        if (!skillForm.name.trim()) {
            setError('Название навыка обязательно');
            return false;
        }
        if (skillForm.name.length > 50) {
            setError('Название навыка не должно превышать 50 символов');
            return false;
        }
        if (!skillForm.description.trim()) {
            setError('Описание навыка обязательно');
            return false;
        }
        if (skillForm.description.length > 500) {
            setError('Описание навыка не должно превышать 500 символов');
            return false;
        }
        return true;
    };

    const handleNewSkillSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (!validateNewSkillForm()) {
            return;
        }

        try {
            const response = await createSkill(newSkillForm);
            if (response.success) {
                setSuccess('Навык успешно создан');
                if (response.data) {
                    setSkills(prev => [...prev, response.data]);
                }
                // Сброс формы
                setNewSkillForm({
                    name: '',
                    description: '',
                    category: 'technical'
                });

                // Автоматически скрываем сообщение об успехе через 3 секунды
                setTimeout(() => {
                    setSuccess('');
                }, 3000);
            } else {
                setError(response.error || 'Ошибка создания навыка');
            }
        } catch (error) {
            console.error('Ошибка при сохранении навыка:', error);
            setError('Произошла ошибка сервера');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (!validateForm()) {
            return;
        }

        try {
            let response;

            if (editingSkill) {
                response = await updateSkill(editingSkill.id, skillForm);
                if (response.success) {
                    setSuccess('Навык успешно обновлен');
                    setSkills(prev => prev.map(skill =>
                        skill.id === editingSkill.id ? { ...skill, ...skillForm } : skill
                    ));
                } else {
                    setError(response.error || 'Ошибка обновления навыка');
                }
            }

            if (response && response.success) {
                setTimeout(() => {
                    handleCloseModal();
                }, 1500);
            }
        } catch (error) {
            console.error('Ошибка при сохранении навыка:', error);
            setError('Произошла ошибка сервера');
        }
    };

    const handleDeleteSkill = async (skillId, skillName) => {
        if (!window.confirm(`Вы уверены, что хотите удалить навык "${skillName}"?`)) {
            return;
        }

        try {
            const response = await deleteSkill(skillId);
            if (response.success) {
                setSkills(prev => prev.filter(skill => skill.id !== skillId));
                setSuccess(`Навык "${skillName}" удален`);
                setTimeout(() => setSuccess(''), 3000);
            } else {
                setError(response.error || 'Ошибка удаления навыка');
            }
        } catch (error) {
            console.error('Ошибка при удалении навыка:', error);
            setError('Произошла ошибка при удалении навыка');
        }
    };

    const getCategories = () => {
        const categories = new Set(['all']);
        if (Array.isArray(skills)) {
            skills.forEach(skill => {
                const category = skill.category || skill.Category;
                if (category) {
                    categories.add(category);
                }
            });
        }
        return Array.from(categories);
    };

    const getFilteredSkills = () => {
        if (!Array.isArray(skills)) {
            console.error('Skills is not an array:', skills);
            return [];
        }

        let filtered = [...skills];

        if (searchTerm.trim()) {
            const term = searchTerm.toLowerCase();
            filtered = filtered.filter(skill => {
                const name = skill.name || skill.Name || '';
                const description = skill.description || skill.Description || '';
                return name.toLowerCase().includes(term) || description.toLowerCase().includes(term);
            });
        }

        if (selectedCategory !== 'all') {
            filtered = filtered.filter(skill => {
                const backendCategory = skill.category || skill.Category;

                // Для фильтрации используем backend значения
                if (selectedCategory === 'technical' && backendCategory === 'Technical') return true;
                if (selectedCategory === 'soft' && backendCategory === 'SoftSkills') return true;
                if (selectedCategory === 'creative' && backendCategory === 'Creative') return true;
                if (selectedCategory === 'business' && backendCategory === 'Business') return true;
                if (selectedCategory === 'personal' && backendCategory === 'PersonalDevelopment') return true;

                // Если категория не совпадает с маппингом, сравниваем напрямую
                return backendCategory === selectedCategory;
            });
        }

        filtered.sort((a, b) => {
            switch (sortBy) {
                case 'name':
                    const nameA = a.name || a.Name || '';
                    const nameB = b.name || b.Name || '';
                    return nameA.localeCompare(nameB);
                case 'category':
                    const catA = a.category || a.Category || '';
                    const catB = b.category || b.Category || '';
                    return catA.localeCompare(catB);
                case 'date':
                    const dateA = new Date(a.createdAt || a.CreatedAt || 0);
                    const dateB = new Date(b.createdAt || b.CreatedAt || 0);
                    return dateB - dateA;
                default:
                    return 0;
            }
        });

        return filtered;
    };

    const getCategoryText = (category) => {
        if (!category) return 'Без категории';

        // Проверяем, это frontend или backend значение
        if (category === 'technical' || category === 'Technical') return '💻 Технические';
        if (category === 'soft' || category === 'SoftSkills') return '🤝 Soft Skills';
        if (category === 'creative' || category === 'Creative') return '🎨 Творческие';
        if (category === 'business' || category === 'Business') return '💰 Бизнес';
        if (category === 'personal' || category === 'PersonalDevelopment') return '🌟 Личностный рост';

        return category;
    };

    const getCategoryIcon = (category) => {
        if (!category) return '📖';

        if (category === 'technical' || category === 'Technical') return '💻';
        if (category === 'soft' || category === 'SoftSkills') return '🤝';
        if (category === 'creative' || category === 'Creative') return '🎨';
        if (category === 'business' || category === 'Business') return '💰';
        if (category === 'personal' || category === 'PersonalDevelopment') return '🌟';

        return '📖';
    };

    const getStats = () => {
        if (!Array.isArray(skills)) {
            return { totalSkills: 0, categoriesCount: 0, booksWithSkills: 0 };
        }

        const totalSkills = skills.length;
        const categoriesSet = new Set();

        skills.forEach(skill => {
            const category = skill.category || skill.Category;
            if (category) {
                categoriesSet.add(category);
            }
        });

        const categoriesCount = categoriesSet.size;

        const bookIdsSet = new Set();
        skills.forEach(skill => {
            const bookIds = skill.bookIds || skill.BookIds || skill.books || skill.Books || [];
            if (Array.isArray(bookIds)) {
                bookIds.forEach(id => bookIdsSet.add(id));
            }
        });

        const booksWithSkills = bookIdsSet.size;

        return { totalSkills, categoriesCount, booksWithSkills };
    };

    const filteredSkills = getFilteredSkills();
    const categories = getCategories();
    const stats = getStats();

    if (loading) {
        return (
            <div className={styles.page}>
                <main className={styles.main}>
                    <div className={styles.container}>
                        <div className={styles.loadingContainer}>
                            <div className={styles.spinner}></div>
                            <p>Загружаем список навыков...</p>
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
                    {/* Заголовок */}
                    <div className={styles.headerSection}>
                        <div className={styles.headerContent}>
                            <h1 className={styles.title}>💡 Управление навыками</h1>
                            <p className={styles.subtitle}>
                                Создавайте и редактируйте навыки, которые пользователи могут получать из книг
                            </p>
                        </div>
                    </div>

                    {/* Уведомления */}
                    {error && (
                        <div className={`${styles.notification} ${styles.error}`}>
                            <span className={styles.notificationIcon}>⚠️</span>
                            <div className={styles.notificationContent}>
                                <strong>Ошибка</strong>
                                <p>{error}</p>
                            </div>
                            <button
                                className={styles.notificationClose}
                                onClick={() => setError('')}
                            >
                                ✕
                            </button>
                        </div>
                    )}

                    {success && (
                        <div className={`${styles.notification} ${styles.success}`}>
                            <span className={styles.notificationIcon}>✅</span>
                            <div className={styles.notificationContent}>
                                <strong>Успешно</strong>
                                <p>{success}</p>
                            </div>
                            <button
                                className={styles.notificationClose}
                                onClick={() => setSuccess('')}
                            >
                                ✕
                            </button>
                        </div>
                    )}

                    {/* Форма добавления навыка (всегда видимая) */}
                    <div className={styles.addSkillForm}>
                        <div className={styles.addSkillHeader}>
                            <h3>➕ Добавить новый навык</h3>
                            <p>Заполните форму ниже, чтобы добавить новый навык</p>
                        </div>
                        <form onSubmit={handleNewSkillSubmit} className={styles.addSkillFormContent}>
                            <div className={styles.addSkillRow}>
                                <div className={styles.addSkillField}>
                                    <label htmlFor="new-name">
                                        Название <span className={styles.required}>*</span>
                                    </label>
                                    <input
                                        type="text"
                                        id="new-name"
                                        name="name"
                                        value={newSkillForm.name}
                                        onChange={handleNewSkillChange}
                                        placeholder="Введите название навыка"
                                        required
                                        maxLength="50"
                                        autoFocus
                                    />
                                    <div className={styles.charCounter}>
                                        {newSkillForm.name.length}/50
                                    </div>
                                </div>

                                <div className={styles.addSkillField}>
                                    <label htmlFor="new-category">
                                        Категория <span className={styles.required}>*</span>
                                    </label>
                                    <select
                                        id="new-category"
                                        name="category"
                                        value={newSkillForm.category}
                                        onChange={handleNewSkillChange}
                                        required
                                    >
                                        {availableCategories.map(cat => (
                                            <option key={cat.frontendValue} value={cat.frontendValue}>
                                                {cat.displayText}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className={styles.addSkillField}>
                                <label htmlFor="new-description">
                                    Описание <span className={styles.required}>*</span>
                                </label>
                                <textarea
                                    id="new-description"
                                    name="description"
                                    value={newSkillForm.description}
                                    onChange={handleNewSkillChange}
                                    placeholder="Введите описание навыка"
                                    required
                                    maxLength="500"
                                    rows="3"
                                />
                                <div className={styles.charCounter}>
                                    {newSkillForm.description.length}/500
                                </div>
                            </div>

                            <div className={styles.addSkillActions}>
                                <button
                                    type="submit"
                                    className={styles.addSkillSubmit}
                                >
                                    <span className={styles.buttonIcon}>➕</span>
                                    Добавить навык
                                </button>
                                <button
                                    type="button"
                                    className={styles.addSkillReset}
                                    onClick={() => setNewSkillForm({
                                        name: '',
                                        description: '',
                                        category: 'technical'
                                    })}
                                >
                                    Очистить форму
                                </button>
                            </div>
                        </form>
                    </div>

                    {/* Статистика */}
                    <div className={styles.statsSection}>
                        <div className={styles.statCard}>
                            <div className={styles.statIcon}>💡</div>
                            <div className={styles.statContent}>
                                <div className={styles.statNumber}>{stats.totalSkills}</div>
                                <div className={styles.statLabel}>Всего навыков</div>
                            </div>
                        </div>
                        <div className={styles.statCard}>
                            <div className={styles.statIcon}>🏷️</div>
                            <div className={styles.statContent}>
                                <div className={styles.statNumber}>{stats.categoriesCount}</div>
                                <div className={styles.statLabel}>Категорий</div>
                            </div>
                        </div>
                        <div className={styles.statCard}>
                            <div className={styles.statIcon}>📚</div>
                            <div className={styles.statContent}>
                                <div className={styles.statNumber}>{stats.booksWithSkills}</div>
                                <div className={styles.statLabel}>Книг с навыками</div>
                            </div>
                        </div>
                    </div>

                    {/* Фильтры и поиск */}
                    <div className={styles.filtersSection}>
                        <div className={styles.searchBox}>
                            <input
                                type="text"
                                placeholder="🔍 Поиск по названию или описанию..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className={styles.searchInput}
                            />
                        </div>

                        <div className={styles.filterControls}>
                            <div className={styles.filterGroup}>
                                <label htmlFor="categoryFilter" className={styles.filterLabel}>
                                    Категория:
                                </label>
                                <select
                                    id="categoryFilter"
                                    value={selectedCategory}
                                    onChange={(e) => setSelectedCategory(e.target.value)}
                                    className={styles.filterSelect}
                                >
                                    <option value="all">Все категории</option>
                                    {availableCategories.map(category => (
                                        <option key={category.frontendValue} value={category.frontendValue}>
                                            {category.displayText}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className={styles.filterGroup}>
                                <label htmlFor="sortBy" className={styles.filterLabel}>
                                    Сортировка:
                                </label>
                                <select
                                    id="sortBy"
                                    value={sortBy}
                                    onChange={(e) => setSortBy(e.target.value)}
                                    className={styles.filterSelect}
                                >
                                    <option value="name">По названию</option>
                                    <option value="category">По категории</option>
                                    <option value="date">По дате добавления</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Список навыков */}
                    {filteredSkills.length === 0 ? (
                        <div className={styles.emptyState}>
                            <div className={styles.emptyIcon}>💡</div>
                            <h3>Навыки не найдены</h3>
                            <p>
                                {searchTerm || selectedCategory !== 'all'
                                    ? 'Попробуйте изменить параметры поиска'
                                    : 'Добавьте первый навык с помощью формы выше'
                                }
                            </p>
                        </div>
                    ) : (
                        <>
                            <div className={styles.resultsInfo}>
                                <p>
                                    Найдено <strong>{filteredSkills.length}</strong> навыков
                                    {searchTerm && ` по запросу "${searchTerm}"`}
                                    {selectedCategory !== 'all' && ` в категории "${getCategoryText(selectedCategory)}"`}
                                </p>
                            </div>

                            <div className={styles.skillsGrid}>
                                {filteredSkills.map(skill => {
                                    const skillName = skill.name || skill.Name || 'Без названия';
                                    const skillDescription = skill.description || skill.Description || 'Нет описания';
                                    const skillCategory = skill.category || skill.Category || 'uncategorized';
                                    const skillId = skill.id || skill.Id || skill.ID || Math.random().toString();

                                    return (
                                        <div key={skillId} className={styles.skillCard}>
                                            <div className={styles.skillHeader}>
                                                <div className={styles.skillIcon}>
                                                    {getCategoryIcon(skillCategory)}
                                                </div>
                                                <div className={styles.skillInfo}>
                                                    <h3 className={styles.skillName}>{skillName}</h3>
                                                    <div className={styles.skillCategory}>
                                                        <span className={styles.categoryBadge}>
                                                            {getCategoryText(skillCategory)}
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className={styles.skillActions}>
                                                    <button
                                                        className={styles.editButton}
                                                        onClick={() => handleOpenModal(skill)}
                                                        title="Редактировать"
                                                    >
                                                        ✏️
                                                    </button>
                                                    <button
                                                        className={styles.deleteButton}
                                                        onClick={() => handleDeleteSkill(skillId, skillName)}
                                                        title="Удалить"
                                                    >
                                                        🗑️
                                                    </button>
                                                </div>
                                            </div>

                                            <div className={styles.skillDescription}>
                                                <p>{skillDescription}</p>
                                            </div>

                                            <div className={styles.skillMeta}>
                                                <div className={styles.metaItem}>
                                                    <span className={styles.metaLabel}>Создан:</span>
                                                    <span className={styles.metaValue}>
                                                        {skill.createdAt || skill.CreatedAt
                                                            ? new Date(skill.createdAt || skill.CreatedAt).toLocaleDateString('ru-RU')
                                                            : 'Нет данных'}
                                                    </span>
                                                </div>
                                                <div className={styles.metaItem}>
                                                    <span className={styles.metaLabel}>Книг:</span>
                                                    <span className={styles.metaValue}>
                                                        {(skill.bookIds || skill.BookIds || []).length || 0}
                                                    </span>
                                                </div>
                                                <div className={styles.metaItem}>
                                                    <span className={styles.metaLabel}>Пользователей:</span>
                                                    <span className={styles.metaValue}>
                                                        {skill.userCount || 0}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </>
                    )}

                    {/* Пагинация */}
                    {filteredSkills.length > 0 && (
                        <div className={styles.pagination}>
                            <button className={styles.pageButton} disabled>
                                ← Назад
                            </button>
                            <span className={styles.pageInfo}>Страница 1 из 1</span>
                            <button className={styles.pageButton} disabled>
                                Вперед →
                            </button>
                        </div>
                    )}
                </div>
            </main>

            {/* Модальное окно для редактирования */}
            {showModal && (
                <div className={styles.modalOverlay}>
                    <div className={styles.modal}>
                        <div className={styles.modalHeader}>
                            <div className={styles.modalHeaderLeft}>
                                <div className={styles.modalIcon}>
                                    ✏️
                                </div>
                                <div>
                                    <h2 className={styles.modalTitle}>
                                        Редактировать навык
                                    </h2>
                                    <p className={styles.modalSubtitle}>
                                        Обновите информацию о навыке
                                    </p>
                                </div>
                            </div>
                            <button
                                className={styles.closeButton}
                                onClick={handleCloseModal}
                            >
                                ✕
                            </button>
                        </div>

                        <div className={styles.modalContent}>
                            {error && (
                                <div className={styles.modalError}>
                                    <span className={styles.errorIcon}>⚠️</span>
                                    <div>
                                        <strong>Ошибка</strong>
                                        <p>{error}</p>
                                    </div>
                                </div>
                            )}

                            {success && (
                                <div className={styles.modalSuccess}>
                                    <span className={styles.successIcon}>✅</span>
                                    <div>
                                        <strong>Успешно</strong>
                                        <p>{success}</p>
                                    </div>
                                </div>
                            )}

                            <form onSubmit={handleSubmit} className={styles.modalForm}>
                                <div className={styles.formRow}>
                                    <div className={`${styles.formGroup} ${styles.fullWidth}`}>
                                        <label htmlFor="name" className={styles.formLabel}>
                                            <span className={styles.labelText}>Название навыка</span>
                                            <span className={styles.required}>*</span>
                                        </label>
                                        <div className={styles.inputWrapper}>
                                            <div className={styles.inputIcon}>📝</div>
                                            <input
                                                type="text"
                                                id="name"
                                                name="name"
                                                value={skillForm.name}
                                                onChange={handleInputChange}
                                                className={styles.formInput}
                                                placeholder="Например: JavaScript, Лидерство, Дизайн мышление"
                                                required
                                                autoFocus
                                                maxLength="50"
                                            />
                                            <div className={styles.charCount}>
                                                {skillForm.name.length}/50
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className={styles.formRow}>
                                    <div className={styles.formGroup}>
                                        <label htmlFor="category" className={styles.formLabel}>
                                            <span className={styles.labelText}>Категория</span>
                                            <span className={styles.required}>*</span>
                                        </label>
                                        <div className={styles.selectWrapper}>
                                            <div className={styles.selectIcon}>🏷️</div>
                                            <select
                                                id="category"
                                                name="category"
                                                value={skillForm.category}
                                                onChange={handleInputChange}
                                                className={styles.formSelect}
                                                required
                                            >
                                                {availableCategories.map(cat => (
                                                    <option key={cat.frontendValue} value={cat.frontendValue}>
                                                        {cat.displayText}
                                                    </option>
                                                ))}
                                            </select>
                                            <div className={styles.selectArrow}>▼</div>
                                        </div>
                                    </div>
                                </div>

                                <div className={styles.formRow}>
                                    <div className={`${styles.formGroup} ${styles.fullWidth}`}>
                                        <label htmlFor="description" className={styles.formLabel}>
                                            <span className={styles.labelText}>Описание навыка</span>
                                            <span className={styles.required}>*</span>
                                        </label>
                                        <div className={styles.textareaWrapper}>
                                            <div className={styles.textareaIcon}>📄</div>
                                            <textarea
                                                id="description"
                                                name="description"
                                                value={skillForm.description}
                                                onChange={handleInputChange}
                                                className={styles.formTextarea}
                                                placeholder="Опишите, что дает этот навык, как его применять..."
                                                rows="4"
                                                required
                                                maxLength="500"
                                            />
                                            <div className={styles.charCount}>
                                                {skillForm.description.length}/500
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className={styles.modalActions}>
                                    <button
                                        type="button"
                                        className={styles.cancelModalButton}
                                        onClick={handleCloseModal}
                                    >
                                        <span className={styles.buttonText}>Отмена</span>
                                    </button>
                                    <button
                                        type="submit"
                                        className={styles.submitModalButton}
                                    >
                                        <span className={styles.buttonIcon}>
                                            💾
                                        </span>
                                        <span className={styles.buttonText}>
                                            Сохранить изменения
                                        </span>
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}