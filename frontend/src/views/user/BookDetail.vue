<template>
  <div class="pt-2 text-start">
    <!-- Breadcrumb -->
    <nav aria-label="breadcrumb" class="mb-4">
      <ol class="breadcrumb small mb-0">
        <li class="breadcrumb-item"><router-link to="/" class="text-muted">Trang chủ</router-link></li>
        <li class="breadcrumb-item"><router-link to="/books" class="text-muted">Tủ sách</router-link></li>
        <li class="breadcrumb-item active text-navy fw-semibold" aria-current="page">{{ book?.tenSach || 'Chi tiết sách' }}</li>
      </ol>
    </nav>

    <div v-if="isLoading" class="text-center py-5 bv-card">
      <div class="spinner-border text-navy" role="status"></div>
      <p class="mt-3 text-muted small fw-semibold mb-0">Đang tải thông tin sách...</p>
    </div>

    <div v-else-if="book" class="bv-card p-4 p-lg-5">
      <div class="row g-4 g-lg-5 align-items-start">
        <!-- Cover -->
        <div class="col-12 col-md-5 d-flex justify-content-center">
          <div class="w-100 rounded-4 bg-ivory border border-warm p-4 text-center">
            <img :src="getImageUrl(book.hinhAnh)" class="img-fluid rounded-3 shadow-sm" style="max-height: 420px; object-fit: contain;" :alt="book.tenSach" @error="handleImageError">
          </div>
        </div>

        <!-- Detail -->
        <div class="col-12 col-md-7">
          <div class="d-flex flex-wrap align-items-center gap-2 mb-3">
            <span class="badge rounded-pill px-3 py-2 bg-amber-soft text-amber fw-bold" style="font-size: 12px;">
              <i class="bi bi-building me-1"></i>{{ book.maNXB?.tenNXB || 'N/A' }}
            </span>
            <span class="badge rounded-pill px-3 py-2 fw-bold" :class="book.soQuyenHienTai > 0 ? 'bg-success-subtle text-success' : 'bg-danger-subtle text-danger'" style="font-size: 12px;">
              {{ book.soQuyenHienTai > 0 ? `Sẵn sàng (${book.soQuyenHienTai} cuốn)` : 'Tạm hết sách' }}
            </span>
          </div>

          <h1 class="font-serif fw-bold text-navy mb-2" style="font-size: 2rem; line-height: 1.25;">{{ book.tenSach }}</h1>
          <div class="text-secondary fw-semibold d-flex align-items-center gap-2 mb-4">
            <i class="bi bi-pen text-amber"></i> Tác giả: <span class="text-ink fw-bold">{{ book.tacGia }}</span>
          </div>

          <!-- Metadata Cards -->
          <div class="row g-3 my-4">
            <div class="col-12 col-sm-4">
              <div class="p-3 rounded-3 bg-ivory border border-warm h-100">
                <span class="text-muted text-uppercase fw-bold d-block" style="font-size: 10px;">Giá trị sách</span>
                <div class="fw-black text-amber fs-5 mt-1">{{ formatCurrency(book.donGia) }}</div>
              </div>
            </div>
            <div class="col-12 col-sm-4">
              <div class="p-3 rounded-3 bg-ivory border border-warm h-100">
                <span class="text-muted text-uppercase fw-bold d-block" style="font-size: 10px;">Kho / Còn lại</span>
                <div class="fw-bold text-navy fs-5 mt-1">{{ book.soQuyen }} / {{ book.soQuyenHienTai }}</div>
              </div>
            </div>
            <div class="col-12 col-sm-4">
              <div class="p-3 rounded-3 bg-ivory border border-warm h-100">
                <span class="text-muted text-uppercase fw-bold d-block" style="font-size: 10px;">Năm xuất bản</span>
                <div class="fw-bold text-navy fs-5 mt-1">{{ book.namXuatBan || 'N/A' }}</div>
              </div>
            </div>
          </div>

          <!-- Actions -->
          <div class="d-flex flex-wrap align-items-center gap-3 mt-4">
            <button
              v-if="!authStore.isAdmin"
              class="btn btn-navy btn-lg rounded-3 px-4 py-3 fw-bold d-flex align-items-center gap-2"
              :disabled="book.soQuyenHienTai <= 0 || cartStore.totalItems >= maxBorrowBooks || cartStore.getQuantityInCart(book._id) >= book.soQuyenHienTai"
              @click.stop="handleAddToCart(book)"
            >
              <span v-if="book.soQuyenHienTai <= 0"><i class="bi bi-x-circle me-1"></i> Đã Hết Sách</span>
              <span v-else class="d-flex align-items-center gap-2">
                <i class="bi bi-cart-plus-fill"></i> Thêm Vào Giỏ Mượn
                <span v-if="cartStore.getQuantityInCart(book._id) > 0" class="badge bg-amber rounded-pill px-2 py-1 ms-1">
                  {{ cartStore.getQuantityInCart(book._id) }}
                </span>
              </span>
            </button>

            <button class="btn btn-outline-warm btn-lg rounded-3 px-4 py-3 fw-semibold" @click="router.go(-1)">
              <i class="bi bi-arrow-left me-1"></i> Quay lại
            </button>
          </div>

          <!-- Notice -->
          <div class="p-3 rounded-3 bg-amber-soft border border-warm d-flex gap-3 mt-4 align-items-start">
            <i class="bi bi-info-circle-fill text-amber mt-1" style="font-size: 1.1rem; flex-shrink: 0;"></i>
            <span class="small text-ink" style="line-height: 1.6;">
              Độc giả vui lòng gửi yêu cầu mượn trực tuyến trước và mang theo thẻ thư viện / CCCD khi đến quầy nhận sách.
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- Not found -->
    <div v-else class="text-center py-5 bv-card p-4">
      <h4 class="fw-bold text-navy mb-2">Không tìm thấy thông tin sách</h4>
      <p class="text-muted small mb-4">Sách có thể đã bị xóa hoặc đường dẫn không chính xác.</p>
      <router-link to="/books" class="btn btn-navy rounded-pill px-4 py-2 fw-bold d-inline-flex align-items-center gap-2">
        <i class="bi bi-arrow-left"></i> Quay lại tủ sách
      </router-link>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import api from '../../services/api';
import { useCartStore } from '../../store/cart.store';
import { useAuthStore } from '../../store/auth.store';
import { getImageUrl, handleImageError, formatCurrency } from '../../utils/formatters';
import notify from '../../utils/notify';

const route = useRoute();
const router = useRouter();
const cartStore = useCartStore();
const authStore = useAuthStore();
const book = ref(null);
const isLoading = ref(true);
const maxBorrowBooks = ref(5);

const fetchBookDetail = async () => {
  isLoading.value = true;
  try {
    const res = await api.get(`/books/${route.params.id}`);
    book.value = res.data?.success && res.data?.data ? res.data.data : res.data;
  } catch (e) {
    router.push('/books');
  } finally {
    isLoading.value = false;
  }
};

const fetchSettings = async () => {
  if (!authStore.isAuthenticated) return;
  try {
    const res = await api.get('/settings');
    const s = res.data?.data || res.data;
    if (s?.soSachMuonToiDa) maxBorrowBooks.value = s.soSachMuonToiDa;
  } catch (e) {}
};

const handleAddToCart = (b) => {
  if (!authStore.isAuthenticated) {
    notify.toastInfo('Vui lòng đăng nhập để mượn sách!');
    router.push('/login');
    return;
  }
  const result = cartStore.addToCart(b, maxBorrowBooks.value);
  if (result?.added) notify.toastSuccess(`Đã thêm "${b.tenSach}" vào giỏ sách`);
  else if (result?.atMax) notify.toastWarning('Đã đạt giới hạn mượn hoặc vượt quá số lượng sách trong kho!');
};

onMounted(() => {
  fetchSettings();
  fetchBookDetail();
});
</script>
