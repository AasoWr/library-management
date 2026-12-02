const API_BASE_URL = 'http://localhost:3000';

export const DEFAULT_BOOK_COVER =
    'data:image/svg+xml;charset=UTF-8,%3Csvg%20width%3D%22120%22%20height%3D%22160%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Crect%20width%3D%22120%22%20height%3D%22160%22%20fill%3D%22%23EDE8DF%22%2F%3E%3Ctext%20x%3D%2260%22%20y%3D%2284%22%20text-anchor%3D%22middle%22%20fill%3D%22%231E3A5F%22%20font-family%3D%22sans-serif%22%20font-size%3D%2211%22%20font-weight%3D%22600%22%3EBookVault%3C%2Ftext%3E%3C%2Fsvg%3E';

export const getImageUrl = (path, fallback = DEFAULT_BOOK_COVER) => {
    if (!path) return fallback;
    if (path.startsWith('http') || path.startsWith('data:')) return path;
    return path.startsWith('/') ? `${API_BASE_URL}${path}` : `${API_BASE_URL}/${path}`;
};

export const handleImageError = (event, fallback = DEFAULT_BOOK_COVER) => {
    event.target.onerror = null;
    event.target.src = fallback;
};

export const formatCurrency = (val) => {
    if (!val && val !== 0) return '0 ₫';
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);
};

export const formatDate = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
    });
};

export const isOverdue = (hanTraString) => {
    if (!hanTraString) return false;
    const hanTra = new Date(hanTraString);
    const today = new Date();
    hanTra.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);
    return hanTra < today;
};
