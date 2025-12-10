import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import styles from '../styles/CreateSkillPage.module.css';
import { skillApi } from '../api/api';
import { Tag, Hash, FileText, AlertCircle, Check, ArrowLeft, Sparkles } from 'lucide-react';

export default function CreateSkillPage({ user, onLogout }) {
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        category: 'Technical'
    });
    
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });
    const [characterCount, setCharacterCount] = useState(0);

    const navigate = useNavigate();

    // Проверяем, является ли пользователь админом
    React.useEffect(() => {
        if (user?.role?.toLowerCase() !== 'admin') {
            navigate('/admin/dashboard');
        }
    }, [user, navigate]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        
        if (name === 'description') {
            setCharacterCount(value.length);
        }
        
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
        
        setMessage({ type: '', text: '' });
    };

    const handleCategoryChange = (category) => {
        setFormData(prev => ({
            ...prev,
            category
        }));
    };

    const getCategoryInfo = (category) => {
        switch(category) {
            case 'Technical':
                return {
                    title: '💻 Технические навыки',
                    description: 'Программирование, инструменты разработки, технологии',
                    examples: ['JavaScript', 'React', 'TypeScript', 'Git', 'Docker'],
                    color: '#3b82f6',
                    bgColor: '#dbeafe'
                };
            case 'Soft':
                return {
                    title: '🤝 Soft Skills',
                    description: 'Навыки общения, управления, личностного роста',
                    examples: ['Коммуникация', 'Лидерство', 'Тайм-менеджмент', 'Критическое мышление'],
                    color: '#10b981',
                    bgColor: '#d1fae5'
                };
            case 'Creative':
                return {
                    title: '🎨 Творческие навыки',
                    description: 'Дизайн, креативность, искусство',
                    examples: ['UI/UX дизайн', 'Копирайтинг', 'Визуализация данных', 'Сторителлинг'],
                    color: '#8b5cf6',
                    bgColor: '#ede9fe'
                };
            default:
                return {
                    title: '📝 Навыки',
                    description: '',
                    examples: [],
                    color: '#64748b',
                    bgColor: '#f1f5f9'
                };
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage({ type: '', text: '' });

        try {
            const skillData = {
                name: formData.name.trim(),
                description: formData.description.trim() || undefined,
                category: formData.category
            };

            // Валидация
            if (!skillData.name) {
                throw new Error('Введите название навыка');
            }

            if (skillData.name.length > 100) {
                throw new Error('Название навыка должно быть не более 100 символов');
            }

            if (skillData.description && skillData.description.length > 500) {
                throw new Error('Описание должно быть не более 500 символов');
            }

            const response = await skillApi.createSkill(skillData);

            if (response.success) {
                setMessage({
                    type: 'success',
                    text: 'Навык успешно создан!'
                });

                // Очистка формы
                setFormData({
                    name: '',
                    description: '',
                    category: 'Technical'
                });
                setCharacterCount(0);

                // Перенаправление через 2 секунды
                setTimeout(() => {
                    navigate('/admin/skills');
                }, 2000);
            } else {
                setMessage({
                    type: 'error',
                    text: response.error || 'Ошибка при создании навыка'
                });
            }
        } catch (error) {
            console.error('Ошибка при создании навыка:', error);
            setMessage({
                type: 'error',
                text: error.message || 'Произошла ошибка при создании навыка'
            });
        } finally {
            setLoading(false);
        }
    };

    const isFormValid = () => {
        return formData.name.trim() !== '' && 
               formData.name.trim().length <= 100 &&
               (!formData.description || formData.description.length <= 500);
    };

    const currentCategoryInfo = getCategoryInfo(formData.category);

    return (
        <div className={styles.page}>
            <main className={styles.main}>
                <div className={styles.container}>
                    <div className={styles.header}>
                        <button 
                            className={styles.backButton}
                            onClick={() => navigate('/admin/skills')}
                        >
                            <ArrowLeft size={20} />
                            Назад к навыкам
                        </button>
                        
                        <h1 className={styles.title}>
                            <Tag className={styles.titleIcon} />
                            Создание нового навыка
                        </h1>
                        
                        <p className={styles.subtitle}>
                            Добавьте новый навык, который можно будет привязать к книгам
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
                            {/* Левая колонка - форма */}
                            <div className={styles.formColumn}>
                                <div className={styles.section}>
                                    <h2 className={styles.sectionTitle}>
                                        <Hash size={20} />
                                        Основная информация
                                    </h2>

                                    <div className={styles.inputGroup}>
                                        <label className={styles.label}>
                                            <span className={styles.required}>*</span>
                                            Название навыка
                                        </label>
                                        <div className={styles.inputWithIcon}>
                                            <Tag className={styles.inputIcon} size={18} />
                                            <input
                                                type="text"
                                                name="name"
                                                value={formData.name}
                                                onChange={handleChange}
                                                className={styles.input}
                                                placeholder="Например: JavaScript, Лидерство, UX дизайн"
                                                maxLength="100"
                                                required
                                                disabled={loading}
                                            />
                                        </div>
                                        <div className={styles.counter}>
                                            {formData.name.length}/100 символов
                                        </div>
                                    </div>

                                    <div className={styles.inputGroup}>
                                        <label className={styles.label}>
                                            Описание навыка
                                            <span className={styles.optional}>(необязательно)</span>
                                        </label>
                                        <div className={styles.textareaWrapper}>
                                            <textarea
                                                name="description"
                                                value={formData.description}
                                                onChange={handleChange}
                                                className={styles.textarea}
                                                placeholder="Опишите навык: что это, для чего нужен, какие задачи помогает решать..."
                                                rows="5"
                                                maxLength="500"
                                                disabled={loading}
                                            />
                                            <FileText className={styles.textareaIcon} size={18} />
                                        </div>
                                        <div className={styles.counter}>
                                            {characterCount}/500 символов
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Правая колонка - категория и примеры */}
                            <div className={styles.formColumn}>
                                <div className={styles.section}>
                                    <h2 className={styles.sectionTitle}>
                                        <Sparkles size={20} />
                                        Категория навыка
                                        <span className={styles.required}>*</span>
                                    </h2>

                                    <p className={styles.categoryDescription}>
                                        Выберите наиболее подходящую категорию для навыка
                                    </p>

                                    <div className={styles.categorySelector}>
                                        {['Technical', 'Soft', 'Creative'].map((category) => (
                                            <button
                                                key={category}
                                                type="button"
                                                className={`${styles.categoryButton} ${
                                                    formData.category === category ? styles.active : ''
                                                }`}
                                                onClick={() => handleCategoryChange(category)}
                                                disabled={loading}
                                                style={{
                                                    '--category-color': getCategoryInfo(category).color,
                                                    '--category-bg': getCategoryInfo(category).bgColor
                                                }}
                                            >
                                                <div className={styles.categoryIcon}>
                                                    {category === 'Technical' && '💻'}
                                                    {category === 'Soft' && '🤝'}
                                                    {category === 'Creative' && '🎨'}
                                                </div>
                                                <div className={styles.categoryContent}>
                                                    <span className={styles.categoryTitle}>
                                                        {getCategoryInfo(category).title}
                                                    </span>
                                                    <span className={styles.categorySubtitle}>
                                                        {getCategoryInfo(category).description}
                                                    </span>
                                                </div>
                                                {formData.category === category && (
                                                    <Check className={styles.checkIcon} size={20} />
                                                )}
                                            </button>
                                        ))}
                                    </div>

                                    {/* Информация о текущей категории */}
                                    <div 
                                        className={styles.categoryInfo}
                                        style={{
                                            backgroundColor: currentCategoryInfo.bgColor,
                                            borderColor: currentCategoryInfo.color
                                        }}
                                    >
                                        <h3 className={styles.infoTitle}>
                                            {currentCategoryInfo.title}
                                        </h3>
                                        <p className={styles.infoDescription}>
                                            {currentCategoryInfo.description}
                                        </p>
                                        
                                        <div className={styles.examplesSection}>
                                            <h4 className={styles.examplesTitle}>Примеры навыков:</h4>
                                            <div className={styles.examplesGrid}>
                                                {currentCategoryInfo.examples.map((example, index) => (
                                                    <span 
                                                        key={index} 
                                                        className={styles.example}
                                                        style={{ backgroundColor: currentCategoryInfo.color }}
                                                    >
                                                        {example}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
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
                                                <div className={styles.spinner}></div>
                                                Создание навыка...
                                            </>
                                        ) : (
                                            'Создать навык'
                                        )}
                                    </button>
                                    
                                    <p className={styles.formHelp}>
                                        <span className={styles.required}>*</span> — обязательные поля
                                    </p>
                                </div>
                            </div>
                        </form>
                    </div>

                    {/* Инструкция */}
                    <div className={styles.instructions}>
                        <h3 className={styles.instructionsTitle}>
                            <Sparkles size={20} />
                            Как правильно создать навык?
                        </h3>
                        <div className={styles.instructionsGrid}>
                            <div className={styles.instruction}>
                                <div className={styles.instructionNumber}>1</div>
                                <div className={styles.instructionContent}>
                                    <h4>Будьте конкретными</h4>
                                    <p>Вместо "Программирование" используйте "JavaScript" или "React Hooks"</p>
                                </div>
                            </div>
                            <div className={styles.instruction}>
                                <div className={styles.instructionNumber}>2</div>
                                <div className={styles.instructionContent}>
                                    <h4>Выбирайте подходящую категорию</h4>
                                    <p>Правильная категория поможет пользователям лучше ориентироваться</p>
                                </div>
                            </div>
                            <div className={styles.instruction}>
                                <div className={styles.instructionNumber}>3</div>
                                <div className={styles.instructionContent}>
                                    <h4>Добавляйте описание</h4>
                                    <p>Опишите, что включает в себя навык и как его можно применить</p>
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