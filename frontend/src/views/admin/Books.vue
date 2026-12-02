<template>
  <div class="d-flex flex-column gap-4 text-start">
    <!-- Header Toolbar -->
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-3">
      <div>
        <h4 class="font-serif fw-bold text-navy mb-0 d-flex align-items-center gap-2">
          <i class="bi bi-journal-bookmark-fill text-amber"></i>
          <span>Kho Sách Thư Viện</span>
        </h4>
      </div>

      <div class="d-flex align-items-center gap-2">
        <button type="button" class="btn btn-outline-navy btn-sm fw-bold d-inline-flex align-items-center gap-2 px-3 py-2 rounded-3" @click="exportExcel" :disabled="isExporting">
          <span v-if="isExporting" class="spinner-border spinner-border-sm"></span>
          <i v-else class="bi bi-file-earmark-excel-fill text-success"></i>
          <span>Xuất Excel</span>
        </button>

        <button type="button" class="btn btn-navy btn-sm fw-bold d-inline-flex align-items-center gap-2 px-3 py-2 rounded-3 shadow-xs" @click="openModal()">
          <i class="bi bi-plus-lg"></i>
          <span>Thêm Sách Mới</span>
        </button>
      </div>
    </div>

    <!-- Search Card -->
    <div class="bv-card p-3">
      <form @submit.prevent="handleSearch" class="row g-2">
        <div class="col-12 col-md-9">
          <div class="input-group">
            <span class="input-group-text bg-ivory border-warm text-muted">
              <i class="bi bi-search"></i>
            </span>
            <input type="text" class="form-control bv-input" v-model="searchQuery" placeholder="Nhập tên sách, tác giả hoặc từ khóa...">
          </div>
        </div>
        <div class="col-12 col-md-3 d-flex gap-2">
          <button type="submit" class="btn btn-navy fw-bold w-100">Tìm Kiếm</button>
          <button type="button" class="btn btn-outline-warm" @click="resetSearch" title="Đặt lại">
            <i class="bi bi-x-circle"></i>
          </button>
        </div>
      </form>
    </div>

    <!-- Books Table -->
    <div class="bv-card overflow-hidden">
      <div class="table-responsive">
        <table class="table table-hover align-middle mb-0">
          <thead class="bg-ivory text-muted border-bottom border-warm" style="font-size: 11px;">
            <tr>
              <th scope="col" class="ps-4 py-3">SÁCH & NĂM XB</th>
              <th scope="col" class="py-3">TÁC GIẢ</th>
              <th scope="col" class="py-3">NHÀ XUẤT BẢN</th>
              <th scope="col" class="py-3">ĐƠN GIÁ</th>
              <th scope="col" class="text-center py-3">KHO / SẴN CÓ</th>
              <th scope="col" class="text-end pe-4 py-3">THAO TÁC</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="isLoading">
              <td colspan="6" class="text-center py-5">
                <div class="spinner-border text-navy mx-auto mb-2" style="width: 2rem; height: 2rem;"></div>
                <div class="text-muted small fw-medium">Đang nạp danh sách sách...</div>
              </td>
            </tr>
            <tr v-else-if="books.length === 0">
              <td colspan="6" class="text-center py-5 text-muted">
                <i class="bi bi-inbox fs-1 d-block mb-2"></i>
                Không tìm thấy cuốn sách nào phù hợp.
              </td>
            </tr>
            <tr v-else v-for="book in books" :key="book._id">
              <td class="ps-4 py-3">
                <div class="d-flex align-items-center gap-3">
                  <img :src="getImageUrl(book.hinhAnh)" class="rounded-2 border border-warm bg-ivory flex-shrink-0" style="width: 42px; height: 58px; object-fit: cover;" @error="handleImageError">
                  <div>
                    <h6 class="mb-0 fw-bold text-navy text-truncate" style="max-width: 220px;">{{ book.tenSach }}</h6>
                    <span class="text-muted small" style="font-size: 11px;">Năm XB: <strong class="text-ink">{{ book.namXuatBan || 'N/A' }}</strong></span>
                  </div>
                </div>
              </td>
              <td class="py-3 text-ink fw-medium">{{ book.tacGia }}</td>
              <td class="py-3">
                <span class="badge bg-ivory text-navy border border-warm px-2.5 py-1.5 fw-semibold">
                  {{ book.maNXB?.tenNXB || 'Chưa cập nhật' }}
                </span>
              </td>
              <td class="py-3 fw-bold text-amber font-mono">{{ formatCurrency(book.donGia) }}</td>
              <td class="text-center py-3">
                <div class="d-inline-flex align-items-center gap-1 px-3 py-1 bg-ivory border border-warm rounded-pill small">
                  <span class="fw-bold text-navy">{{ book.soQuyen }}</span>
                  <span class="text-muted">/</span>
                  <span :class="book.soQuyenHienTai > 0 ? 'text-success fw-bold' : 'text-danger fw-bold'">
                    {{ book.soQuyenHienTai }}
                  </span>
                </div>
              </td>
              <td class="text-end pe-4 py-3">
                <div class="d-inline-flex align-items-center gap-1">
                  <button type="button" class="btn btn-sm btn-outline-warm text-navy px-2.5 py-1.5" @click="openModal(book)" title="Chỉnh sửa sách">
                    <i class="bi bi-pencil-square"></i>
                  </button>
                  <button type="button" class="btn btn-sm btn-outline-warm text-danger px-2.5 py-1.5" @click="deleteBook(book._id)" title="Xóa sách">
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
      <ul class="pagination pagination-sm shadow-xs border border-warm rounded-3 bg-white p-1 gap-1 m-0">
        <li class="page-item" :class="{ disabled: currentPage === 1 }">
          <button type="button" class="page-link border-0 text-ink bg-transparent rounded-2" @click="changePage(currentPage - 1)">Trước</button>
        </li>
        <li class="page-item" v-for="page in totalPages" :key="page">
          <button type="button" class="page-link border-0 rounded-2 fw-bold" :class="page === currentPage ? 'bg-navy text-white' : 'text-ink bg-transparent'" @click="changePage(page)">
            {{ page }}
          </button>
        </li>
        <li class="page-item" :class="{ disabled: currentPage === totalPages }">
          <button type="button" class="page-link border-0 text-ink bg-transparent rounded-2" @click="changePage(currentPage + 1)">Sau</button>
        </li>
      </ul>
    </nav>

    <!-- Book Modal -->
    <div class="modal fade" id="bookModal" tabindex="-1" aria-hidden="true">
      <div class="modal-dialog modal-lg modal-dialog-centered">
        <div class="modal-content border-0 rounded-4 shadow-lg overflow-hidden">
          <div class="modal-header bg-navy text-white border-bottom-0 py-3 px-4">
            <div class="d-flex align-items-center gap-2">
              <i class="bi bi-book-fill text-warning fs-5"></i>
              <h5 class="modal-title font-serif fw-bold text-white fs-6">
                {{ isEditing ? 'Chỉnh Sửa Thông Tin Sách' : 'Thêm Sách Mới Vào Kho' }}
              </h5>
            </div>
            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>

          <div class="modal-body p-4 text-start bg-white">
            <form @submit.prevent="saveBook" id="bookForm" class="row g-3">
              <div class="col-md-6">
                <label class="form-label text-navy fw-semibold small mb-1">Tên sách <span class="text-danger">*</span></label>
                <input type="text" class="form-control bv-input" v-model="formData.tenSach" placeholder="Nhập tên sách" required>
              </div>
              <div class="col-md-6">
                <label class="form-label text-navy fw-semibold small mb-1">Tác giả <span class="text-danger">*</span></label>
                <input type="text" class="form-control bv-input" v-model="formData.tacGia" placeholder="Nhập tên tác giả" required>
              </div>
              <div class="col-md-6">
                <label class="form-label text-navy fw-semibold small mb-1">Nhà Xuất Bản <span class="text-danger">*</span></label>
                <select class="form-select bv-input" v-model="formData.maNXB" required>
                  <option value="" disabled>-- Chọn nhà xuất bản --</option>
                  <option v-for="nxb in publishers" :key="nxb._id" :value="nxb._id">{{ nxb.tenNXB }}</option>
                </select>
              </div>
              <div class="col-md-6">
                <label class="form-label text-navy fw-semibold small mb-1">Năm xuất bản</label>
                <input type="number" class="form-control bv-input" v-model="formData.namXuatBan" min="1000">
              </div>
              <div class="col-md-6">
                <label class="form-label text-navy fw-semibold small mb-1">Đơn giá (VNĐ) <span class="text-danger">*</span></label>
                <input type="number" class="form-control bv-input" v-model="formData.donGia" min="0" required>
              </div>
              <div class="col-md-6">
                <label class="form-label text-navy fw-semibold small mb-1">Tổng số quyển <span class="text-danger">*</span></label>
                <input type="number" class="form-control bv-input" v-model="formData.soQuyen" min="1" required>
                <small v-if="isEditing" class="text-muted" style="font-size: 11px;">Số sách sẵn có sẽ tự động điều chỉnh tương ứng.</small>
              </div>
              <div class="col-12">
                <label class="form-label text-navy fw-semibold small mb-1">Ảnh bìa sách</label>
                <input type="file" class="form-control bv-input" accept="image/*" @change="handleFileUpload">
                <div class="mt-2 d-flex align-items-center gap-3" v-if="imagePreview || formData.hinhAnh">
                  <img :src="imagePreview || getImageUrl(formData.hinhAnh)" class="rounded border border-warm shadow-xs" style="height: 75px; width: 55px; object-fit: cover;" @error="handleImageError">
                  <span class="text-success small fw-semibold"><i class="bi bi-check-circle-fill me-1"></i>Xem trước ảnh bìa</span>
                </div>
              </div>
            </form>
          </div>

          <div class="modal-footer bg-ivory border-top border-warm py-3 px-4">
            <button type="button" class="btn btn-outline-warm fw-semibold" data-bs-dismiss="modal">Hủy bỏ</button>
            <button type="submit" form="bookForm" class="btn btn-navy fw-bold px-4 shadow-xs" :disabled="isSaving">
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
import { getImageUrl, handleImageError, formatCurrency } from '../../utils/formatters';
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
  tenSach: '',
  tacGia: '',
  maNXB: '',
  donGia: 0,
  soQuyen: 1,
  namXuatBan: new Date().getFullYear(),
  hinhAnh: '',
});

const fetchBooks = async () => {
  isLoading.value = true;
  try {
    const res = await api.get('/books', {
      params: { page: currentPage.value, limit: 10, search: searchQuery.value },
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
    books.value = [];
  } finally {
    isLoading.value = false;
  }
};

const fetchPublishers = async () => {
  try {
    const res = await api.get('/publishers');
    publishers.value = res.data?.data || res.data;
  } catch (error) {}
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
    formData.value = {
      tenSach: '',
      tacGia: '',
      maNXB: '',
      donGia: 0,
      soQuyen: 1,
      namXuatBan: new Date().getFullYear(),
      hinhAnh: '',
    };
  }

  const modalElement = document.getElementById('bookModal');
  if (!modalInstance && modalElement) modalInstance = new Modal(modalElement);
  if (modalInstance) modalInstance.show();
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
    if (imageFile.value) {
      const formDataUpload = new FormData();
      formDataUpload.append('image', imageFile.value);
      const uploadRes = await api.post('/upload', formDataUpload);
      formData.value.hinhAnh = uploadRes.data.data.imageUrl;
    }

    const payload = { ...formData.value };
    if (payload.maNXB && typeof payload.maNXB === 'object') {
      payload.maNXB = payload.maNXB._id || payload.maNXB;
    }

    if (isEditing.value) {
      await api.put(`/books/${currentId.value}`, payload);
      notify.toastSuccess('Đã cập nhật thông tin sách thành công!');
    } else {
      await api.post('/books', payload);
      notify.toastSuccess('Đã thêm sách mới vào kho thành công!');
    }

    if (modalInstance) modalInstance.hide();
    fetchBooks();
  } catch (error) {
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
  });

  if (confirmed) {
    try {
      await api.delete(`/books/${id}`);
      notify.toastSuccess('Sách đã được ẩn khỏi kho thành công.');
      fetchBooks();
    } catch (error) {
      notify.toastError(error.response?.data?.message || 'Không thể xóa sách.');
    }
  }
};

const exportExcel = async () => {
  isExporting.value = true;
  try {
    const response = await api.get('/stats/export/books', { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'BaoCao_Sach.xlsx');
    document.body.appendChild(link);
    link.click();
    link.remove();
    notify.toastSuccess('Đã xuất file báo cáo Excel thành công!');
  } catch (error) {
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
