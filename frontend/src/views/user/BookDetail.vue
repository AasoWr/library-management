<template>
  <div class="pt-3 text-start">
    <button class="btn btn-back btn-sm rounded-pill shadow-sm px-3 py-2 mb-4 d-inline-flex align-items-center fw-semibold" @click="router.go(-1)">
      <i class="bi bi-arrow-left me-2"></i> Quay lại
    </button>

    <div v-if="isLoading" class="text-center py-5 bg-white border border-warm rounded-4 shadow-sm">
      <div class="spinner-border text-navy" role="status" style="color:#1E3A5F!important;"></div>
      <p class="mt-3 text-muted small fw-semibold">Đang tải thông tin sách...</p>
    </div>

    <div v-else-if="book" class="row g-4 align-items-start">
      <!-- Cover -->
      <div class="col-12 col-md-4 d-flex justify-content-center">
        <div class="book-img-wrapper w-100 sticky-top" style="top:110px;z-index:10;">
          <img :src="getImageUrl(book.hinhAnh)" class="img-fluid rounded-4 shadow-sm w-100 object-fit-contain" style="max-height:440px;" @error="handleImageError">
        </div>
      </div>

      <!-- Detail -->
      <div class="col-12 col-md-8">
        <div class="ps-md-3">
          <div class="mb-3">
            <span class="publisher-badge d-inline-flex align-items-center gap-1">
              <i class="bi bi-building"></i> {{ book.maNXB?.tenNXB || 'N/A' }}
            </span>
          </div>

          <h1 class="book-title mb-3 font-serif">{{ book.tenSach }}</h1>
          <div class="text-secondary fw-semibold d-flex align-items-center gap-2 mb-4">
            <i class="bi bi-pen text-muted"></i> Tác giả: <span class="text-dark fw-bold">{{ book.tacGia }}</span>
          </div>

          <!-- Meta Grid -->
          <div class="row g-4 py-4 border-top border-bottom border-warm my-4">
            <div class="col-12 col-sm-4">
              <span class="meta-label">Đơn giá</span>
              <div class="meta-price mt-1">{{ formatCurrency(book.donGia) }}</div>
            </div>
            <div class="col-12 col-sm-4">
              <span class="meta-label">Số lượng trong kho</span>
              <div class="fw-bold mt-1" :class="book.soQuyenHienTai > 0 ? 'text-success' : 'text-danger'">
                <i :class="book.soQuyenHienTai > 0 ? 'bi bi-check-circle-fill' : 'bi bi-x-circle-fill'"></i>
                {{ book.soQuyenHienTai > 0 ? ` Còn ${book.soQuyenHienTai} cuốn` : ' Đã hết sách' }}
              </div>
            </div>
            <div class="col-12 col-sm-4">
              <span class="meta-label">Năm xuất bản</span>
              <div class="fw-bold text-dark mt-1">{{ book.namXuatBan || 'N/A' }}</div>
            </div>
          </div>

          <!-- Buttons -->
          <div class="d-flex align-items-center gap-3 mt-4">
            <button v-if="!authStore.isAdmin" class="btn btn-borrow d-flex align-items-center gap-2"
              :disabled="book.soQuyenHienTai <= 0 || cartStore.totalItems >= maxBorrowBooks || cartStore.getQuantityInCart(book._id) >= book.soQuyenHienTai"
              @click.stop="handleAddToCart(book)">
              <span v-if="book.soQuyenHienTai <= 0" class="d-flex align-items-center gap-1"><i class="bi bi-x-circle"></i> Đã Hết Sách</span>
              <span v-else class="d-flex align-items-center gap-2">
                <i class="bi bi-cart-plus-fill"></i> Mượn Sách Ngay
                <span v-if="cartStore.getQuantityInCart && cartStore.getQuantityInCart(book._id) > 0"
                  class="badge bg-danger rounded-pill px-2 py-1 ms-1">{{ cartStore.getQuantityInCart(book._id) }}</span>
              </span>
            </button>
          </div>

          <!-- Alert -->
          <div class="alert-info-box d-flex gap-3 mt-4">
            <i class="bi bi-info-circle-fill text-amber mt-1" style="font-size:1.1rem;flex-shrink:0;"></i>
            <span>Độc giả vui lòng mang theo thẻ thư viện / CCCD đến thư viện để làm thủ tục nhận sách.</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Not found -->
    <div v-else class="text-center py-5 bg-white border border-warm rounded-4 p-4 shadow-sm">
      <h4 class="fw-bold text-dark mb-2">Không tìm thấy thông tin sách</h4>
      <p class="text-muted small mb-4">Sách có thể đã bị xóa hoặc đường dẫn không chính xác.</p>
      <router-link to="/books" class="btn btn-navy rounded-pill px-4 py-2 fw-bold d-inline-flex align-items-center gap-2">
        <i class="bi bi-arrow-left"></i> Quay lại danh sách sách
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
    } catch (e) { router.push('/books'); } finally { isLoading.value = false; }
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
        router.push('/login'); return;
    }
    const result = cartStore.addToCart(b, maxBorrowBooks.value);
    if (result?.added) notify.toastSuccess(`Đã thêm "${b.tenSach}" vào giỏ sách`);
    else if (result?.atMax) notify.toastWarning('Đã đạt giới hạn mượn hoặc vượt quá số lượng sách trong kho!');
};

const formatCurrency = (val) => {
    if (!val && val !== 0) return '0 ₫';
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);
};

const defaultImage = 'data:image/svg+xml;charset=UTF-8,%3Csvg%20width%3D%2250%22%20height%3D%2270%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Crect%20width%3D%2250%22%20height%3D%2270%22%20fill%3D%22%23E8E3D9%22%2F%3E%3C%2Fsvg%3E';
const getImageUrl = (path) => {
    if (!path) return defaultImage;
    if (path.startsWith('http') || path.startsWith('data:')) return path;
    return (path.startsWith('/') ? 'http://localhost:3000' : 'http://localhost:3000/') + path;
};
const handleImageError = (e) => { e.target.src = defaultImage; e.target.onerror = null; };

onMounted(() => { fetchSettings(); fetchBookDetail(); });
</script>

<style scoped>
.text-navy { color: #1E3A5F !important; }
.text-amber { color: #C86D3B !important; }
.border-warm { border-color: #E8E3D9 !important; }
.font-serif { font-family: 'Lora', Georgia, serif !important; }
.btn-navy { background-color: #1E3A5F; border: none; color: #fff; transition: all .2s; border-radius: 12px; padding: .85rem 2rem; font-weight: 700; }
.btn-navy:hover { background-color: #142844; color: #fff; }

.btn-back { background-color: #fff; border: 1px solid #dee2e6; color: #495057; transition: all .2s ease; }
.btn-back:hover { background-color: #f8f9fa; transform: translateX(-3px); }

.book-img-wrapper { background: rgba(255,255,255,.85); border: 1px solid #E8E3D9; border-radius: 24px; padding: 1.5rem; box-shadow: 0 10px 30px rgba(0,0,0,.04); transition: transform .3s ease; }
.book-img-wrapper:hover { transform: translateY(-5px); }

.publisher-badge { background-color: rgba(200,109,59,.1); color: #C86D3B; border: 1px solid rgba(200,109,59,.2); font-weight: 700; padding: .35rem .85rem; border-radius: 50px; font-size: .85rem; }

.book-title { font-size: 2.25rem; font-weight: 800; color: #0f172a; letter-spacing: -.025em; line-height: 1.25; }

.meta-label { font-size: .75rem; text-transform: uppercase; letter-spacing: .05em; color: #94a3b8; font-weight: 700; }
.meta-price { font-size: 1.5rem; font-weight: 900; color: #C86D3B; }

.btn-borrow { background-color: #1E3A5F; color: #fff; border: none; font-weight: 700; padding: .85rem 2rem; border-radius: 16px; transition: all .3s ease; box-shadow: 0 4px 15px rgba(30,58,95,.2); }
.btn-borrow:hover:not(:disabled) { background-color: #142844; transform: translateY(-2px); box-shadow: 0 6px 20px rgba(30,58,95,.3); }
.btn-borrow:disabled { opacity: .65; cursor: not-allowed; }

.alert-info-box { background-color: rgba(200,109,59,.05); border: 1px solid rgba(200,109,59,.12); color: #7c4a1e; border-radius: 16px; padding: 1rem 1.25rem; font-size: .85rem; line-height: 1.6; }
</style>
