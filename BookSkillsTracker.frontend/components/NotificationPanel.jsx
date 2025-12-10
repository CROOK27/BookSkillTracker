import React from 'react';
import { Bell, Check, AlertCircle, Info, CheckCircle } from 'lucide-react';
import styles from '../styles/NotificationPanel.module.css';

export default function NotificationPanel({ 
    notifications, 
    onNotificationClick 
}) {
    const getIcon = (type) => {
        switch (type) {
            case 'success':
                return <CheckCircle size={16} className={styles.successIcon} />;
            case 'warning':
                return <AlertCircle size={16} className={styles.warningIcon} />;
            case 'error':
                return <AlertCircle size={16} className={styles.errorIcon} />;
            default:
                return <Info size={16} className={styles.infoIcon} />;
        }
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
        
        if (diffInHours < 1) {
            return 'Только что';
        } else if (diffInHours < 24) {
            return `${diffInHours} ч назад`;
        } else {
            return date.toLocaleDateString('ru-RU', {
                day: 'numeric',
                month: 'short',
                hour: '2-digit',
                minute: '2-digit'
            });
        }
    };

    if (notifications.length === 0) {
        return (
            <div className={styles.panel}>
                <div className={styles.empty}>
                    <Bell size={24} className={styles.emptyIcon} />
                    <p className={styles.emptyText}>Нет уведомлений</p>
                </div>
            </div>
        );
    }

    return (
        <div className={styles.panel}>
            <div className={styles.header}>
                <h3 className={styles.title}>Уведомления</h3>
                <span className={styles.count}>
                    {notifications.filter(n => !n.read).length} новых
                </span>
            </div>

            <div className={styles.notifications}>
                {notifications.map((notification) => (
                    <div 
                        key={notification.id} 
                        className={`${styles.notification} ${notification.read ? styles.read : styles.unread}`}
                        onClick={() => onNotificationClick(notification.id)}
                    >
                        <div className={styles.icon}>
                            {getIcon(notification.type)}
                        </div>
                        <div className={styles.content}>
                            <h4 className={styles.notificationTitle}>{notification.title}</h4>
                            <p className={styles.message}>{notification.message}</p>
                            <span className={styles.time}>{formatDate(notification.createdAt)}</span>
                        </div>
                        {!notification.read && (
                            <div className={styles.unreadDot} />
                        )}
                    </div>
                ))}
            </div>

            <button className={styles.markAllButton}>
                <Check size={16} />
                Отметить все как прочитанные
            </button>
        </div>
    );
}