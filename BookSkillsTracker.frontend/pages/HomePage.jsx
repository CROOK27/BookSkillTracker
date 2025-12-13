import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { bookApi, skillApi } from '../api/api';
import styles from '../styles/HomePage.module.css';
import {
    Book,
    TrendingUp,
    Users,
    Star,
    ArrowRight,
    Search,
    Filter,
    ChevronRight,
    Award
} from 'lucide-react';

export default function HomePage({ user }) {
    const navigate = useNavigate();
    const [books, setBooks] = useState([]);
    const [allBooks, setAllBooks] = useState([]);
    const [featuredBooks, setFeaturedBooks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [categories, setCategories] = useState([
        { id: 'all', name: 'Все категории', icon: '📚' }
    ]);
    const [skillCategories, setSkillCategories] = useState({});
    const [stats, setStats] = useState({
        totalBooks: 0,
        totalUsers: 0,
        totalSkills: 0,
        avgRating: 0
    });

    const isAuthenticated = !!user;

    // Функции для работы с категориями
    const getCategoryDisplayName = (category) => {
        const displayNames = {
            'Technical': 'Технические',
            'SoftSkills': 'Soft Skills',
            'Soft': 'Soft Skills',
            'Creative': 'Творческие',
            'Business': 'Бизнес',
            'PersonalDevelopment': 'Личностное развитие',
            'Personal': 'Личностное развитие'
        };
        return displayNames[category] || category;
    };

    const getCategoryIcon = (category) => {
        const icons = {
            'Technical': '💻',
            'SoftSkills': '🤝',
            'Soft': '🤝',
            'Creative': '🎨',
            'Business': '💼',
            'PersonalDevelopment': '🌟',
            'Personal': '🌟'
        };
        return icons[category] || '📖';
    };

    // Загрузка всех навыков с их категориями
    const loadSkillCategories = async () => {
        try {
            const skillsResponse = await skillApi.getAllSkills();

            if (skillsResponse.success) {
                const categoriesMap = {};
                let skillsArray = [];

                // Обработка различных форматов ответа
                if (Array.isArray(skillsResponse.data?.skills)) {
                    skillsArray = skillsResponse.data.skills;
                } else if (Array.isArray(skillsResponse.data)) {
                    skillsArray = skillsResponse.data;
                } else if (Array.isArray(skillsResponse.data?.Skills)) {
                    skillsArray = skillsResponse.data.Skills;
                } else if (skillsResponse.data && typeof skillsResponse.data === 'object') {
                    skillsArray = Object.values(skillsResponse.data);
                }

                console.log('Loaded skills for categories:', skillsArray);

                // Создаем карту: название навыка -> категория
                skillsArray.forEach(skill => {
                    const skillName = skill.name || skill.Name;
                    const category = skill.category || skill.Category;

                    if (skillName && category) {
                        categoriesMap[skillName.toLowerCase()] = category;
                    }
                });

                console.log('Skill categories map:', categoriesMap);
                setSkillCategories(categoriesMap);

                // Создаем список уникальных категорий из навыков
                const uniqueCategories = new Set();
                Object.values(categoriesMap).forEach(category => {
                    if (category) uniqueCategories.add(category);
                });

                // Добавляем все предопределенные категории
                const predefinedCategories = [
                    'Technical',
                    'SoftSkills',
                    'Creative',
                    'Business',
                    'PersonalDevelopment'
                ];

                predefinedCategories.forEach(category => {
                    uniqueCategories.add(category);
                });

                const categoryList = [
                    { id: 'all', name: 'Все категории', icon: '📚' },
                    ...Array.from(uniqueCategories).map((category) => {
                        const categoryId = category.toLowerCase();
                        const categoryName = getCategoryDisplayName(category);
                        const categoryIcon = getCategoryIcon(category);

                        return {
                            id: categoryId,
                            name: categoryName,
                            icon: categoryIcon
                        };
                    })
                ];

                console.log('Final categories list:', categoryList);
                setCategories(categoryList);

                return categoriesMap;
            } else {
                setFallbackCategories();
                return {};
            }
        } catch (error) {
            console.error('Ошибка загрузки навыков:', error);
            setFallbackCategories();
            return {};
        }
    };

    const setFallbackCategories = () => {
        const categoryList = [
            { id: 'all', name: 'Все категории', icon: '📚' },
            { id: 'technical', name: 'Технические', icon: '💻' },
            { id: 'softskills', name: 'Soft Skills', icon: '🤝' },
            { id: 'creative', name: 'Творческие', icon: '🎨' },
            { id: 'business', name: 'Бизнес', icon: '💼' },
            { id: 'personaldevelopment', name: 'Личностное развитие', icon: '🌟' }
        ];

        setCategories(categoryList);
    };

    // Основная функция загрузки данных
    const fetchHomePageData = async () => {
        try {
            setLoading(true);

            // 1. Загружаем категории навыков
            const skillCategoriesMap = await loadSkillCategories();

            // 2. Загружаем книги из API
            const booksResponse = await bookApi.getAllBooks();

            if (booksResponse.success) {
                let booksData = [];

                // Преобразуем данные книг из API в наш формат
                if (Array.isArray(booksResponse.data?.Books)) {
                    booksData = booksResponse.data.Books.map(book => {
                        // Преобразуем навыки книги в унифицированный формат
                        let skills = [];
                        if (Array.isArray(book.Skills)) {
                            skills = book.Skills.map(skillName => {
                                // Находим категорию для этого навыка
                                const category = skillCategoriesMap[skillName.toLowerCase()] || 'Uncategorized';

                                return {
                                    name: skillName,
                                    category: category
                                };
                            });
                        }

                        return {
                            id: book.Id,
                            title: book.Title,
                            author: book.Author,
                            description: book.Description || '',
                            coverImageUrl: book.CoverImageUrl || '',
                            skills: skills,
                            rating: book.Rating || 0
                        };
                    });
                } else if (Array.isArray(booksResponse.data?.books)) {
                    booksData = booksResponse.data.books;
                } else if (Array.isArray(booksResponse.data)) {
                    booksData = booksResponse.data;
                }

                console.log('Loaded books with categories:', booksData);

                // Сохраняем все книги
                setAllBooks(booksData);
                setBooks(booksData);

                // Выбираем 3 случайные книги для Featured
                const shuffled = [...booksData].sort(() => 0.5 - Math.random());
                setFeaturedBooks(shuffled.slice(0, 3));

                // Обновляем статистику
                const totalBooks = booksData.length;

                const allSkills = new Set();
                booksData.forEach(book => {
                    if (book.skills && Array.isArray(book.skills)) {
                        book.skills.forEach(skill => {
                            if (skill.name) {
                                allSkills.add(skill.name);
                            }
                        });
                    }
                });

                const totalSkills = allSkills.size;

                const booksWithRating = booksData.filter(book => book.rating);
                const avgRating = booksWithRating.length > 0
                    ? (booksWithRating.reduce((sum, book) => sum + book.rating, 0) / booksWithRating.length).toFixed(1)
                    : 4.5;

                setStats({
                    totalBooks: totalBooks,
                    totalUsers: Math.round(totalBooks * 5),
                    totalSkills: totalSkills,
                    avgRating: avgRating
                });
            }

        } catch (error) {
            console.error('Ошибка загрузки данных:', error);
            setFallbackData();
        } finally {
            setLoading(false);
        }
    };

    const setFallbackData = () => {
        const mockBooks = [
            {
                id: 1,
                title: "Clean Code: A Handbook of Agile Software Craftsmanship",
                author: "Robert C. Martin",
                description: "Даже плохой программный код может работать. Однако если код не является «чистым», это всегда будет мешать развитию проекта.",
                coverImageUrl: '',
                rating: 4.7,
                skills: [
                    { name: "Программирование", category: "Technical" },
                    { name: "Software Architecture", category: "Technical" },
                    { name: "Best Practices", category: "Technical" }
                ]
            },
            {
                id: 2,
                title: "Atomic Habits",
                author: "James Clear",
                description: "Крошечные изменения, поразительные результаты. Эта книга показывает, как сформировать хорошие привычки.",
                coverImageUrl: '',
                rating: 4.8,
                skills: [
                    { name: "Productivity", category: "PersonalDevelopment" },
                    { name: "Self-Improvement", category: "PersonalDevelopment" },
                    { name: "Habit Formation", category: "PersonalDevelopment" }
                ]
            },
            {
                id: 3,
                title: "The Pragmatic Programmer",
                author: "David Thomas & Andrew Hunt",
                description: "Одно из самых влиятельных руководств по программированию всех времен, переработанное для современной эры.",
                coverImageUrl: '',
                rating: 4.6,
                skills: [
                    { name: "Software Development", category: "Technical" },
                    { name: "Career Growth", category: "PersonalDevelopment" },
                    { name: "Communication", category: "SoftSkills" }
                ]
            }
        ];

        setAllBooks(mockBooks);
        setBooks(mockBooks);
        setFeaturedBooks(mockBooks.slice(0, 3));
        setFallbackCategories();
        setStats({
            totalBooks: mockBooks.length,
            totalUsers: Math.round(mockBooks.length * 5),
            totalSkills: 9,
            avgRating: 4.7
        });
    };

    // Загрузка данных при монтировании
    useEffect(() => {
        fetchHomePageData();
    }, []);

    const handleBookClick = (bookId) => {
        navigate(`/book/${bookId}`);
    };

    const handleSearch = async (e) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            try {
                setLoading(true);
                const response = await bookApi.getAllBooks({ search: searchQuery });

                if (response.success) {
                    let booksData = [];

                    if (Array.isArray(response.data?.Books)) {
                        booksData = response.data.Books.map(book => ({
                            id: book.Id,
                            title: book.Title,
                            author: book.Author,
                            description: book.Description || '',
                            coverImageUrl: book.CoverImageUrl || '',
                            skills: book.Skills || [],
                            rating: book.Rating || 0
                        }));
                    } else if (Array.isArray(response.data?.books)) {
                        booksData = response.data.books;
                    } else if (Array.isArray(response.data)) {
                        booksData = response.data;
                    }

                    setBooks(booksData);
                }
            } catch (error) {
                console.error('Ошибка поиска:', error);
            } finally {
                setLoading(false);
            }
        }
    };

    const handleExploreBooks = () => {
        navigate('/');
        window.scrollTo(0, document.getElementById('books-catalog').offsetTop - 100);
    };

    const handleGetStarted = () => {
        if (!isAuthenticated) {
            navigate('/register');
        } else {
            navigate('/my-library');
        }
    };

    const handleCategoryFilter = (categoryId) => {
        console.log('Category selected:', categoryId);

        setSelectedCategory(categoryId);

        if (categoryId === 'all') {
            // Показываем все книги
            console.log('Showing all books');
            setBooks(allBooks);
            return;
        }

        // Фильтруем книги по категории
        const filtered = allBooks.filter(book => {
            if (!book.skills || !Array.isArray(book.skills)) {
                console.log('Book has no skills:', book.title);
                return false;
            }

            // Проверяем, есть ли у книги навык с нужной категорией
            const hasMatchingSkill = book.skills.some(skill => {
                if (!skill || !skill.category) {
                    return false;
                }

                // Нормализуем для сравнения (приводим к нижнему регистру)
                const normalizedSkillCategory = skill.category.toLowerCase();
                const normalizedCategoryId = categoryId.toLowerCase();

                console.log('Comparing:', {
                    book: book.title,
                    skill: skill.name,
                    skillCategory: skill.category,
                    normalizedSkillCategory,
                    categoryId,
                    normalizedCategoryId,
                    matches: normalizedSkillCategory === normalizedCategoryId
                });

                return normalizedSkillCategory === normalizedCategoryId;
            });

            return hasMatchingSkill;
        });

        console.log('Filtered books:', filtered);
        setBooks(filtered);
    };

    const filteredBooks = books.filter(book => {
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            return book.title?.toLowerCase().includes(query) ||
                book.author?.toLowerCase().includes(query) ||
                (book.skills && book.skills.some(skill => {
                    if (typeof skill === 'string') {
                        return skill.toLowerCase().includes(query);
                    }
                    return skill.name?.toLowerCase().includes(query);
                }));
        }
        return true;
    }).slice(0, 6);

    // Статистические карточки
    const statCards = [
        { icon: '📚', value: stats.totalBooks, label: 'Книг в каталоге' },
        { icon: '👥', value: stats.totalUsers, label: 'Активных читателей' },
        { icon: '💡', value: stats.totalSkills, label: 'Навыков для развития' },
        { icon: '⭐', value: stats.avgRating, label: 'Средний рейтинг' }
    ];

    if (loading && books.length === 0) {
        return (
            <div className={styles.page}>
                <main className={styles.main}>
                    <div className={styles.loadingContainer}>
                        <div className={styles.spinner}></div>
                        <p className={styles.loadingText}>Загружаем каталог книг...</p>
                    </div>
                </main>
            </div>
        );
    }

    return (
        <div className={styles.page}>
            <main className={styles.main}>
                {/* Герой-секция */}
                <section className={styles.heroSection}>
                    <div className={styles.heroContent}>
                        <div className={styles.heroText}>
                            <h1 className={styles.heroTitle}>
                                {isAuthenticated ? (
                                    <>
                                        <span className={styles.titleAccent}>
                                            Добро пожаловать, {user.username || user.email?.split('@')[0] || 'друг'}!
                                        </span>
                                        <br />
                                        Продолжайте развивать свои навыки
                                    </>
                                ) : (
                                    <>
                                        <span className={styles.titleAccent}>Отслеживайте навыки</span>
                                        <br />
                                        из прочитанных книг
                                    </>
                                )}
                            </h1>
                            <p className={styles.heroDescription}>
                                {isAuthenticated
                                    ? 'Продолжайте свой путь развития. Добавляйте новые книги, отслеживайте прогресс и открывайте новые навыки.'
                                    : 'Book Skills Tracker помогает систематизировать знания, получаемые из книг. Создавайте свою цифровую библиотеку, отмечайте прочитанное и автоматически получайте навыки.'
                                }
                            </p>
                            <div className={styles.heroButtons}>
                                <button
                                    className={styles.primaryButton}
                                    onClick={handleGetStarted}
                                >
                                    {isAuthenticated ? 'Моя библиотека' : 'Начать сейчас'}
                                    <ArrowRight size={20} />
                                </button>
                                <button
                                    className={styles.secondaryButton}
                                    onClick={handleExploreBooks}
                                >
                                    <Book size={18} />
                                    Исследовать книги
                                </button>
                            </div>
                        </div>
                        <div className={styles.heroImage}>
                            <div className={styles.bookStack}>
                                <div className={styles.book1}></div>
                                <div className={styles.book2}></div>
                                <div className={styles.book3}></div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Статистика */}
                <section className={styles.statsSection}>
                    <div className={styles.statsGrid}>
                        {statCards.map((stat, index) => (
                            <div key={index} className={styles.statCard}>
                                <div className={styles.statIcon}>
                                    {stat.icon}
                                </div>
                                <div className={styles.statContent}>
                                    <span className={styles.statValue}>{stat.value}</span>
                                    <span className={styles.statLabel}>{stat.label}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Поиск и фильтры */}
                <section className={styles.searchSection}>
                    <div className={styles.searchContainer}>
                        <form onSubmit={handleSearch} className={styles.searchForm}>
                            <div className={styles.searchInputWrapper}>
                                <Search className={styles.searchIcon} size={20} />
                                <input
                                    type="text"
                                    placeholder="Искать книги, авторов или навыки..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className={styles.searchInput}
                                />
                                <button type="submit" className={styles.searchButton}>
                                    Найти
                                </button>
                            </div>
                        </form>

                        <div className={styles.filters}>
                            <div className={styles.filtersHeader}>
                                <Filter size={18} />
                                <span>Категории:</span>
                            </div>
                            <div className={styles.categoryFilters}>
                                {categories.map(category => (
                                    <button
                                        key={category.id}
                                        className={`${styles.categoryButton} ${selectedCategory === category.id ? styles.active : ''}`}
                                        onClick={() => handleCategoryFilter(category.id)}
                                        title={category.name}
                                    >
                                        <span className={styles.categoryIcon}>{category.icon}</span>
                                        <span className={styles.categoryName}>{category.name}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>

                {/* Рекомендуемые книги */}
                <section className={styles.featuredSection}>
                    <div className={styles.sectionHeader}>
                        <h2 className={styles.sectionTitle}>
                            <Star className={styles.titleIcon} />
                            Рекомендуемые книги
                        </h2>
                        <button
                            className={styles.viewAllButton}
                            onClick={() => handleCategoryFilter('all')}
                        >
                            Все книги
                            <ChevronRight size={16} />
                        </button>
                    </div>

                    <div className={styles.featuredGrid}>
                        {featuredBooks.map(book => {
                            const displaySkills = Array.isArray(book.skills)
                                ? book.skills.map(skill => skill.name)
                                : [];

                            return (
                                <div
                                    key={book.id}
                                    className={styles.featuredCard}
                                    onClick={() => handleBookClick(book.id)}
                                >
                                    <div className={styles.featuredImage}>
                                        <div className={styles.bookCover}>
                                            {book.coverImageUrl ? (
                                                <img
                                                    src={book.coverImageUrl}
                                                    alt={book.title}
                                                    className={styles.coverImage}
                                                />
                                            ) : (
                                                <div className={styles.placeholderCover}>
                                                    <Book size={40} />
                                                    <span>{book.title.substring(0, 20)}...</span>
                                                </div>
                                            )}
                                        </div>
                                        <div className={styles.bookRating}>
                                            <Star size={14} />
                                            <span>{book.rating || 4.5}</span>
                                        </div>
                                    </div>
                                    <div className={styles.featuredContent}>
                                        <h3 className={styles.bookTitle}>{book.title}</h3>
                                        <p className={styles.bookAuthor}>{book.author || 'Автор не указан'}</p>
                                        <p className={styles.bookDescription}>
                                            {book.description ? (
                                                book.description.length > 100
                                                    ? `${book.description.substring(0, 100)}...`
                                                    : book.description
                                            ) : 'Описание отсутствует'}
                                        </p>
                                        <div className={styles.bookSkills}>
                                            {displaySkills.slice(0, 2).map((skill, index) => (
                                                <span key={index} className={styles.skillTag}>
                                                    {skill}
                                                </span>
                                            ))}
                                            {displaySkills.length > 2 && (
                                                <span className={styles.moreSkills}>
                                                    +{displaySkills.length - 2}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </section>

                {/* Каталог книг */}
                <section id="books-catalog" className={styles.catalogSection}>
                    <div className={styles.sectionHeader}>
                        <h2 className={styles.sectionTitle}>
                            <Book className={styles.titleIcon} />
                            Популярные книги
                        </h2>
                        <p className={styles.sectionDescription}>
                            Самые читаемые и рекомендуемые книги нашего сообщества
                        </p>
                    </div>

                    {filteredBooks.length > 0 ? (
                        <div className={styles.booksGrid}>
                            {filteredBooks.map(book => {
                                const displaySkills = Array.isArray(book.skills)
                                    ? book.skills.map(skill => skill.name)
                                    : [];

                                return (
                                    <div
                                        key={book.id}
                                        className={styles.bookCard}
                                        onClick={() => handleBookClick(book.id)}
                                    >
                                        <div className={styles.bookImage}>
                                            {book.coverImageUrl ? (
                                                <img
                                                    src={book.coverImageUrl}
                                                    alt={book.title}
                                                    className={styles.coverImage}
                                                />
                                            ) : (
                                                <div className={styles.placeholderCover}>
                                                    <Book size={30} />
                                                    <span>{book.title.substring(0, 15)}...</span>
                                                </div>
                                            )}
                                        </div>
                                        <div className={styles.bookInfo}>
                                            <h3 className={styles.cardTitle}>{book.title}</h3>
                                            <p className={styles.cardAuthor}>{book.author || 'Автор не указан'}</p>
                                            <div className={styles.cardRating}>
                                                <Star size={14} />
                                                <span>{book.rating || 4.5}</span>
                                            </div>
                                            <div className={styles.cardSkills}>
                                                {displaySkills.slice(0, 3).map((skill, index) => (
                                                    <span key={index} className={styles.skillBadge}>
                                                        {skill}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className={styles.noResults}>
                            <Search size={48} />
                            <h3>Книги не найдены</h3>
                            <p>
                                {selectedCategory !== 'all'
                                    ? `В категории "${categories.find(c => c.id === selectedCategory)?.name}" книги не найдены`
                                    : 'Попробуйте изменить поисковый запрос'}
                            </p>
                            <button
                                className={styles.resetFilterButton}
                                onClick={() => handleCategoryFilter('all')}
                            >
                                Показать все книги
                            </button>
                        </div>
                    )}
                </section>

                {/* Как это работает */}
                <section className={styles.howItWorks}>
                    <div className={styles.sectionHeader}>
                        <h2 className={styles.sectionTitle}>
                            <TrendingUp className={styles.titleIcon} />
                            Как это работает?
                        </h2>
                    </div>

                    <div className={styles.stepsGrid}>
                        <div className={styles.step}>
                            <div className={styles.stepNumber}>1</div>
                            <div className={styles.stepContent}>
                                <h3>Добавляйте книги</h3>
                                <p>Создайте свою библиотеку из прочитанных и планируемых книг</p>
                            </div>
                        </div>
                        <div className={styles.step}>
                            <div className={styles.stepNumber}>2</div>
                            <div className={styles.stepContent}>
                                <h3>Получайте навыки</h3>
                                <p>Автоматически получайте навыки при отметке книги как прочитанной</p>
                            </div>
                        </div>
                        <div className={styles.step}>
                            <div className={styles.stepNumber}>3</div>
                            <div className={styles.stepContent}>
                                <h3>Отслеживайте прогресс</h3>
                                <p>Наблюдайте за ростом своих навыков и получайте рекомендации</p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Призыв к действию - ТОЛЬКО ДЛЯ НЕАВТОРИЗОВАННЫХ */}
                {!isAuthenticated && (
                    <section className={styles.ctaSection}>
                        <div className={styles.ctaContent}>
                            <h2 className={styles.ctaTitle}>
                                Начните отслеживать свои навыки уже сегодня
                            </h2>
                            <p className={styles.ctaDescription}>
                                Присоединяйтесь к сообществу из {stats.totalUsers}+ читателей, которые
                                систематизируют свои знания и развиваются осознанно.
                            </p>
                            <div className={styles.ctaButtons}>
                                <button
                                    className={styles.ctaPrimaryButton}
                                    onClick={() => navigate('/register')}
                                >
                                    Создать аккаунт
                                </button>
                                <button
                                    className={styles.ctaSecondaryButton}
                                    onClick={() => navigate('/login')}
                                >
                                    Уже есть аккаунт? Войти
                                </button>
                            </div>
                        </div>
                    </section>
                )}

                {/* Дополнительная информация для авторизованных пользователей */}
                {isAuthenticated && (
                    <section className={styles.userDashboardSection}>
                        <div className={styles.sectionHeader}>
                            <h2 className={styles.sectionTitle}>
                                <Award className={styles.titleIcon} />
                                Ваш прогресс
                            </h2>
                            <p className={styles.sectionDescription}>
                                Продолжайте развивать свои навыки с помощью книг
                            </p>
                        </div>
                        <div className={styles.userDashboardActions}>
                            <button
                                className={styles.dashboardButton}
                                onClick={() => navigate('/my-library')}
                            >
                                <Book size={20} />
                                Моя библиотека
                            </button>
                            <button
                                className={styles.dashboardButton}
                                onClick={() => navigate('/my-skills')}
                            >
                                <Award size={20} />
                                Мои навыки
                            </button>
                            <button
                                className={styles.dashboardButton}
                                onClick={() => navigate('/recommendations')}
                            >
                                <Star size={20} />
                                Рекомендации
                            </button>
                        </div>
                    </section>
                )}
            </main>
        </div>
    );
}