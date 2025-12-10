import React from 'react';
import { Book, Mail, Heart, Coffee, BookOpen } from 'lucide-react';
import styles from '../styles/Footer.module.css';

export default function Footer() {
    const currentYear = new Date().getFullYear();

    return (
        <footer className={styles.footer}>
            <div className={styles.container}>
                
                {/* Верхняя часть */}
                <div className={styles.topSection}>
                    <div className={styles.brand}>
                        <Book className={styles.brandIcon} size={32} />
                        <div className={styles.brandText}>
                            <h3 className={styles.brandName}>Book Skills Tracker</h3>
                            <p className={styles.brandTagline}>
                                Отслеживайте навыки из прочитанных книг
                            </p>
                        </div>
                    </div>

                    <div className={styles.stats}>
                        <div className={styles.statItem}>
                            <BookOpen size={20} className={styles.statIcon} />
                            <div className={styles.statContent}>
                                <span className={styles.statNumber}>1,000+</span>
                                <span className={styles.statLabel}>Книг в каталоге</span>
                            </div>
                        </div>
                        <div className={styles.statItem}>
                            <Heart size={20} className={styles.statIcon} />
                            <div className={styles.statContent}>
                                <span className={styles.statNumber}>5,000+</span>
                                <span className={styles.statLabel}>Читателей</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Основной контент */}
                <div className={styles.mainContent}>
                    {/* Навигация */}
                    <div className={styles.navSection}>
                        <h4 className={styles.sectionTitle}>Навигация</h4>
                        <div className={styles.navLinks}>
                            <a href="/" className={styles.navLink}>Главная</a>
                            <a href="/library" className={styles.navLink}>Мои книги</a>
                            <a href="/skills" className={styles.navLink}>Мои навыки</a>
                            <a href="/recommendations" className={styles.navLink}>Рекомендации</a>
                            <a href="/stats" className={styles.navLink}>Статистика</a>
                        </div>
                    </div>

                    {/* О проекте */}
                    <div className={styles.aboutSection}>
                        <h4 className={styles.sectionTitle}>О проекте</h4>
                        <p className={styles.aboutText}>
                            Book Skills Tracker помогает отслеживать навыки, полученные из прочитанных книг.
                            Создавайте свою цифровую библиотеку и развивайтесь системно!
                        </p>
                    </div>

                    {/* Поддержка */}
                    <div className={styles.supportSection}>
                        <h4 className={styles.sectionTitle}>Поддержка</h4>
                        <div className={styles.contact}>
                            <a href="mailto:support@bookskillstracker.com" className={styles.contactLink}>
                                <Mail size={16} className={styles.contactIcon} />
                                support@bookskillstracker.com
                            </a>
                        </div>
                        <p className={styles.supportHours}>
                            Ответим в течение 24 часов
                        </p>
                    </div>
                </div>

                {/* Социальные сети */}
                <div className={styles.socialSection}>
                    <h4 className={styles.sectionTitle}>Мы в соцсетях</h4>
                    <div className={styles.socialLinks}>
                        <a
                            href="https://vk.com/bookskillstracker"
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`${styles.socialLink} ${styles.socialVk}`}
                            aria-label="ВКонтакте"
                            title="ВКонтакте"
                        >
                            <svg className={styles.socialIcon} viewBox="0 0 24 24">
                                <path d="M12.785 16.241s.288-.032.436-.194c.136-.149.131-.427.131-.427s-.019-1.304.57-1.496c.58-.189 1.325 1.26 2.115 1.818.597.422 1.05.329 1.05.329l2.111-.03s1.104-.07.581-.961c-.48-.815-1.351-1.729-1.351-1.729s-1.097-.949-2.237-.113c-.99.725-.78 1.231-.78 1.231s.239.395.606.746c.618.592 1.086.96 1.086.96l.001-.001z"/>
                            </svg>
                            ВКонтакте
                        </a>

                        <a
                            href="https://t.me/bookskillstracker"
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`${styles.socialLink} ${styles.socialTelegram}`}
                            aria-label="Telegram"
                            title="Telegram"
                        >
                            <svg className={styles.socialIcon} viewBox="0 0 24 24">
                                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69.01-.03.01-.14-.07-.2-.08-.06-.19-.04-.27-.02-.12.02-1.96 1.25-5.54 3.67-.52.36-.99.53-1.42.52-.47-.01-1.37-.26-2.03-.48-.82-.27-1.47-.42-1.42-.88.03-.24.37-.49 1.04-.75 4.08-1.77 6.8-2.94 8.15-3.51 3.88-1.62 4.69-1.9 5.21-1.91.12 0 .38.03.55.17.14.12.18.27.2.38-.01.06.01.24 0 .38z"/>
                            </svg>
                            Telegram
                        </a>

                        <a
                            href="https://youtube.com/@bookskillstracker"
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`${styles.socialLink} ${styles.socialYoutube}`}
                            aria-label="YouTube"
                            title="YouTube"
                        >
                            <svg className={styles.socialIcon} viewBox="0 0 24 24">
                                <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                            </svg>
                            YouTube
                        </a>

                        <a
                            href="https://github.com/bookskillstracker"
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`${styles.socialLink} ${styles.socialGithub}`}
                            aria-label="GitHub"
                            title="GitHub"
                        >
                            <svg className={styles.socialIcon} viewBox="0 0 24 24">
                                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                            </svg>
                            GitHub
                        </a>
                    </div>
                </div>

                {/* Нижняя часть */}
                <div className={styles.bottomSection}>
                    <div className={styles.copyright}>
                        <p>© {currentYear} Book Skills Tracker. Все права защищены.</p>
                        <p className={styles.madeWith}>
                            Сделано с <Heart size={14} className={styles.heartIcon} /> и <Coffee size={14} className={styles.coffeeIcon} /> для читателей
                        </p>
                    </div>

                    <div className={styles.legal}>
                        <a href="/privacy" className={styles.legalLink}>Политика конфиденциальности</a>
                        <a href="/terms" className={styles.legalLink}>Условия использования</a>
                        <a href="/cookies" className={styles.legalLink}>Cookie</a>
                    </div>
                </div>
            </div>
        </footer>
    );
}