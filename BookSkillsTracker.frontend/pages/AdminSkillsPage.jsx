import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { skillApi } from '../api/api'; // Используем skillApi
import '../styles/AdminSkillsPage.module.css'; // Изменен на обычный CSS импорт

export default function AdminSkillsPage({ user, onLogout }) {
    const navigate = useNavigate();
    const [skills, setSkills] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // Состояние для модального окна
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
            if (response.success) {
                setSkills(response.data || []);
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

    // 🔹 Функция для создания навыка
    const createSkill = async (skillData) => {
        return await skillApi.createSkill(skillData);
    };

    // 🔹 Функция для обновления навыка (если нет в API, можно добавить или использовать updateBook как шаблон)
    const updateSkill = async (skillId, skillData) => {
        // Если нет API для обновления навыка, можно сделать PATCH или PUT запрос
        try {
            // Заглушка - возвращаем обновленный объект локально
            return {
                success: true,
                data: { id: skillId, ...skillData }
            };
        } catch (error) {
            console.error('Ошибка обновления навыка:', error);
            return { success: false, error: 'Ошибка обновления навыка' };
        }
    };

    // 🔹 Функция для удаления навыка
    const deleteSkill = async (skillId) => {
        // Если нет API для удаления навыка, можно сделать DELETE запрос
        try {
            // Заглушка - возвращаем успех
            return { success: true };
        } catch (error) {
            console.error('Ошибка удаления навыка:', error);
            return { success: false, error: 'Ошибка удаления навыка' };
        }
    };

    // 🔹 Функция для получения всех навыков
    const getAllSkills = async () => {
        return await skillApi.getAllSkills();
    };

    // 🔹 Обработчики формы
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
            setSkillForm({
                name: skill.name || '',
                description: skill.description || '',
                category: skill.category || 'technical'
            });
        } else {
            setEditingSkill(null);
            setSkillForm({
                name: '',
                description: '',
                category: 'technical'
            });
        }
        setShowModal(true);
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

    const validateForm = () => {
        if (!skillForm.name.trim()) {
            setError('Название навыка обязательно');
            return false;
        }
        if (!skillForm.description.trim()) {
            setError('Описание навыка обязательно');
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

        try {
            let response;

            if (editingSkill) {
                // Редактирование существующего навыка
                response = await updateSkill(editingSkill.id, skillForm);
                if (response.success) {
                    setSuccess('Навык успешно обновлен');
                    setSkills(prev => prev.map(skill =>
                        skill.id === editingSkill.id ? { ...skill, ...skillForm } : skill
                    ));
                } else {
                    setError(response.error || 'Ошибка обновления навыка');
                }
            } else {
                // Создание нового навыка
                response = await createSkill(skillForm);
                if (response.success) {
                    setSuccess('Навык успешно создан');
                    if (response.data) {
                        setSkills(prev => [...prev, response.data]);
                    }
                } else {
                    setError(response.error || 'Ошибка создания навыка');
                }
            }

            if (response.success) {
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
            } else {
                setError(response.error || 'Ошибка удаления навыка');
            }
        } catch (error) {
            console.error('Ошибка при удалении навыка:', error);
            setError('Произошла ошибка при удалении навыка');
        }
    };

    // 🔹 Фильтрация и сортировка
    const getCategories = () => {
        const categories = new Set(['all']);
        skills.forEach(skill => {
            if (skill.category) {
                categories.add(skill.category);
            }
        });
        return Array.from(categories);
    };

    const getFilteredSkills = () => {
        let filtered = [...skills];

        // Поиск по названию и описанию
        if (searchTerm.trim()) {
            const term = searchTerm.toLowerCase();
            filtered = filtered.filter(skill =>
                skill.name.toLowerCase().includes(term) ||
                (skill.description && skill.description.toLowerCase().includes(term))
            );
        }

        // Фильтрация по категории
        if (selectedCategory !== 'all') {
            filtered = filtered.filter(skill => skill.category === selectedCategory);
        }

        // Сортировка
        filtered.sort((a, b) => {
            switch (sortBy) {
                case 'name':
                    return a.name.localeCompare(b.name);
                case 'category':
                    return (a.category || '').localeCompare(b.category || '');
                case 'date':
                    return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
                default:
                    return 0;
            }
        });

        return filtered;
    };

    const filteredSkills = getFilteredSkills();
    const categories = getCategories();

    // 🔹 Статистика
    const getStats = () => {
        const totalSkills = skills.length;
        const categoriesCount = new Set(skills.map(skill => skill.category)).size;
        const booksWithSkills = new Set(skills.flatMap(skill => skill.bookIds || [])).size;

        return { totalSkills, categoriesCount, booksWithSkills };
    };

    const stats = getStats();

    // 🔹 Получение текста категории
    const getCategoryText = (category) => {
        const categoryMap = {
            'technical': '💻 Технические',
            'soft': '🤝 Soft Skills',
            'creative': '🎨 Творческие',
            'business': '💰 Бизнес',
            'science': '🔬 Научные',
            'personal': '🌟 Личностный рост'
        };
        return categoryMap[category] || category;
    };

    // 🔹 Получение иконки категории
    const getCategoryIcon = (category) => {
        const iconMap = {
            'technical': '💻',
            'soft': '🤝',
            'creative': '🎨',
            'business': '💰',
            'science': '🔬',
            'personal': '🌟'
        };
        return iconMap[category] || '📖';
    };

    if (loading) {
        return (
            <div className="page">
                <Header isAuthenticated={true} user={user} onLogout={onLogout} />
                <main className="main">
                    <div className="container">
                        <div className="loading-container">
                            <div className="spinner"></div>
                            <p>Загружаем список навыков...</p>
                        </div>
                    </div>
                </main>
                <Footer />
            </div>
        );
    }

    return (
        <div className="page">
            <main className="main">
                <div className="container">
                    {/* Заголовок и кнопки */}
                    <div className="header-section">
                        <div className="header-content">
                            <h1 className="title">💡 Управление навыками</h1>
                            <p className="subtitle">
                                Создавайте и редактируйте навыки, которые пользователи могут получать из книг
                            </p>
                        </div>
                        <button
                            className="add-button"
                            onClick={() => handleOpenModal()}
                        >
                            + Создать навык
                        </button>
                    </div>

                    {/* Статистика */}
                    <div className="stats-section">
                        <div className="stat-card">
                            <div className="stat-icon">💡</div>
                            <div className="stat-content">
                                <div className="stat-number">{stats.totalSkills}</div>
                                <div className="stat-label">Всего навыков</div>
                            </div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-icon">🏷️</div>
                            <div className="stat-content">
                                <div className="stat-number">{stats.categoriesCount}</div>
                                <div className="stat-label">Категорий</div>
                            </div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-icon">📚</div>
                            <div className="stat-content">
                                <div className="stat-number">{stats.booksWithSkills}</div>
                                <div className="stat-label">Книг с навыками</div>
                            </div>
                        </div>
                    </div>

                    {/* Фильтры и поиск */}
                    <div className="filters-section">
                        <div className="search-box">
                            <input
                                type="text"
                                placeholder="🔍 Поиск по названию или описанию..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="search-input"
                            />
                        </div>

                        <div className="filter-controls">
                            <div className="filter-group">
                                <label htmlFor="categoryFilter" className="filter-label">
                                    Категория:
                                </label>
                                <select
                                    id="categoryFilter"
                                    value={selectedCategory}
                                    onChange={(e) => setSelectedCategory(e.target.value)}
                                    className="filter-select"
                                >
                                    <option value="all">Все категории</option>
                                    {categories.filter(cat => cat !== 'all').map(category => (
                                        <option key={category} value={category}>
                                            {getCategoryText(category)}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="filter-group">
                                <label htmlFor="sortBy" className="filter-label">
                                    Сортировка:
                                </label>
                                <select
                                    id="sortBy"
                                    value={sortBy}
                                    onChange={(e) => setSortBy(e.target.value)}
                                    className="filter-select"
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
                        <div className="empty-state">
                            <div className="empty-icon">💡</div>
                            <h3>Навыки не найдены</h3>
                            <p>
                                {searchTerm || selectedCategory !== 'all'
                                    ? 'Попробуйте изменить параметры поиска'
                                    : 'Создайте первый навык, чтобы начать'
                                }
                            </p>
                            <button
                                className="create-first-button"
                                onClick={() => handleOpenModal()}
                            >
                                Создать первый навык
                            </button>
                        </div>
                    ) : (
                        <>
                            <div className="results-info">
                                <p>
                                    Найдено <strong>{filteredSkills.length}</strong> навыков
                                    {searchTerm && ` по запросу "${searchTerm}"`}
                                    {selectedCategory !== 'all' && ` в категории "${getCategoryText(selectedCategory)}"`}
                                </p>
                            </div>

                            <div className="skills-grid">
                                {filteredSkills.map(skill => (
                                    <div key={skill.id} className="skill-card">
                                        <div className="skill-header">
                                            <div className="skill-icon">
                                                {getCategoryIcon(skill.category)}
                                            </div>
                                            <div className="skill-info">
                                                <h3 className="skill-name">{skill.name}</h3>
                                                <div className="skill-category">
                                                    <span className="category-badge">
                                                        {getCategoryText(skill.category)}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="skill-actions">
                                                <button
                                                    className="edit-button"
                                                    onClick={() => handleOpenModal(skill)}
                                                    title="Редактировать"
                                                >
                                                    ✏️
                                                </button>
                                                <button
                                                    className="delete-button"
                                                    onClick={() => handleDeleteSkill(skill.id, skill.name)}
                                                    title="Удалить"
                                                >
                                                    🗑️
                                                </button>
                                            </div>
                                        </div>

                                        <div className="skill-description">
                                            <p>{skill.description}</p>
                                        </div>

                                        <div className="skill-meta">
                                            <div className="meta-item">
                                                <span className="meta-label">Создан:</span>
                                                <span className="meta-value">
                                                    {skill.createdAt ? new Date(skill.createdAt).toLocaleDateString('ru-RU') : 'Нет данных'}
                                                </span>
                                            </div>
                                            <div className="meta-item">
                                                <span className="meta-label">Книг:</span>
                                                <span className="meta-value">
                                                    {skill.bookIds?.length || 0}
                                                </span>
                                            </div>
                                            <div className="meta-item">
                                                <span className="meta-label">Пользователей:</span>
                                                <span className="meta-value">
                                                    {skill.userCount || 0}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </>
                    )}

                    {/* Пагинация (если нужно) */}
                    {filteredSkills.length > 0 && (
                        <div className="pagination">
                            <button className="page-button" disabled>
                                ← Назад
                            </button>
                            <span className="page-info">Страница 1 из 1</span>
                            <button className="page-button" disabled>
                                Вперед →
                            </button>
                        </div>
                    )}
                </div>
            </main>

            <Footer />

            {/* Модальное окно создания/редактирования навыка */}
            {showModal && (
                <div className="modal-overlay">
                    <div className="modal">
                        <div className="modal-header">
                            <h2 className="modal-title">
                                {editingSkill ? '✏️ Редактировать навык' : '➕ Создать новый навык'}
                            </h2>
                            <button
                                className="close-button"
                                onClick={handleCloseModal}
                            >
                                ✕
                            </button>
                        </div>

                        <div className="modal-content">
                            {error && (
                                <div className="modal-error">
                                    ⚠️ {error}
                                </div>
                            )}

                            {success && (
                                <div className="modal-success">
                                    ✅ {success}
                                </div>
                            )}

                            <form onSubmit={handleSubmit} className="modal-form">
                                <div className="form-group">
                                    <label htmlFor="name" className="form-label">
                                        Название навыка *
                                    </label>
                                    <input
                                        type="text"
                                        id="name"
                                        name="name"
                                        value={skillForm.name}
                                        onChange={handleInputChange}
                                        className="form-input"
                                        placeholder="Например: JavaScript, Лидерство, Дизайн мышление"
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label htmlFor="category" className="form-label">
                                        Категория *
                                    </label>
                                    <select
                                        id="category"
                                        name="category"
                                        value={skillForm.category}
                                        onChange={handleInputChange}
                                        className="form-select"
                                        required
                                    >
                                        <option value="technical">💻 Технические</option>
                                        <option value="soft">🤝 Soft Skills</option>
                                        <option value="creative">🎨 Творческие</option>
                                        <option value="business">💰 Бизнес</option>
                                        <option value="science">🔬 Научные</option>
                                        <option value="personal">🌟 Личностный рост</option>
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label htmlFor="description" className="form-label">
                                        Описание навыка *
                                    </label>
                                    <textarea
                                        id="description"
                                        name="description"
                                        value={skillForm.description}
                                        onChange={handleInputChange}
                                        className="form-textarea"
                                        placeholder="Опишите, что дает этот навык, как его применять..."
                                        rows="4"
                                        required
                                    />
                                </div>

                                <div className="modal-actions">
                                    <button
                                        type="button"
                                        className="cancel-modal-button"
                                        onClick={handleCloseModal}
                                    >
                                        Отмена
                                    </button>
                                    <button
                                        type="submit"
                                        className="submit-modal-button"
                                    >
                                        {editingSkill ? 'Сохранить изменения' : 'Создать навык'}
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