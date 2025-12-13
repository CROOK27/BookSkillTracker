import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { userSkillApi, skillApi } from '../api/api';
import styles from '../styles/MySkillsPage.module.css';
import {
    Award,
    TrendingUp,
    Target,
    Book,
    Star,
    Search,
    Calendar,
    Trophy,
    Clock,
    Plus,
    Edit,
    Trash2
} from 'lucide-react';

export default function MySkillsPage({ user }) {
    const [skills, setSkills] = useState([]);
    const [allSkills, setAllSkills] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('all');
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

    const categories = [
        { id: 'all', name: 'Все категории', color: '#64748b' },
        { id: 'Technical', name: 'Технические', color: '#3b82f6' },
        { id: 'Soft', name: 'Soft Skills', color: '#10b981' },
        { id: 'Creative', name: 'Творческие', color: '#8b5cf6' },
        { id: 'Business', name: 'Бизнес', color: '#f59e0b' },
        { id: 'Personal', name: 'Саморазвитие', color: '#ec4899' }
    ];

    const navigate = useNavigate();
    const isAuthenticated = !!user;

    // Загрузка навыков пользователя
    const fetchUserSkills = async () => {
        try {
            console.log('Fetching user skills...');
            const response = await userSkillApi.getUserSkills();
            console.log('User skills API response:', response);

            if (response.success) {
                // Обрабатываем ответ от сервера
                let skillsData = [];

                if (response.data && Array.isArray(response.data)) {
                    // Если data - это массив
                    skillsData = response.data;
                } else if (response.data && response.data.Skills && Array.isArray(response.data.Skills)) {
                    // Если есть свойство Skills
                    skillsData = response.data.Skills;
                } else if (response.data && response.data.skills && Array.isArray(response.data.skills)) {
                    // Если есть свойство skills
                    skillsData = response.data.skills;
                } else if (response.data && typeof response.data === 'object') {
                    // Ищем любой массив в объекте
                    for (const key in response.data) {
                        if (Array.isArray(response.data[key])) {
                            skillsData = response.data[key];
                            break;
                        }
                    }
                }

                console.log('Extracted user skills data:', skillsData);
                return skillsData || [];
            }
            console.warn('User skills response not successful:', response);
            return [];
        } catch (error) {
            console.error('Error fetching user skills:', error);
            return [];
        }
    };

    // Загрузка всех доступных навыков
    const fetchAllSkills = async () => {
        try {
            console.log('Fetching all skills...');
            const response = await skillApi.getAllSkills();
            console.log('All skills API response:', response);

            if (response.success) {
                let allSkillsData = [];

                if (Array.isArray(response.data)) {
                    allSkillsData = response.data;
                } else if (response.data && Array.isArray(response.data.skills)) {
                    allSkillsData = response.data.skills;
                } else if (response.data && Array.isArray(response.data.Skills)) {
                    allSkillsData = response.data.Skills;
                } else if (response.data && typeof response.data === 'object') {
                    // Ищем любой массив в объекте
                    for (const key in response.data) {
                        if (Array.isArray(response.data[key])) {
                            allSkillsData = response.data[key];
                            break;
                        }
                    }
                }

                console.log('Extracted all skills data:', allSkillsData);
                return allSkillsData || [];
            }
            return [];
        } catch (error) {
            console.error('Error fetching all skills:', error);
            return [];
        }
    };

    // Загрузка всех данных
    useEffect(() => {
        if (!isAuthenticated) {
            navigate('/login');
            return;
        }

        const loadData = async () => {
            try {
                setLoading(true);

                // Загружаем все данные
                const [userSkillsData, allSkillsData] = await Promise.all([
                    fetchUserSkills(),
                    fetchAllSkills()
                ]);

                console.log('All loaded data:', {
                    userSkillsData,
                    allSkillsData
                });

                // Обогащаем данные навыков пользователя
                const enrichedSkills = userSkillsData.map(userSkill => {
                    console.log('Processing user skill:', userSkill);

                    // Находим полную информацию о навыке
                    const skillInfo = allSkillsData.find(s => {
                        const skillId = s.Id || s.id || s.SkillId || s.skillId;
                        const userSkillId = userSkill.SkillId || userSkill.skillId || userSkill.Id || userSkill.id;
                        return skillId === userSkillId;
                    });

                    console.log('Found skill info:', skillInfo);

                    return {
                        id: userSkill.Id || userSkill.id || userSkill.SkillId || userSkill.skillId,
                        skillId: userSkill.SkillId || userSkill.skillId || userSkill.Id || userSkill.id,
                        name: skillInfo?.Name || skillInfo?.name || userSkill.Name || userSkill.name || 'Неизвестный навык',
                        category: skillInfo?.Category || skillInfo?.category || userSkill.Category || userSkill.category || 'Other',
                        confidenceLevel: userSkill.ConfidenceLevel || userSkill.confidenceLevel || userSkill.Confidence || userSkill.confidence || 5,
                        acquiredDate: userSkill.AcquiredDate || userSkill.acquiredDate || new Date().toISOString().split('T')[0],
                        description: skillInfo?.Description || skillInfo?.description || userSkill.Description || userSkill.description || '',
                        notes: userSkill.Notes || userSkill.notes || '',
                        bookCount: userSkill.BookCount || userSkill.bookCount || userSkill.booksCount || 0,
                        userId: userSkill.UserId || userSkill.userId
                    };
                });

                console.log('Enriched skills:', enrichedSkills);
                setSkills(enrichedSkills);
                setAllSkills(allSkillsData);

                // Рассчитываем статистику локально
                calculateLocalStats(enrichedSkills);

            } catch (error) {
                console.error('Error loading data:', error);
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, [isAuthenticated, navigate]);

    // Локальный расчет статистики
    const calculateLocalStats = (skillsData) => {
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
        const avgConfidence = skillsData.length > 0 ?
            Math.round(skillsData.reduce((sum, skill) => sum + (skill.confidenceLevel || 0), 0) / totalSkills) : 0;

        const topSkill = skillsData.length > 0 ?
            skillsData.reduce((max, skill) =>
                (skill.confidenceLevel || 0) > (max.confidenceLevel || 0) ? skill : max,
                skillsData[0]
            ) : null;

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

    // Фильтрация навыков
    const filteredSkills = skills.filter(skill => {
        const matchesSearch = searchQuery === '' ||
            (skill.name && skill.name.toLowerCase().includes(searchQuery.toLowerCase()));

        const matchesCategory = selectedCategory === 'all' ||
            skill.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    // Добавление навыка
    const handleAddSkill = async () => {
        if (!newSkill.skillId) {
            alert('Пожалуйста, выберите навык');
            return;
        }

        try {
            console.log('Adding new skill:', newSkill);

            // Создаем объект для отправки на сервер
            const skillData = {
                SkillId: newSkill.skillId,
                ConfidenceLevel: newSkill.confidenceLevel,
                AcquiredDate: newSkill.acquiredDate,
                Notes: newSkill.notes || ''
            };

            console.log('Sending skill data:', skillData);

            const response = await userSkillApi.addUserSkill(skillData);
            console.log('Add skill response:', response);

            if (response.success) {
                // Перезагружаем данные
                const userSkillsData = await fetchUserSkills();

                // Обогащаем новые данные
                const enrichedSkills = userSkillsData.map(userSkill => {
                    const skillInfo = allSkills.find(s =>
                        s.Id === userSkill.SkillId ||
                        s.id === userSkill.SkillId ||
                        s.Id === userSkill.skillId
                    );

                    return {
                        id: userSkill.Id || userSkill.id,
                        skillId: userSkill.SkillId || userSkill.skillId,
                        name: skillInfo?.Name || skillInfo?.name || userSkill.Name || userSkill.name || 'Неизвестный навык',
                        category: skillInfo?.Category || skillInfo?.category || userSkill.Category || userSkill.category || 'Other',
                        confidenceLevel: userSkill.ConfidenceLevel || userSkill.confidenceLevel || 5,
                        acquiredDate: userSkill.AcquiredDate || userSkill.acquiredDate || new Date().toISOString().split('T')[0],
                        description: skillInfo?.Description || skillInfo?.description || userSkill.Description || userSkill.description || '',
                        notes: userSkill.Notes || userSkill.notes || '',
                        bookCount: userSkill.BookCount || userSkill.bookCount || 0
                    };
                });

                setSkills(enrichedSkills);
                calculateLocalStats(enrichedSkills);

                setShowAddSkillModal(false);
                setNewSkill({
                    skillId: '',
                    confidenceLevel: 5,
                    acquiredDate: new Date().toISOString().split('T')[0],
                    notes: ''
                });
                alert('Навык успешно добавлен!');
            } else {
                alert('Ошибка при добавлении навыка: ' + (response.error || 'Неизвестная ошибка'));
            }
        } catch (error) {
            console.error('Error adding skill:', error);
            alert('Ошибка при добавлении навыка: ' + error.message);
        }
    };

    // Обновление навыка
    const handleUpdateSkill = async () => {
        if (!editingSkill) return;

        try {
            console.log('Updating skill:', editingSkill);

            const updateData = {
                ConfidenceLevel: editingSkill.confidenceLevel,
                Notes: editingSkill.notes || ''
            };

            const response = await userSkillApi.updateUserSkill(editingSkill.id, updateData);
            console.log('Update skill response:', response);

            if (response.success) {
                // Обновляем локальное состояние
                const updatedSkills = skills.map(skill =>
                    skill.id === editingSkill.id ? editingSkill : skill
                );

                setSkills(updatedSkills);
                calculateLocalStats(updatedSkills);

                setShowEditSkillModal(false);
                setEditingSkill(null);
                alert('Навык успешно обновлен!');
            } else {
                alert('Ошибка при обновлении навыка: ' + (response.error || 'Неизвестная ошибка'));
            }
        } catch (error) {
            console.error('Error updating skill:', error);
            alert('Ошибка при обновлении навыка: ' + error.message);
        }
    };

    // Удаление навыка
    const handleDeleteSkill = async (skillId) => {
        if (!window.confirm('Вы уверены, что хотите удалить этот навык?')) {
            return;
        }

        try {
            console.log('Deleting skill:', skillId);
            const response = await userSkillApi.deleteUserSkill(skillId);
            console.log('Delete skill response:', response);

            if (response.success) {
                // Удаляем из локального состояния
                const updatedSkills = skills.filter(skill => skill.id !== skillId);
                setSkills(updatedSkills);
                calculateLocalStats(updatedSkills);

                alert('Навык успешно удален!');
            } else {
                alert('Ошибка при удалении навыка: ' + (response.error || 'Неизвестная ошибка'));
            }
        } catch (error) {
            console.error('Error deleting skill:', error);
            alert('Ошибка при удалении навыка: ' + error.message);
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
            case 'Soft': return '🤝';
            case 'Creative': return '🎨';
            case 'Business': return '💼';
            case 'Personal': return '📈';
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
                                        {stats.topSkill?.name ?
                                            (stats.topSkill.name.length > 15
                                                ? stats.topSkill.name.substring(0, 15) + '...'
                                                : stats.topSkill.name)
                                            : '—'}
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
                                        Навыки ({filteredSkills.length})
                                    </h2>
                                </div>

                                <div className={styles.skillsGrid}>
                                    {filteredSkills.map(skill => (
                                        <div key={skill.id} className={styles.skillCard}>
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
                                                <h3 className={styles.skillName}>
                                                    {skill.name || 'Без названия'}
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
                                                        {skill.confidenceLevel || 0}/10
                                                    </span>
                                                </div>

                                                <div className={styles.confidenceBar}>
                                                    <div
                                                        className={styles.confidenceFill}
                                                        style={{
                                                            width: `${(skill.confidenceLevel || 0) * 10}%`,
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
                                                        {skill.acquiredDate ?
                                                            new Date(skill.acquiredDate).toLocaleDateString('ru-RU') :
                                                            'Дата не указана'}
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
                                                    <span>{skill.confidenceLevel || 0}/10</span>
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
                                <h3 className={styles.emptyTitle}>
                                    {searchQuery || selectedCategory !== 'all' ? 'Навыки не найдены' : 'Навыки не добавлены'}
                                </h3>
                                <p className={styles.emptyText}>
                                    {searchQuery || selectedCategory !== 'all'
                                        ? 'Попробуйте изменить поисковый запрос или выберите другую категорию'
                                        : 'У вас пока нет навыков. Начните добавлять навыки!'}
                                </p>
                                <button
                                    className={styles.primaryButton}
                                    onClick={() => setShowAddSkillModal(true)}
                                >
                                    <Plus size={18} />
                                    Добавить навык
                                </button>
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
                                            <option key={skill.Id || skill.id} value={skill.Id || skill.id}>
                                                {skill.Name || skill.name} ({getCategoryName(skill.Category || skill.category)})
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
                                        value={editingSkill.confidenceLevel || 0}
                                        onChange={(e) => setEditingSkill({
                                            ...editingSkill,
                                            confidenceLevel: parseInt(e.target.value)
                                        })}
                                        className={styles.formRange}
                                    />
                                    <div className={styles.rangeValue}>{editingSkill.confidenceLevel || 0}/10</div>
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