// api/api.js
import $api from './index';

export const authApi = {
    login: async (email, password, rememberMe = false) => {
        try {
            console.log('Отправка данных для входа:', { email, password, rememberMe });

            const response = await $api.post('/auth/login', {
                Email: email,          // Поменяли на PascalCase
                Password: password,    // Поменяли на PascalCase
                RememberMe: rememberMe // Добавили rememberMe
            });

            console.log('Ответ от сервера:', response.data);
            return { success: true, data: response.data };

        } catch (error) {
            console.error('Ошибка авторизации:', error.response?.data);
            return {
                success: false,
                error: error.response?.data?.message || 'Ошибка авторизации'
            };
        }
    },

    register: async (userData) => {
        try {
            const response = await $api.post('/auth/register', userData);
            return { success: true, data: response.data };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.message || 'Ошибка регистрации'
            };
        }
    },

    logout: async () => {
        try {
            await $api.post('/auth/logout');
            return { success: true };
        } catch (error) {
            return { success: true };
        }
    },

    getProfile: async () => {
        try {
            const response = await $api.get('/auth/profile');
            return { success: true, data: response.data };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.message || 'Ошибка получения профиля'
            };
        }
    },

    refreshToken: async (refreshToken) => {
        try {
            const response = await $api.post('/auth/refresh', { refreshToken });
            return { success: true, data: response.data };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.message || 'Ошибка обновления токена'
            };
        }
    }
};

export const bookApi = {
    getAllBooks: async (params) => {
        try {
            const response = await $api.get('/books', { params });
            return { success: true, data: response.data };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.message || 'Ошибка получения книг'
            };
        }
    },

    getBookById: async (id) => {
        try {
            const response = await $api.get(`/books/${id}`);
            return { success: true, data: response.data };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.message || 'Ошибка получения книги'
            };
        }
    },

    createBook: async (bookData) => {
        try {
            const response = await $api.post('/books', bookData);
            return { success: true, data: response.data };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.message || 'Ошибка создания книги'
            };
        }
    },

    updateBook: async (id, bookData) => {
        try {
            const response = await $api.put(`/books/${id}`, bookData);
            return { success: true, data: response.data };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.message || 'Ошибка обновления книги'
            };
        }
    },

    deleteBook: async (id) => {
        try {
            const response = await $api.delete(`/books/${id}`);
            return { success: true, data: response.data };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.message || 'Ошибка удаления книги'
            };
        }
    }
};

export const skillApi = {
    getAllSkills: async (params) => {
        try {
            const response = await $api.get('/skills', { params });
            return { success: true, data: response.data };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.message || 'Ошибка получения навыков'
            };
        }
    },

    createSkill: async (skillData) => {
        try {
            const response = await $api.post('/skills', skillData);
            return { success: true, data: response.data };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.message || 'Ошибка создания навыка'
            };
        }
    }
};

export const userBookApi = {
    getUserBooks: async (status) => {
        try {
            const response = await $api.get('/user/books', { params: { status } });
            return { success: true, data: response.data };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.message || 'Ошибка получения книг пользователя'
            };
        }
    },

    addBookToUser: async (bookId, status) => {
        try {
            // Здесь мы отправляем bookId как string, а не Guid
            // Преобразуем в нужный формат
            const command = {
                BookId: bookId,
                Status: status
            };

            const response = await $api.post('/user/books', command);
            return { success: true, data: response.data };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.message || 'Ошибка добавления книги'
            };
        }
    },

    updateBookStatus: async (bookId, status) => {
        try {
            const command = {
                Status: status
            };

            const response = await $api.put(`/user/books/${bookId}`, command);
            return { success: true, data: response.data };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.message || 'Ошибка обновления статуса'
            };
        }
    },

    markAsCompleted: async (bookId, rating, notes) => {
        try {
            const command = {
                Rating: rating,
                Notes: notes
            };

            const response = await $api.post(`/user/books/${bookId}/complete`, command);
            return { success: true, data: response.data };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.message || 'Ошибка отметки книги как прочитанной'
            };
        }
    },

    removeBook: async (bookId) => {
        try {
            const response = await $api.delete(`/user/books/${bookId}`);
            return { success: true, data: response.data };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.message || 'Ошибка удаления книги'
            };
        }
    }
};


export const userSkillApi = {
    getUserSkills: (params = {}) => {
        try {
            const response = await $api.get(`/api/userskills`, { params });
            return {
                success: true,
                data: response.data
            };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.message || 'Ошибка получения навыков'
            };
        }
    },

    // Добавить навык
    addUserSkill: async (skillData) => {
        try {
            const response = await $api.post('/api/userskills', skillData);
            return {
                success: true,
                data: response.data
            };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.message || 'Ошибка добавления навыка'
            };
        }
    },

    // Обновить навык
    updateUserSkill: async (id, updateData) => {
        try {
            const response = await $api.put(`/api/userskills/${id}`, updateData);
            return {
                success: true,
                data: response.data
            };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.message || 'Ошибка обновления навыка'
            };
        }
    },

    // Удалить навык
    deleteUserSkill: async (id) => {
        try {
            const response = await $api.delete(`/api/userskills/${id}`);
            return {
                success: true,
                data: response.data
            };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.message || 'Ошибка удаления навыка'
            };
        }
    },

    // Получить статистику
    getStatistics: async () => {
        try {
            const response = await $api.get('/api/userskills/statistics');
            return {
                success: true,
                data: response.data
            };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.message || 'Ошибка получения статистики'
            };
        }
    }
};
// Функции для обратной совместимости
export const getAllBooks = async (params) => {
    return await bookApi.getAllBooks(params);
};

export const getUserBooks = async (userId) => {
    try {
        const response = await userBookApi.getUserBooks();
        return response;
    } catch (error) {
        console.error('Ошибка получения книг пользователя:', error);
        return { success: false, error: 'Ошибка получения книг' };
    }
};

export const getUserSkills = async (userId) => {
    try {
        const response = await userSkillApi.getUserSkills();
        return response;
    } catch (error) {
        console.error('Ошибка получения навыков:', error);
        return { success: false, error: 'Ошибка получения навыков' };
    }
};

export const getUserByToken = async (token) => {
    try {
        const response = await authApi.getProfile();
        return response;
    } catch (error) {
        console.error('Ошибка получения пользователя по токену:', error);
        return { success: false, error: 'Ошибка получения пользователя' };
    }
};

export const getUserReadingStats = async (userId) => {
    try {
        // Получаем книги пользователя
        const booksResponse = await userBookApi.getUserBooks();
        if (!booksResponse.success) {
            return { success: false, error: 'Ошибка получения книг' };
        }

        const books = booksResponse.data || [];

        // Рассчитываем статистику
        const totalBooks = books.length;
        const reading = books.filter(book => book.status === 'reading').length;
        const completed = books.filter(book => book.status === 'completed').length;
        const wantToRead = books.filter(book => book.status === 'want_to_read').length;

        // Рассчитываем процент прочитанных книг
        const completionRate = totalBooks > 0 ? Math.round((completed / totalBooks) * 100) : 0;

        // Подсчитываем страницы
        const totalPages = books.reduce((sum, book) => sum + (book.pages || 0), 0);
        const readPages = books
            .filter(book => book.status === 'completed')
            .reduce((sum, book) => sum + (book.pages || 0), 0);

        // Находим последнюю прочитанную книгу
        const lastCompletedBook = books
            .filter(book => book.status === 'completed')
            .sort((a, b) => new Date(b.completedAt || b.updatedAt) - new Date(a.completedAt || a.updatedAt))[0];

        // Подсчитываем навыки
        const allSkills = new Set();
        books.forEach(book => {
            if (book.skills && book.skills.length > 0) {
                book.skills.forEach(skill => {
                    if (typeof skill === 'object' && skill.id) {
                        allSkills.add(skill.id);
                    } else if (typeof skill === 'string') {
                        allSkills.add(skill);
                    }
                });
            }
        });

        return {
            success: true,
            data: {
                totalBooks,
                reading,
                completed,
                wantToRead,
                completionRate,
                totalPages,
                readPages,
                totalSkills: allSkills.size,
                lastCompletedBook,
                lastUpdated: new Date().toISOString()
            }
        };
    } catch (error) {
        console.error('Ошибка расчета статистики:', error);
        return { success: false, error: 'Ошибка расчета статистики' };
    }
};

export const getBookRecommendations = async (userId) => {
    try {
        // Получаем книги и навыки пользователя
        const booksResponse = await bookApi.getAllBooks();
        const skillsResponse = await userSkillApi.getUserSkills();

        if (!booksResponse.success) {
            return { success: false, error: 'Ошибка получения книг' };
        }

        const userSkills = skillsResponse.success ? skillsResponse.data || [] : [];
        const userSkillsList = userSkills.map(skill => skill.name || skill);
        const allBooks = booksResponse.data || [];

        // Фильтруем и рассчитываем рекомендации
        const recommendations = allBooks
            .filter(book => {
                const bookSkills = book.skills || [];
                return bookSkills.length > 0;
            })
            .map(book => {
                const bookSkills = book.skills || [];
                const newSkills = bookSkills.filter(skill => {
                    const skillName = typeof skill === 'object' ? skill.name : skill;
                    return !userSkillsList.includes(skillName);
                });

                const matchScore = bookSkills.length > 0
                    ? Math.round((newSkills.length / bookSkills.length) * 100)
                    : 0;

                return {
                    ...book,
                    matchScore,
                    newSkillsCount: newSkills.length,
                    popularity: Math.floor(Math.random() * 100)
                };
            })
            .filter(book => book.matchScore > 0)
            .sort((a, b) => b.matchScore - a.matchScore);

        return { success: true, data: recommendations };
    } catch (error) {
        console.error('Ошибка получения рекомендаций:', error);
        return { success: false, error: 'Ошибка получения рекомендаций' };
    }
};

// Функции для работы с библиотекой пользователя
export const updateBookStatus = async (userId, bookId, statusData) => {
    return await userBookApi.updateBookStatus(bookId, statusData.status);
};

export const removeBookFromLibrary = async (userId, bookId) => {
    return await userBookApi.removeBook(bookId);
};