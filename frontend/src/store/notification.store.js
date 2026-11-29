import { defineStore } from 'pinia';

export const useNotificationStore = defineStore('notification', {
    state: () => ({
        notifications: [],
    }),
    getters: {
        unreadCount: (state) => state.notifications.filter(n => !n.isRead).length,
    },
    actions: {
        addNotification({ title, message, type = 'info', icon = 'bi-info-circle text-teal' }) {
            const timeString = new Date().toLocaleTimeString('vi-VN', {
                hour: '2-digit',
                minute: '2-digit'
            });
            this.notifications.unshift({
                id: Date.now() + Math.random().toString(36).substr(2, 9),
                title,
                message,
                type,
                icon,
                isRead: false,
                time: timeString
            });
        },
        markAsRead(id) {
            const notif = this.notifications.find(n => n.id === id);
            if (notif) {
                notif.isRead = true;
            }
        },
        markAllAsRead() {
            this.notifications.forEach(n => {
                n.isRead = true;
            });
        },
        clearAll() {
            this.notifications = [];
        }
    },
    persist: true
});
