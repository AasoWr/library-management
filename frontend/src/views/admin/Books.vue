<template>
    <div class="d-flex flex-column gap-4">
        
        <!-- Header Toolbar -->
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-3">
            <div>
                <h4 class="fw-bold text-slate-800 mb-1 d-flex align-items-center gap-2">
                    <i class="bi bi-journal-bookmark-fill text-teal" style="color: #0d9488;"></i>
                    <span>Kho Sách Thư Viện</span>
                </h4>
            </div>

            <div class="d-flex align-items-center gap-2">
                <button type="button" class="btn btn-emerald-outline btn-sm fw-bold d-inline-flex align-items-center gap-2 px-3 py-2 border rounded-3 text-emerald-700 bg-white hover-bg-emerald-50"
                    @click="exportExcel" :disabled="isExporting" style="color: #047857; border-color: #a7f3d0;">
                    <span v-if="isExporting" class="spinner-border spinner-border-sm"></span>
                    <i v-else class="bi bi-file-earmark-excel-fill text-emerald-600" style="color: #059669;"></i> 
                    <span>Xuất Excel</span>
                </button>

                <button type="button" class="btn btn-teal btn-sm fw-bold d-inline-flex align-items-center gap-2 px-3.5 py-2 rounded-3 text-white shadow-xs"
                    @click="openModal()" style="background-color: #0d9488; border-color: #0d9488;">
                    <i class="bi bi-plus-lg fs-6"></i>
                    <span>Thêm Sách Mới</span>
                </button>
            </div>
        </div>

        <!-- Search & Filter Card -->
        <div class="card border-0 shadow-xs rounded-3 bg-white">
            <div class="card-body p-3">
                <form @submit.prevent="handleSearch" class="row g-2">
                    <div class="col-12 col-md-9">
                        <div class="input-group">
                            <span class="input-group-text bg-slate-50 border-slate-200 text-slate-400">
                                <i class="bi bi-search"></i>
                            </span>
                            <input type="text" class="form-control border-slate-200 bg-white text-slate-800" v-model="searchQuery"
                                placeholder="Nhập tên sách, tác giả hoặc từ khóa để tìm kiếm...">
                        </div>
                    </div>
                    <div class="col-12 col-md-3 d-flex gap-2">
                        <button type="submit" class="btn btn-teal fw-bold w-100 text-white shadow-xs" style="background-color: #0d9488; border-color: #0d9488;">
                            Tìm Kiếm
                        </button>
                        <button type="button" class="btn btn-light border text-slate-600" @click="resetSearch" title="Đặt lại tìm kiếm">
                            <i class="bi bi-x-circle"></i>
                        </button>
                    </div>
                </form>
            </div>
        </div>

        <!-- Books Table Card -->
        <div class="card border-0 shadow-xs rounded-3 bg-white overflow-hidden">
            <div class="table-responsive">
                <table class="table table-hover align-middle mb-0">
                    <thead class="bg-slate-50 text-slate-500 border-bottom" style="font-size: 11px;">
                        <tr>
                            <th scope="col" class="ps-4 py-3">SÁCH & NĂM XB</th>
                            <th scope="col" class="py-3">TÁC GIẢ</th>
                            <th scope="col" class="py-3">NHÀ XUẤT BẢN</th>
                            <th scope="col" class="py-3">ĐƠN GIÁ</th>
                            <th scope="col" class="text-center py-3">KHO / SẴN CÓ</th>
                            <th scope="col" class="text-end pe-4 py-3">THAO TÁC</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y text-slate-700">
                        <tr v-if="isLoading">
                            <td colspan="6" class="text-center py-5">
                                <div class="spinner-border text-teal mx-auto mb-2" style="width: 2rem; height: 2rem; color: #0d9488;"></div>
                                <div class="text-slate-400 small fw-medium">Đang nạp danh sách sách...</div>
                            </td>
                        </tr>

                        <tr v-else-if="books.length === 0">
                            <td colspan="6" class="text-center py-5 text-slate-400">
                                <i class="bi bi-inbox fs-1 d-block mb-2 text-slate-300"></i>
                                Không tìm thấy cuốn sách nào khớp với yêu cầu.
                            </td>
                        </tr>

                        <tr v-else v-for="book in books" :key="book._id">
                            <td class="ps-4 py-3">
                                <div class="d-flex align-items-center gap-3">
                                    <img :src="getImageUrl(book.hinhAnh)" class="rounded-2 border bg-slate-50 flex-shrink-0"
                                        style="width: 42px; height: 58px; object-fit: cover;" @error="handleImageError">
                                    <div>
                                        <h6 class="mb-0 fw-bold text-slate-800 text-truncate" style="max-width: 220px;">
                                            {{ book.tenSach }}
                                        </h6>
                                        <span class="text-slate-400 small" style="font-size: 11px;">
                                            Năm xuất bản: <strong class="text-slate-600">{{ book.namXuatBan || 'N/A' }}</strong>
                                        </span>
                                    </div>
                                </div>
                            </td>

                            <td class="py-3 text-slate-700 fw-medium">
                                {{ book.tacGia }}
                            </td>

                            <td class="py-3">
                                <span class="badge bg-slate-100 text-slate-700 border border-slate-200 px-2.5 py-1.5 fw-semibold">
                                    {{ book.maNXB?.tenNXB || 'Chưa cập nhật' }}
                                </span>
                            </td>

                            <td class="py-3 fw-bold text-emerald-700 font-mono" style="color: #047857;">
                                {{ formatCurrency(book.donGia) }}
                            </td>

                            <td class="text-center py-3">
                                <div class="d-inline-flex align-items-center gap-1.5 px-3 py-1 bg-slate-50 border rounded-pill small">
                                    <span class="fw-bold text-slate-800" title="Tổng số sách nhập kho">{{ book.soQuyen }}</span>
                                    <span class="text-slate-400">/</span>
                                    <span :class="book.soQuyenHienTai > 0 ? 'text-teal-700 fw-bold' : 'text-red-600 fw-bold'" 
                                          :style="{ color: book.soQuyenHienTai > 0 ? '#0d9488' : '#dc2626' }"
                                          title="Số sách hiện đang sẵn có">
                                        {{ book.soQuyenHienTai }}
                                    </span>
                                </div>
                            </td>

                            <td class="text-end pe-4 py-3">
                                <div class="d-inline-flex align-items-center gap-1">
                                    <button type="button" class="btn btn-sm btn-white text-teal border border-slate-200 shadow-2xs hover-bg-teal-50 px-2.5 py-1.5"
                                        @click="openModal(book)" title="Chỉnh sửa sách" style="color: #0d9488;">
                                        <i class="bi bi-pencil-square"></i>
                                    </button>

                                    <button type="button" class="btn btn-sm btn-white text-red-600 border border-slate-200 shadow-2xs hover-bg-red-50 px-2.5 py-1.5"
                                        @click="deleteBook(book._id)" title="Xóa sách" style="color: #dc2626;">
                                        <i class="bi bi-trash3"></i>
                                    </button>
                                </div>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>

        <!-- Pagination -->
        <nav v-if="totalPages > 1 && !isLoading" class="d-flex justify-content-center mt-2">
            <ul class="pagination pagination-sm shadow-xs m-0">
                <li class="page-item" :class="{ disabled: currentPage === 1 }">
                    <button type="button" class="page-link text-slate-700" @click="changePage(currentPage - 1)">Trở lại</button>
                </li>
                <li class="page-item" v-for="page in totalPages" :key="page" :class="{ active: page === currentPage }">
                    <button type="button" class="page-link" 
                        :style="{ backgroundColor: page === currentPage ? '#0d9488' : '', borderColor: page === currentPage ? '#0d9488' : '' }"
                        @click="changePage(page)">{{ page }}</button>
                </li>
                <li class="page-item" :class="{ disabled: currentPage === totalPages }">
                    <button type="button" class="page-link text-slate-700" @click="changePage(currentPage + 1)">Tiếp theo</button>
                </li>
            </ul>
        </nav>

        <!-- Book Edit / Create Modal -->
        <div class="modal fade" id="bookModal" tabindex="-1" aria-hidden="true">
            <div class="modal-dialog modal-lg modal-dialog-centered">
                <div class="modal-content border-0 rounded-3 shadow-lg">
                    
                    <div class="modal-header bg-slate-900 text-white border-bottom-0 py-3 px-4">
                        <div class="d-flex align-items-center gap-2">
                            <i class="bi bi-book-fill text-teal-400 fs-5" style="color: #2dd4bf;"></i>
                            <h5 class="modal-title fw-bold text-white fs-6">
                                {{ isEditing ? 'Chỉnh Sửa Thông Tin Sách' : 'Thêm Sách Mới Vào Kho' }}
                            </h5>
                        </div>
                        <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
                    </div>

                    <div class="modal-body p-4 text-start">
                        <form @submit.prevent="saveBook" id="bookForm" class="row g-3">
                            <div class="col-md-6">
                                <label class="form-label text-slate-700 fw-semibold small mb-1">Tên sách <span class="text-danger">*</span></label>
                                <input type="text" class="form-control bg-slate-50 border-slate-200" v-model="formData.tenSach" placeholder="Nhập tên sách" required>
                            </div>

                            <div class="col-md-6">
                                <label class="form-label text-slate-700 fw-semibold small mb-1">Tác giả <span class="text-danger">*</span></label>
                                <input type="text" class="form-control bg-slate-50 border-slate-200" v-model="formData.tacGia" placeholder="Nhập tên tác giả" required>
                            </div>

                            <div class="col-md-6">
                                <label class="form-label text-slate-700 fw-semibold small mb-1">Nhà Xuất Bản <span class="text-danger">*</span></label>
                                <select class="form-select bg-slate-50 border-slate-200" v-model="formData.maNXB" required>
                                    <option value="" disabled>-- Chọn nhà xuất bản --</option>
                                    <option v-for="nxb in publishers" :key="nxb._id" :value="nxb._id">{{ nxb.tenNXB }}</option>
                                </select>
                            </div>

                            <div class="col-md-6">
                                <label class="form-label text-slate-700 fw-semibold small mb-1">Năm xuất bản</label>
                                <input type="number" class="form-control bg-slate-50 border-slate-200" v-model="formData.namXuatBan" min="1000">
                            </div>

                            <div class="col-md-6">
                                <label class="form-label text-slate-700 fw-semibold small mb-1">Đơn giá (VNĐ) <span class="text-danger">*</span></label>
                                <input type="number" class="form-control bg-slate-50 border-slate-200" v-model="formData.donGia" min="0" required>
                            </div>

                            <div class="col-md-6">
                                <label class="form-label text-slate-700 fw-semibold small mb-1">Tổng số quyển (Nhập kho) <span class="text-danger">*</span></label>
                                <input type="number" class="form-control bg-slate-50 border-slate-200" v-model="formData.soQuyen" min="1" required>
                                <small v-if="isEditing" class="text-slate-400" style="font-size: 11px;">Số sách sẵn có sẽ tự động được điều chỉnh tương ứng.</small>
                            </div>

                            <div class="col-12">
                                <label class="form-label text-slate-700 fw-semibold small mb-1">Ảnh bìa sách</label>
                                <input type="file" class="form-control bg-slate-50 border-slate-200" accept="image/*" @change="handleFileUpload">
                                <div class="mt-2 d-flex align-items-center gap-3" v-if="imagePreview || formData.hinhAnh">
                                    <img :src="imagePreview || getImageUrl(formData.hinhAnh)" class="rounded border shadow-xs" style="height: 75px; width: 55px; object-fit: cover;" @error="handleImageError">
                                    <span class="text-emerald-700 small fw-semibold" style="color: #047857;"><i class="bi bi-check-circle-fill me-1"></i>Xem trước ảnh bìa</span>
                                </div>
                            </div>
                        </form>
                    </div>

                    <div class="modal-footer bg-slate-50 border-top-0 py-3 px-4">
                        <button type="button" class="btn btn-light border text-slate-600 fw-semibold" data-bs-dismiss="modal">Hủy bỏ</button>
                        <button type="submit" form="bookForm" class="btn btn-teal fw-bold px-4 text-white shadow-xs" :disabled="isSaving" style="background-color: #0d9488; border-color: #0d9488;">
                            <span v-if="isSaving" class="spinner-border spinner-border-sm me-2"></span>
                            {{ isEditing ? 'Cập Nhật Sách' : 'Thêm Mới Về Kho' }}
                        </button>
                    </div>

                </div>
            </div>
        </div>

    </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import api from '../../services/api';
import notify from '../../utils/notify';
import { Modal } from 'bootstrap';




const books = ref([]);
const publishers = ref([]);
const searchQuery = ref('');
const isLoading = ref(true);
const isSaving = ref(false);
const isExporting = ref(false);

const currentPage = ref(1);
const totalPages = ref(1);

let modalInstance = null;
const isEditing = ref(false);
const currentId = ref(null);
const imageFile = ref(null);
const imagePreview = ref(null);

const formData = ref({
    tenSach: '', tacGia: '', maNXB: '', donGia: 0, soQuyen: 1, namXuatBan: new Date().getFullYear(), hinhAnh: ''
});

const formatCurrency = (val) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val || 0);
const defaultImage = 'data:image/svg+xml;charset=UTF-8,%3Csvg%20width%3D%2250%22%20height%3D%2270%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Crect%20width%3D%22100%25%22%20height%3D%22100%25%22%20fill%3D%22%23e2e8f0%22%2F%3E%3Ctext%20x%3D%2250%25%22%20y%3D%2250%25%22%20font-family%3D%22sans-serif%22%20font-size%3D%2210%22%20fill%3D%22%2364748b%22%20text-anchor%3D%22middle%22%20dy%3D%22.3em%22%3ENo%20Cover%3C%2Ftext%3E%3C%2Fsvg%3E';

const getImageUrl = (path) => {
    if (!path) return defaultImage;
    if (path.startsWith('http') || path.startsWith('data:')) return path;
    const baseUrl = 'http://localhost:3000';
    return path.startsWith('/') ? `${baseUrl}${path}` : `${baseUrl}/${path}`;
};

const handleImageError = (e) => {
    e.target.onerror = null;
    e.target.src = defaultImage;
};

const fetchBooks = async () => {
    isLoading.value = true;
    try {
        const res = await api.get(`/books`, {
            params: {
                page: currentPage.value,
                limit: 10,
                search: searchQuery.value
            }
        });

        if (res.data?.data?.books) {
            books.value = res.data.data.books;
            totalPages.value = res.data.data.totalPages;
            currentPage.value = res.data.data.currentPage;
        } else {
            books.value = res.data?.data || res.data;
            totalPages.value = 1;
        }
    } catch (error) {
        console.error("Lỗi lấy danh sách sách:", error);
    } finally {
        isLoading.value = false;
    }
};

const fetchPublishers = async () => {
    try {
        const res = await api.get('/publishers');
        publishers.value = res.data?.data || res.data;
    } catch (error) { console.error(error); }
};

const handleSearch = () => {
    currentPage.value = 1;
    fetchBooks();
};

const resetSearch = () => {
    searchQuery.value = '';
    currentPage.value = 1;
    fetchBooks();
};

const changePage = (page) => {
    if (page >= 1 && page <= totalPages.value) {
        currentPage.value = page;
        fetchBooks();
    }
};

const openModal = (book = null) => {
    imageFile.value = null;
    imagePreview.value = null;

    if (book) {
        isEditing.value = true;
        currentId.value = book._id;
        formData.value = { ...book, maNXB: book.maNXB?._id || '' };
    } else {
        isEditing.value = false;
        currentId.value = null;
        formData.value = { tenSach: '', tacGia: '', maNXB: '', donGia: 0, soQuyen: 1, namXuatBan: new Date().getFullYear(), hinhAnh: '' };
    }

    const modalElement = document.getElementById('bookModal');
    if (!modalInstance && modalElement) {
        modalInstance = new Modal(modalElement);
    }
    if (modalInstance) {
        modalInstance.show();
    }
};

const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
        imageFile.value = file;
        imagePreview.value = URL.createObjectURL(file);
    }
};

const saveBook = async () => {
    isSaving.value = true;
    try {
        // Upload ảnh nếu có file mới
        // Phải xóa Content-Type mặc định (application/json) bằng cách xóa key để browser tự động thiết lập multipart/form-data
        if (imageFile.value) {
            const formDataUpload = new FormData();
            formDataUpload.append('image', imageFile.value);
            const uploadRes = await api.post('/upload', formDataUpload, {
                headers: { 'Content-Type': null } // Sẽ bị loại bỏ để browser tự set
            });
            formData.value.hinhAnh = uploadRes.data.data.imageUrl;
        }

        // Chuẩn hóa payload: chỉ gửi _id của NXB (không gửi object lồng nhau)
        const payload = { ...formData.value };
        if (payload.maNXB && typeof payload.maNXB === 'object') {
            payload.maNXB = payload.maNXB._id || payload.maNXB;
        }

        if (isEditing.value) {
            await api.put(`/books/${currentId.value}`, payload);
            notify.toastSuccess(`Đã cập nhật thông tin sách thành công!`, '');
        } else {
            await api.post('/books', payload);
            notify.toastSuccess(`Đã thêm sách mới vào kho thành công!`, '');
        }

        if (modalInstance) modalInstance.hide();
        fetchBooks();
    } catch (error) {
        console.error("Lỗi lưu sách:", error);
        notify.toastError(error.response?.data?.message || 'Không thể lưu thông tin sách.');
    } finally {
        isSaving.value = false;
    }
};

const deleteBook = async (id) => {
    const confirmed = await notify.confirm({
        title: 'Xóa sách này?',
        text: 'Sách sẽ bị ẩn khỏi hệ thống nhưng vẫn lưu lịch sử mượn trả.',
        confirmText: 'Xóa sách',
        cancelText: 'Hủy bỏ',
        confirmButtonColor: '#ef4444'
    });

    if (confirmed) {
        try {
            await api.delete(`/books/${id}`);
            notify.toastSuccess('Sách đã được ẩn khỏi kho thành công.');
            fetchBooks();
        } catch (error) { 
            console.error(error); 
            notify.toastError(error.response?.data?.message || 'Không thể xóa sách.');
        }
    }
};

const exportExcel = async () => {
    isExporting.value = true;
    try {
        const response = await api.get('/stats/export/books', {
            responseType: 'blob'
        });

        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', 'BaoCao_Sach.xlsx');
        document.body.appendChild(link);
        link.click();
        link.remove();
        notify.toastSuccess('Đã xuất file báo cáo Excel thành công!', 'Xuất báo cáo');
    } catch (error) {
        console.error("Export error:", error);
        notify.toastError('Không thể xuất báo cáo Excel.');
    } finally {
        isExporting.value = false;
    }
};

onMounted(() => {
    fetchBooks();
    fetchPublishers();
});
</script>

<style scoped>
.bg-slate-50 { background-color: #f8fafc; }
.bg-slate-100 { background-color: #f1f5f9; }
.bg-slate-900 { background-color: #0f172a; }

.border-slate-200 { border-color: #e2e8f0 !important; }

.text-slate-700 { color: #334155 !important; }
.text-slate-800 { color: #1e293b !important; }

.shadow-xs { box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05); }
.shadow-2xs { box-shadow: 0 1px 1px 0 rgba(0, 0, 0, 0.03); }

.font-mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }

.hover-bg-teal-50:hover { background-color: #f0fdf4 !important; }
.hover-bg-red-50:hover { background-color: #fef2f2 !important; }
.hover-bg-emerald-50:hover { background-color: #ecfdf5 !important; }
</style>
