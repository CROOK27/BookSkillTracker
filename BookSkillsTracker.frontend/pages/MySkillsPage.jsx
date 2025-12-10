import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { userSkillApi, skillApi } from '../api/api';
import styles from '../styles/MySkillsPage.module.css';
import {
    Award,
    TrendingUp,
    Target,
    Book,
    Star,
    Filter,
    Search,
    ChevronRight,
    Calendar,
    BarChart3,
    Trophy,
    TrendingDown,
    Circle,
    Clock,
    Sparkles,
    Plus,
    Edit,
    Trash2
} from 'lucide-react';

export default function MySkillsPage({ user, onLogout }) {
    const [skills, setSkills] = useState([]);
    const [allSkills, setAllSkills] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [sortBy, setSortBy] = useState('confidence');
    const [stats, setStats] = useState({
        totalSkills: 0,
        avgConfidence: 0,
        topSkill: null,
        recentSkills: 0,
        categoryDistribution: {}
    });
    const [showAddSkillModal, setShowAddSkillModal] = useState(false);
    const [showEditSkillModal, setShowEditSkillModal] = useState(false);
    const [editingSkill, setEditingSkill] = useState(null);
    const [newSkill, setNewSkill] = useState({
        skillId: '',
        confidenceLevel: 5,
        acquiredDate: new Date().toISOString().split('T')[0],
        notes: ''
    });

    // Полные категории согласно API
    const categories = [
        { id: 'all', name: 'Все категории', color: '#64748b' },
        { id: 'Technical', name: 'Технические', color: '#3b82f6' },
        { id: 'SoftSkills', name: 'Soft Skills', color: '#10b981' },
        { id: 'Creative', name: 'Творческие', color: '#8b5cf6' },
        { id: 'Business', name: 'Бизнес', color: '#f59e0b' },
        { id: 'PersonalDevelopment', name: 'Саморазвитие', color: '#ec4899' }
    ];

    const navigate = useNavigate();
    const isAuthenticated = !!user;

    // Получение данных о навыках пользователя
    const fetchUserSkills = async () => {
        try {
            const response = await userSkillApi.getUserSkills({
                search: searchQuery || undefined,
                category: selectedCategory !== 'all' ? selectedCategory : undefined
            });

            if (response.success) {
                return response.data?.skills || response.data || [];
            }
            return [];
        } catch (error) {
            console.error('Error fetching user skills:', error);
            return [];
        }
    };

    // Получение всех доступных навыков
    const fetchAllSkills = async () => {
        try {
            const response = await skillApi.getAllSkills();
            if (response.success) {
                return response.data?.skills || response.data || [];
            }
            return [];
        } catch (error) {
            console.error('Error fetching all skills:', error);
            return [];
        }
    };

    // Получение статистики
    const fetchStatistics = async () => {
        try {
            const response = await userSkillApi.getStatistics();
            if (response.success) {
                return response.data;
            }
            return null;
        } catch (error) {
            console.error('Error fetching statistics:', error);
            return null;
        }
    };

    useEffect(() => {
        if (!isAuthenticated) {
            navigate('/login');
            return;
        }

        const loadData = async () => {
            try {
                setLoading(true);

                // Параллельная загрузка данных
                const [userSkills, allSkillsData, statistics] = await Promise.all([
                    fetchUserSkills(),
                    fetchAllSkills(),
                    fetchStatistics()
                ]);

                // Обогащение данных
                const enrichedSkills = userSkills.map(userSkill => {
                    const skillInfo = allSkillsData.find(s => s.id === userSkill.skillId);
                    return {
                        id: userSkill.id,
                        skillId: userSkill.skillId,
                        name: skillInfo?.name || userSkill.name || 'Неизвестный навык',
                        category: skillInfo?.category || userSkill.category || 'Other',
                        confidenceLevel: userSkill.confidenceLevel || 1,
                        acquiredDate: userSkill.acquiredDate || new Date().toISOString().split('T')[0],
                        description: skillInfo?.description || userSkill.description || '',
                        notes: userSkill.notes || '',
                        bookCount: userSkill.bookCount || 0
                    };
                });

                setSkills(enrichedSkills);
                setAllSkills(allSkillsData);

                // Установка статистики
                if (statistics) {
                    setStats({
                        totalSkills: statistics.totalSkills || 0,
                        avgConfidence: statistics.averageConfidence || 0,
                        topSkill: statistics.topSkill || null,
                        recentSkills: statistics.recentSkills || 0,
                        categoryDistribution: statistics.categoryDistribution || {}
                    });
                } else {
                    // Локальный расчет статистики
                    calculateStats(enrichedSkills);
                }
            } catch (error) {
                console.error('Error loading data:', error);
                alert('Ошибка при загрузке данных. Пожалуйста, попробуйте позже.');
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, [isAuthenticated, navigate, searchQuery, selectedCategory]);

    const calculateStats = (skillsData) => {
        if (!skillsData || skillsData.length === 0) {
            setStats({
                totalSkills: 0,
                avgConfidence: 0,
                topSkill: null,
                recentSkills: 0,
                categoryDistribution: {}
            });
            return;
        }

        const totalSkills = skillsData.length;
        const avgConfidence = Math.round(
            skillsData.reduce((sum, skill) => sum + (skill.confidenceLevel || 0), 0) / totalSkills
        );

        const topSkill = skillsData.reduce((max, skill) =>
            (skill.confidenceLevel || 0) > (max.confidenceLevel || 0) ? skill : max, skillsData[0]
        );

        const oneMonthAgo = new Date();
        oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
        const recentSkills = skillsData.filter(skill => {
            if (!skill.acquiredDate) return false;
            return new Date(skill.acquiredDate) > oneMonthAgo;
        }).length;

        // Распределение по категориям
        const categoryDistribution = {};
        skillsData.forEach(skill => {
            const category = skill.category || 'Other';
            categoryDistribution[category] = (categoryDistribution[category] || 0) + 1;
        });

        setStats({
            totalSkills,
            avgConfidence,
            topSkill,
            recentSkills,
            categoryDistribution
        });
    };

    // Фильтрация и сортировка навыков
    const filteredSkills = [...skills].sort((a, b) => {
        switch (sortBy) {
            case 'confidence':
                return (b.confidenceLevel || 0) - (a.confidenceLevel || 0);
            case 'name':
                return (a.name || '').localeCompare(b.name || '');
            case 'date':
                return new Date(b.acquiredDate || 0) - new Date(a.acquiredDate || 0);
            default:
                return 0;
        }
    });

    // Функции для работы с навыками
    const handleAddSkill = async () => {
        try {
            const response = await userSkillApi.addUserSkill(newSkill);
            if (response.success) {
                // Обновить список навыков
                const updatedSkills = await fetchUserSkills();
                setSkills(updatedSkills.map(userSkill => {
                    const skillInfo = allSkills.find(s => s.id === userSkill.skillId);
                    return {
                        id: userSkill.id,
                        skillId: userSkill.skillId,
                        name: skillInfo?.name || userSkill.name || 'Неизвестный навык',
                        category: skillInfo?.category || userSkill.category || 'Other',
                        confidenceLevel: userSkill.confidenceLevel || 1,
                        acquiredDate: userSkill.acquiredDate || new Date().toISOString().split('T')[0],
                        description: skillInfo?.description || userSkill.description || '',
                        notes: userSkill.notes || '',
                        bookCount: userSkill.bookCount || 0
                    };
                }));

                setShowAddSkillModal(false);
                setNewSkill({
                    skillId: '',
                    confidenceLevel: 5,
                    acquiredDate: new Date().toISOString().split('T')[0],
                    notes: ''
                });
                alert('Навык успешно добавлен!');
            } else {
                alert('Ошибка при добавлении навыка: ' + response.message);
            }
        } catch (error) {
            console.error('Error adding skill:', error);
            alert('Ошибка при добавлении навыка');
        }
    };

    const handleUpdateSkill = async () => {
        try {
            const response = await userSkillApi.updateUserSkill(editingSkill.id, {
                confidenceLevel: editingSkill.confidenceLevel,
                notes: editingSkill.notes
            });

            if (response.success) {
                // Обновить локальное состояние
                setSkills(skills.map(skill =>
                    skill.id === editingSkill.id ? editingSkill : skill
                ));
                setShowEditSkillModal(false);
                setEditingSkill(null);
                alert('Навык успешно обновлен!');
            } else {
                alert('Ошибка при обновлении навыка: ' + response.message);
            }
        } catch (error) {
            console.error('Error updating skill:', error);
            alert('Ошибка при обновлении навыка');
        }
    };

    const handleDeleteSkill = async (skillId) => {
        if (window.confirm('Вы уверены, что хотите удалить этот навык?')) {
            try {
                const response = await userSkillApi.deleteUserSkill(skillId);
                if (response.success) {
                    // Удалить из локального состояния
                    setSkills(skills.filter(skill => skill.id !== skillId));
                    alert('Навык успешно удален!');
                } else {
                    alert('Ошибка при удалении навыка: ' + response.message);
                }
            } catch (error) {
                console.error('Error deleting skill:', error);
                alert('Ошибка при удалении навыка');
            }
        }
    };

    // Вспомогательные функции
    const getCategoryColor = (category) => {
        const categoryObj = categories.find(c => c.id === category);
        return categoryObj ? categoryObj.color : '#64748b';
    };

    const getCategoryIcon = (category) => {
        switch (category) {
            case 'Technical': return '💻';
            case 'SoftSkills': return '🤝';
            case 'Creative': return '🎨';
            case 'Business': return '💼';
            case 'PersonalDevelopment': return '📈';
            default: return '📝';
        }
    };

    const getCategoryName = (category) => {
        const categoryObj = categories.find(c => c.id === category);
        return categoryObj ? categoryObj.name : category;
    };

    const getConfidenceLabel = (level) => {
        const lvl = level || 0;
        if (lvl >= 9) return 'Эксперт';
        if (lvl >= 7) return 'Продвинутый';
        if (lvl >= 5) return 'Средний';
        if (lvl >= 3) return 'Начальный';
        return 'Новичок';
    };

    const getConfidenceColor = (level) => {
        const lvl = level || 0;
        if (lvl >= 9) return '#10b981';
        if (lvl >= 7) return '#3b82f6';
        if (lvl >= 5) return '#f59e0b';
        if (lvl >= 3) return '#f97316';
        return '#ef4444';
    };

    const handleSkillClick = (skillId) => {
        navigate(`/skills/${skillId}`);
    };

    if (!isAuthenticated) {
        return null;
    }

    if (loading) {
        return (
            <div className={styles.loadingContainer}>
                <div className={styles.spinner}></div>
                <p>Загрузка навыков...</p>
            </div>
        );
    }

    return (
        <div className={styles.page}>
            <main className={styles.main}>
                <div className={styles.container}>
                    {/* Заголовок и статистика */}
                    <div className={styles.headerSection}>
                        <div className={styles.headerContent}>
                            <h1 className={styles.title}>
                                <Award className={styles.titleIcon} />
                                Мои навыки
                            </h1>
                            <p className={styles.subtitle}>
                                Навыки, полученные из прочитанных книг
                            </p>
                        </div>

                        {/* Статистика */}
                        <div className={styles.statsGrid}>
                            <div className={styles.statCard}>
                                <div className={styles.statIcon}>
                                    <Trophy size={24} />
                                </div>
                                <div className={styles.statContent}>
                                    <span className={styles.statValue}>{stats.totalSkills}</span>
                                    <span className={styles.statLabel}>Всего навыков</span>
                                </div>
                            </div>

                            <div className={styles.statCard}>
                                <div className={styles.statIcon}>
                                    <TrendingUp size={24} />
                                </div>
                                <div className={styles.statContent}>
                                    <span className={styles.statValue}>{stats.avgConfidence}/10</span>
                                    <span className={styles.statLabel}>Средняя уверенность</span>
                                </div>
                            </div>

                            <div className={styles.statCard}>
                                <div className={styles.statIcon}>
                                    <Target size={24} />
                                </div>
                                <div className={styles.statContent}>
                                    <span className={styles.statValue}>
                                        {stats.topSkill ? (stats.topSkill.name || '—').substring(0, 15) : '—'}
                                    </span>
                                    <span className={styles.statLabel}>Лучший навык</span>
                                </div>
                            </div>

                            <div className={styles.statCard}>
                                <div className={styles.statIcon}>
                                    <Clock size={24} />
                                </div>
                                <div className={styles.statContent}>
                                    <span className={styles.statValue}>+{stats.recentSkills}</span>
                                    <span className={styles.statLabel}>За месяц</span>
                                </div>
                            </div>
                        </div>

                        {/* Кнопка добавления навыка */}
                        <button
                            className={styles.addSkillButton}
                            onClick={() => setShowAddSkillModal(true)}
                        >
                            <Plus size={20} />
                            Добавить навык
                        </button>
                    </div>

                    {/* Поиск и фильтры */}
                    <div className={styles.controlsSection}>
                        <div className={styles.searchContainer}>
                            <div className={styles.searchInputWrapper}>
                                <Search className={styles.searchIcon} size={20} />
                                <input
                                    type="text"
                                    placeholder="Поиск навыков..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className={styles.searchInput}
                                />
                            </div>

                            <div className={styles.sortContainer}>
                                <Filter size={18} />
                                <select
                                    value={sortBy}
                                    onChange={(e) => setSortBy(e.target.value)}
                                    className={styles.sortSelect}
                                >
                                    <option value="confidence">По уверенности</option>
                                    <option value="name">По названию</option>
                                    <option value="date">По дате получения</option>
                                </select>
                            </div>
                        </div>

                        {/* Категории */}
                        <div className={styles.categories}>
                            {categories.map(category => (
                                <button
                                    key={category.id}
                                    className={`${styles.categoryButton} ${selectedCategory === category.id ? styles.active : ''}`}
                                    onClick={() => setSelectedCategory(category.id)}
                                    style={{
                                        backgroundColor: selectedCategory === category.id ? category.color : 'transparent',
                                        borderColor: category.color,
                                        color: selectedCategory === category.id ? 'white' : category.color
                                    }}
                                >
                                    <span className={styles.categoryIcon}>
                                        {getCategoryIcon(category.id)}
                                    </span>
                                    {category.name}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Список навыков */}
                    <div className={styles.skillsSection}>
                        {filteredSkills.length > 0 ? (
                            <>
                                <div className={styles.skillsHeader}>
                                    <h2 className={styles.skillsTitle}>
                                        Найдено навыков: {filteredSkills.length}
                                    </h2>
                                </div>

                                <div className={styles.skillsGrid}>
                                    {filteredSkills.map(skill => (
                                        <div
                                            key={skill.id}
                                            className={styles.skillCard}
                                        >
                                            <div className={styles.skillHeader}>
                                                <div
                                                    className={styles.skillCategory}
                                                    style={{
                                                        backgroundColor: getCategoryColor(skill.category),
                                                        color: 'white'
                                                    }}
                                                >
                                                    <span className={styles.categoryIconSmall}>
                                                        {getCategoryIcon(skill.category)}
                                                    </span>
                                                    {getCategoryName(skill.category)}
                                                </div>

                                                <div className={styles.skillActions}>
                                                    <button
                                                        className={styles.actionIcon}
                                                        onClick={() => {
                                                            setEditingSkill(skill);
                                                            setShowEditSkillModal(true);
                                                        }}
                                                        title="Редактировать"
                                                    >
                                                        <Edit size={16} />
                                                    </button>
                                                    <button
                                                        className={styles.actionIcon}
                                                        onClick={() => handleDeleteSkill(skill.id)}
                                                        title="Удалить"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            </div>

                                            <div className={styles.skillMain}>
                                                <h3
                                                    className={styles.skillName}
                                                    onClick={() => handleSkillClick(skill.skillId)}
                                                    style={{ cursor: 'pointer' }}
                                                >
                                                    {skill.name}
                                                </h3>
                                                {skill.description && (
                                                    <p className={styles.skillDescription}>
                                                        {skill.description}
                                                    </p>
                                                )}
                                            </div>

                                            {/* Прогресс уверенности */}
                                            <div className={styles.confidenceSection}>
                                                <div className={styles.confidenceHeader}>
                                                    <span className={styles.confidenceLabel}>
                                                        Уверенность: {getConfidenceLabel(skill.confidenceLevel)}
                                                    </span>
                                                    <span
                                                        className={styles.confidenceValue}
                                                        style={{ color: getConfidenceColor(skill.confidenceLevel) }}
                                                    >
                                                        {skill.confidenceLevel}/10
                                                    </span>
                                                </div>

                                                <div className={styles.confidenceBar}>
                                                    <div
                                                        className={styles.confidenceFill}
                                                        style={{
                                                            width: `${skill.confidenceLevel * 10}%`,
                                                            backgroundColor: getConfidenceColor(skill.confidenceLevel)
                                                        }}
                                                    ></div>
                                                </div>
                                            </div>

                                            {/* Мета-информация */}
                                            <div className={styles.skillMeta}>
                                                <div className={styles.metaItem}>
                                                    <Calendar size={14} />
                                                    <span>
                                                        Получен: {new Date(skill.acquiredDate).toLocaleDateString('ru-RU')}
                                                    </span>
                                                </div>

                                                {skill.bookCount > 0 && (
                                                    <div className={styles.metaItem}>
                                                        <Book size={14} />
                                                        <span>{skill.bookCount} книга(и)</span>
                                                    </div>
                                                )}

                                                <div className={styles.metaItem}>
                                                    <Star size={14} />
                                                    <span>Уровень: {skill.confidenceLevel}/10</span>
                                                </div>
                                            </div>

                                            {/* Заметки */}
                                            {skill.notes && (
                                                <div className={styles.notesSection}>
                                                    <p className={styles.notesText}>{skill.notes}</p>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </>
                        ) : (
                            <div className={styles.emptyState}>
                                <Award size={64} className={styles.emptyIcon} />
                                <h3 className={styles.emptyTitle}>Навыки не найдены</h3>
                                <p className={styles.emptyText}>
                                    {searchQuery || selectedCategory !== 'all'
                                        ? 'Попробуйте изменить поисковый запрос или фильтры'
                                        : 'У вас пока нет навыков. Начните читать книги и получать навыки!'}
                                </p>
                                <div className={styles.emptyActions}>
                                    <button
                                        className={styles.primaryButton}
                                        onClick={() => setShowAddSkillModal(true)}
                                    >
                                        <Plus size={18} />
                                        Добавить навык
                                    </button>
                                    <button
                                        className={styles.secondaryButton}
                                        onClick={() => navigate('/books')}
                                    >
                                        <Book size={18} />
                                        Исследовать книги
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Модальное окно добавления навыка */}
                    {showAddSkillModal && (
                        <div className={styles.modalOverlay}>
                            <div className={styles.modal}>
                                <h3>Добавить новый навык</h3>

                                <div className={styles.formGroup}>
                                    <label>Навык</label>
                                    <select
                                        value={newSkill.skillId}
                                        onChange={(e) => setNewSkill({ ...newSkill, skillId: e.target.value })}
                                        className={styles.formSelect}
                                    >
                                        <option value="">Выберите навык</option>
                                        {allSkills.map(skill => (
                                            <option key={skill.id} value={skill.id}>
                                                {skill.name} ({getCategoryName(skill.category)})
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className={styles.formGroup}>
                                    <label>Уверенность (1-10)</label>
                                    <input
                                        type="range"
                                        min="1"
                                        max="10"
                                        value={newSkill.confidenceLevel}
                                        onChange={(e) => setNewSkill({ ...newSkill, confidenceLevel: parseInt(e.target.value) })}
                                        className={styles.formRange}
                                    />
                                    <div className={styles.rangeValue}>{newSkill.confidenceLevel}/10</div>
                                </div>

                                <div className={styles.formGroup}>
                                    <label>Дата получения</label>
                                    <input
                                        type="date"
                                        value={newSkill.acquiredDate}
                                        onChange={(e) => setNewSkill({ ...newSkill, acquiredDate: e.target.value })}
                                        className={styles.formInput}
                                    />
                                </div>

                                <div className={styles.formGroup}>
                                    <label>Заметки</label>
                                    <textarea
                                        value={newSkill.notes}
                                        onChange={(e) => setNewSkill({ ...newSkill, notes: e.target.value })}
                                        className={styles.formTextarea}
                                        rows="3"
                                        placeholder="Дополнительные заметки о навыке..."
                                    />
                                </div>

                                <div className={styles.modalActions}>
                                    <button
                                        className={styles.cancelButton}
                                        onClick={() => setShowAddSkillModal(false)}
                                    >
                                        Отмена
                                    </button>
                                    <button
                                        className={styles.submitButton}
                                        onClick={handleAddSkill}
                                        disabled={!newSkill.skillId}
                                    >
                                        Добавить
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Модальное окно редактирования навыка */}
                    {showEditSkillModal && editingSkill && (
                        <div className={styles.modalOverlay}>
                            <div className={styles.modal}>
                                <h3>Редактировать навык: {editingSkill.name}</h3>

                                <div className={styles.formGroup}>
                                    <label>Уверенность (1-10)</label>
                                    <input
                                        type="range"
                                        min="1"
                                        max="10"
                                        value={editingSkill.confidenceLevel}
                                        onChange={(e) => setEditingSkill({
                                            ...editingSkill,
                                            confidenceLevel: parseInt(e.target.value)
                                        })}
                                        className={styles.formRange}
                                    />
                                    <div className={styles.rangeValue}>{editingSkill.confidenceLevel}/10</div>
                                </div>

                                <div className={styles.formGroup}>
                                    <label>Заметки</label>
                                    <textarea
                                        value={editingSkill.notes || ''}
                                        onChange={(e) => setEditingSkill({
                                            ...editingSkill,
                                            notes: e.target.value
                                        })}
                                        className={styles.formTextarea}
                                        rows="3"
                                        placeholder="Дополнительные заметки о навыке..."
                                    />
                                </div>

                                <div className={styles.modalActions}>
                                    <button
                                        className={styles.cancelButton}
                                        onClick={() => {
                                            setShowEditSkillModal(false);
                                            setEditingSkill(null);
                                        }}
                                    >
                                        Отмена
                                    </button>
                                    <button
                                        className={styles.submitButton}
                                        onClick={handleUpdateSkill}
                                    >
                                        Сохранить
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