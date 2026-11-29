import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '../store/auth.store';
import Profile from '../views/Profile.vue';

const routes = [
    {
        path: '/login',
        name: 'Login',
        component: () => import('../views/user/Login.vue'),
        meta: { requiresGuest: true }
    },
    {
        path: '/register',
        name: 'Register',
        component: () => import('../views/user/Register.vue'),
        meta: { requiresGuest: true }
    },
    {
        path: '/',
        component: () => import('../components/UserLayout.vue'),
        children: [
            {
                path: '',
                name: 'Home',
                component: () => import('../views/user/Home.vue'),
            },
            {
                path: 'about',
                name: 'About',
                component: () => import('../views/user/About.vue'),
            },
            {
                path: 'contact',
                name: 'Contact',
                component: () => import('../views/user/Contact.vue'),
            },
            {
                path: 'books',
                name: 'BooksCatalog',
                component: () => import('../views/user/BooksCatalog.vue'),
            },
            {
                path: 'books/:id',
                name: 'BookDetail',
                component: () => import('../views/user/BookDetail.vue'),
            },
            {
                path: 'cart',
                name: 'Cart',
                component: () => import('../views/user/Cart.vue'),
                meta: { requiresAuth: true }
            },
            {
                path: 'history',
                name: 'History',
                component: () => import('../views/user/History.vue'),
                meta: { requiresAuth: true }
            },
            {
                path: 'profile',
                name: 'UserProfile',
                component: Profile,
                meta: { requiresAuth: true }
            }
        ]
    },
    // --- KHU VỰC ADMIN ---
    {
        path: '/admin',
        component: () => import('../components/AdminLayout.vue'),
        meta: { requiresAuth: true, role: 'admin' },
        children: [
            {
                path: '',
                name: 'AdminDashboard',
                component: () => import('../views/admin/Dashboard.vue'),
            },
            {
                path: 'settings',
                name: 'AdminSettings',
                component: () => import('../views/admin/Settings.vue'),
            },
            {
                path: 'books',
                name: 'AdminBooks',
                component: () => import('../views/admin/Books.vue'),
            },
            {
                path: 'publishers',
                name: 'AdminPublishers',
                component: () => import('../views/admin/Publishers.vue'),
            },
            {
                path: 'readers',
                name: 'AdminReaders',
                component: () => import('../views/admin/Readers.vue'),
            },
            {
                path: 'borrows',
                name: 'AdminBorrows',
                component: () => import('../views/admin/Borrows.vue'),
            },
            {
                path: 'profile',
                name: 'AdminProfile',
                component: Profile
            }
        ]
    }
];

const router = createRouter({
    history: createWebHistory(),
    routes,
});

router.beforeEach((to, from, next) => {
    const authStore = useAuthStore();

    // Kiểm tra trang yêu cầu quyền Admin
    const requiresAdmin = to.matched.some(record => record.meta.role === 'admin' || record.meta.requiresAdmin);

    if (requiresAdmin) {
        if (!authStore.isAuthenticated || !authStore.isAdmin) {
            return next('/login');
        }
        return next();
    }

    const requiresAuth = to.matched.some(record => record.meta.requiresAuth);
    if (requiresAuth && !authStore.isAuthenticated) {
        return next('/login');
    }

    const requiresGuest = to.matched.some(record => record.meta.requiresGuest);
    if (requiresGuest && authStore.isAuthenticated) {
        return next(authStore.isAdmin ? '/admin' : '/');
    }

    next();
});

export default router;
