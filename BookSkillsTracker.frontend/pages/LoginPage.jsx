// LoginPage.jsx
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authApi } from "../api/api";
import styles from "../styles/LoginPage.module.css";

export default function LoginPage({ onLogin }) {
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [rememberMe, setRememberMe] = useState(false);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (!email.trim() || !password.trim()) {
            setError("Введите email и пароль");
            return;
        }

        setLoading(true);

        const response = await authApi.login(email.trim(), password, rememberMe);

        if (!response.success) {
            setError(response.error || "Ошибка авторизации");
            setLoading(false);
            return;
        }

        // Вызов колбэка от App.jsx (передаём токены)
        if (onLogin) {
            onLogin(response.data);
        }

        // Редирект
        navigate("/");
    };

    return (
        <div className={styles.page}>
            <main className={styles.main}>
                <div className={styles.container}>
                    <div className={styles.loginCard}>
                        <h1 className={styles.title}>Вход в Book Skills Tracker</h1>
                        <p className={styles.subtitle}>
                            Добро пожаловать! Войдите, чтобы продолжить работу с библиотекой 📚
                        </p>

                        {error && <div className={styles.errorMessage}>⚠ {error}</div>}

                        <form onSubmit={handleSubmit} className={styles.form}>
                            <div className={styles.formGroup}>
                                <label className={styles.label}>Email *</label>
                                <input
                                    type="email"
                                    className={styles.input}
                                    placeholder="Введите email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>

                            <div className={styles.formGroup}>
                                <label className={styles.label}>Пароль *</label>
                                <input
                                    type="password"
                                    className={styles.input}
                                    placeholder="Введите пароль"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                            </div>

                            <div className={styles.rememberMe}>
                                <input
                                    type="checkbox"
                                    id="rememberMe"
                                    checked={rememberMe}
                                    onChange={(e) => setRememberMe(e.target.checked)}
                                />
                                <label htmlFor="rememberMe">Запомнить меня</label>
                            </div>

                            <button
                                type="submit"
                                className={styles.submitButton}
                                disabled={loading}
                            >
                                {loading ? "Вход..." : "Войти"}
                            </button>
                        </form>

                        <div className={styles.bottomSection}>
                            <p>
                                Нет аккаунта?{" "}
                                <Link to="/register" className={styles.link}>
                                    Зарегистрироваться
                                </Link>
                            </p>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
