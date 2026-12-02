import axios from 'axios';
import Swal from 'sweetalert2';

const api = axios.create({
    baseURL: 'http://localhost:3000/api',
    headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
    },
});

api.interceptors.request.use(
    (config) => {
        const authState = JSON.parse(localStorage.getItem('auth') || '{}');
        const token = authState.token;
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        if (config.data instanceof FormData) {
            delete config.headers['Content-Type'];
        }
        return config;
    },
    (error) => Promise.reject(error)
);

api.interceptors.response.use(
    (response) => response,
    (error) => {
        const status = error.response ? error.response.status : null;
        const message = error.response?.data?.message || 'Có lỗi xảy ra, vui lòng thử lại!';
        const isLoginRequest = error.config?.url?.includes('/auth/login');

        if (status === 401 && !isLoginRequest) {
            localStorage.removeItem('auth');
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        } else if (status !== 404 && !isLoginRequest) {
            Swal.fire({
                icon: 'error',
                title: 'Thông báo lỗi',
                text: message,
                confirmButtonColor: '#1E3A5F',
            });
        }

        return Promise.reject(error);
    }
);

export default api;
