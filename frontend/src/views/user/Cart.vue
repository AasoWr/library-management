<template>
  <div class="cart-page py-2 text-start">
    <!-- Max alert -->
    <transition name="fade-slide">
      <div v-if="showMaxNotification" class="max-qty-alert shadow-sm border rounded-3 px-3 py-2">
        <i class="bi bi-exclamation-triangle-fill me-2"></i> Đạt số lượng mượn tối đa
      </div>
    </transition>

    <!-- Header -->
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4 pb-3 border-bottom border-warm">
      <div>
        <span class="text-amber fw-bold text-uppercase" style="font-size: 11px; letter-spacing: 0.1em;">Đăng ký mượn trực tuyến</span>
        <h3 class="font-serif fw-bold text-navy mb-0 mt-1 d-flex align-items-center gap-2">
          Giỏ Sách Mượn
          <span v-if="cartStore.totalItems > 0" class="badge bg-amber-soft text-amber rounded-pill fs-6">
            {{ cartStore.totalItems }} cuốn
          </span>
        </h3>
      </div>
      <div class="d-flex align-items-center gap-2">
        <router-link to="/books" class="btn btn-outline-warm btn-sm rounded-pill px-3 fw-semibold d-flex align-items-center gap-1">
          <i class="bi bi-arrow-left"></i> Chọn thêm sách
        </router-link>
        <button v-if="cartStore.totalItems > 0" class="btn btn-outline-danger btn-sm rounded-pill px-3 fw-semibold d-flex align-items-center gap-1" @click="clearCart">
          <i class="bi bi-trash3"></i> Xóa tất cả
        </button>
      </div>
    </div>

    <!-- Empty -->
    <div v-if="cartStore.totalItems === 0" class="text-center py-5 bv-card p-5">
      <div class="rounded-circle bg-ivory border border-warm d-flex align-items-center justify-content-center mx-auto mb-4" style="width: 80px; height: 80px;">
        <i class="bi bi-bag-x text-muted" style="font-size: 34px;"></i>
      </div>
      <h5 class="fw-bold text-navy mb-2">Giỏ sách đang trống</h5>
      <p class="text-muted mb-4 small">Hãy khám phá tủ sách và chọn những đầu sách bạn muốn mượn.</p>
      <router-link to="/books" class="btn btn-navy rounded-pill px-5 py-2 fw-bold d-inline-flex align-items-center gap-2">
        <i class="bi bi-journals"></i> Khám phá tủ sách
      </router-link>
    </div>

    <!-- Cart layout -->
    <div v-else class="row g-4 align-items-start">
      <!-- Book list -->
      <div class="col-12 col-lg-8">
        <div class="bv-card overflow-hidden">
          <div class="px-4 py-3 border-bottom border-warm bg-ivory d-flex justify-content-between align-items-center">
            <span class="text-muted fw-bold text-uppercase" style="font-size: 11px; letter-spacing: 0.06em;">Danh sách ấn phẩm đã chọn</span>
            <span class="text-navy fw-bold small">{{ cartStore.items.length }} đầu sách</span>
          </div>
          <div class="p-4">
            <div
              v-for="(book, index) in cartStore.items"
              :key="book._id"
              class="book-row d-flex flex-column flex-sm-row align-items-start align-items-sm-center justify-content-between gap-3 py-3"
              :class="{ 'border-bottom border-warm': index !== cartStore.items.length - 1 }"
            >
              <div class="d-flex align-items-center gap-3 flex-grow-1 min-w-0">
                <span class="text-muted fw-bold font-mono" style="font-size: 12px; width: 24px; flex-shrink: 0;">#{{ index + 1 }}</span>
                <img
                  :src="getImageUrl(book.hinhAnh)"
                  class="rounded-3 border border-warm shadow-xs cursor-pointer book-cover"
                  style="width: 48px; height: 68px; object-fit: cover; flex-shrink: 0;"
                  @error="handleImageError"
                  @click="$router.push(`/books/${book._id}`)"
                />
                <div class="min-w-0 flex-grow-1">
                  <h6 class="fw-bold text-navy mb-1 text-truncate cursor-pointer book-title-hover" style="font-size: 14px;" @click="$router.push(`/books/${book._id}`)">
                    {{ book.tenSach }}
                  </h6>
                  <div class="text-muted mb-1 text-truncate" style="font-size: 12px;"><i class="bi bi-pen me-1"></i>{{ book.tacGia }}</div>
                  <span class="badge bg-ivory text-navy border border-warm rounded-2" style="font-size: 10px; padding: 3px 8px;">
                    <i class="bi bi-building me-1 text-amber"></i>{{ book.maNXB?.tenNXB || 'N/A' }}
                  </span>
                </div>
              </div>

              <!-- Qty & remove -->
              <div class="d-flex align-items-center gap-2 ms-auto ms-sm-0">
                <div class="d-flex align-items-center bg-ivory border border-warm rounded-pill p-1 gap-1">
                  <button class="qty-btn d-flex align-items-center justify-content-center rounded-circle fw-bold text-navy" @click="cartStore.decreaseQuantity(book._id)">−</button>
                  <span class="fw-bold text-ink" style="font-size: 12px; min-width: 24px; text-align: center;">{{ book.soLuongMuon }}</span>
                  <button
                    class="qty-btn d-flex align-items-center justify-content-center rounded-circle fw-bold"
                    :class="isAtMax(book) ? 'text-muted qty-btn-disabled' : 'text-navy'"
                    @click="increaseQuantity(book)"
                  >+</button>
                </div>
                <button class="remove-btn d-flex align-items-center justify-content-center rounded-circle border-0" @click="cartStore.removeFromCart(book._id)" title="Xóa khỏi giỏ">
                  <i class="bi bi-trash3 text-danger" style="font-size: 13px;"></i>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Summary -->
      <div class="col-12 col-lg-4 sticky-lg-top" style="top: 90px; z-index: 10;">
        <div class="bv-card overflow-hidden">
          <div class="px-4 py-3 bg-navy text-white">
            <span class="fw-bold text-uppercase" style="font-size: 11px; letter-spacing: 0.08em;">Tóm Tắt Phiếu Mượn</span>
          </div>
          <div class="p-4">
            <div class="d-flex justify-content-between align-items-center mb-2 small">
              <span class="text-muted fw-semibold">Tổng số lượng:</span>
              <span class="fw-bold text-navy">{{ cartStore.totalItems }} cuốn</span>
            </div>
            <div class="d-flex justify-content-between align-items-center mb-3 small">
              <span class="text-muted fw-semibold">Thời hạn mượn:</span>
              <span class="fw-bold text-navy">{{ settings.soNgayMuonToiDa || 14 }} ngày</span>
            </div>

            <div class="p-3 bg-amber-soft border border-warm rounded-3 mb-4 d-flex gap-2 align-items-start">
              <i class="bi bi-info-circle-fill text-amber mt-1" style="font-size: 13px; flex-shrink: 0;"></i>
              <span class="text-ink" style="font-size: 12px; line-height: 1.5;">
                Hạn mức tối đa <strong>{{ settings.soSachMuonToiDa || 5 }} cuốn</strong> cùng lúc. Phí quá hạn hiện hành: <strong>{{ formatCurrency(settings.phiPhatTrenNgay || 5000) }}/ngày</strong>.
              </span>
            </div>

            <button
              class="btn btn-amber w-100 fw-bold shadow-xs d-flex align-items-center justify-content-center gap-2 py-2.5 rounded-3"
              style="font-size: 14px;"
              :disabled="cartStore.totalItems === 0 || isSubmitting"
              @click="submitBorrowRequest"
            >
              <span v-if="isSubmitting" class="spinner-border spinner-border-sm" role="status"></span>
              <i v-else class="bi bi-send-check"></i>
              Gửi Yêu Cầu Mượn
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useCartStore } from '../../store/cart.store';
import { getImageUrl, handleImageError, formatCurrency } from '../../utils/formatters';
import notify from '../../utils/notify';
import api from '../../services/api';

const router = useRouter();
const cartStore = useCartStore();
const isSubmitting = ref(false);
const settings = ref({});
const showMaxNotification = ref(false);
let alertTimeout = null;

const showMaxAlert = () => {
  showMaxNotification.value = true;
  if (alertTimeout) clearTimeout(alertTimeout);
  alertTimeout = setTimeout(() => {
    showMaxNotification.value = false;
  }, 3000);
};

const isAtMax = (book) => {
  const max = settings.value.soSachMuonToiDa || 5;
  return cartStore.totalItems >= max || cartStore.getQuantityInCart(book._id) >= (book.soQuyenHienTai ?? 0);
};

const increaseQuantity = (book) => {
  if (isAtMax(book)) {
    showMaxAlert();
    return;
  }
  const max = settings.value.soSachMuonToiDa || 5;
  cartStore.addToCart(book, max);
};

const fetchSettings = async () => {
  try {
    const res = await api.get('/settings');
    const s = res.data?.data || res.data;
    if (s) settings.value = s;
  } catch (e) {}
};

const clearCart = async () => {
  const confirmed = await notify.confirm({
    title: 'Xóa giỏ sách?',
    text: 'Bạn có muốn xóa toàn bộ sách khỏi giỏ không?',
    confirmText: 'Xóa tất cả',
    cancelText: 'Hủy',
  });
  if (confirmed) cartStore.clearCart();
};

const submitBorrowRequest = async () => {
  if (cartStore.totalItems === 0) return;
  isSubmitting.value = true;
  try {
    const bookTitles = cartStore.items.map((b) => b.tenSach).join(', ');
    const dsMaSach = [];
    cartStore.items.forEach((book) => {
      for (let i = 0; i < book.soLuongMuon; i++) dsMaSach.push(book._id);
    });
    await api.post('/borrows', { dsMaSach });
    cartStore.clearCart();
    const soNgay = settings.value.soNgayMuonToiDa || 14;
    await notify.borrowSuccess(bookTitles, `${soNgay} ngày kể từ khi nhận sách`);
    router.push('/history');
  } catch (e) {
    const msg = e.response?.data?.message || 'Không thể gửi yêu cầu mượn, vui lòng thử lại.';
    notify.toastError(msg);
  } finally {
    isSubmitting.value = false;
  }
};

onMounted(fetchSettings);
</script>

<style scoped>
.book-title-hover:hover { color: #C86D3B !important; }
.book-row { transition: background-color 0.2s ease; border-radius: 0.5rem; }
.book-cover { transition: transform 0.2s ease; }
.book-cover:hover { transform: scale(1.06); }
.qty-btn { width: 24px; height: 24px; font-size: 14px; background: transparent; border: none; cursor: pointer; line-height: 1; transition: background-color 0.2s; }
.qty-btn:hover { background-color: rgba(30, 58, 95, 0.1) !important; }
.qty-btn-disabled { cursor: not-allowed; opacity: 0.35; }
.remove-btn { width: 34px; height: 34px; background-color: rgba(220, 53, 69, 0.08); transition: background-color 0.2s ease; }
.remove-btn:hover { background-color: #dc3545; }
.remove-btn:hover i { color: #ffffff !important; }
.max-qty-alert { position: fixed; top: 90px; right: 24px; z-index: 9999; background-color: #fef2f2; color: #dc2626; border: 1px solid #fca5a5 !important; font-size: 13px; font-weight: 600; display: flex; align-items: center; pointer-events: none; }
.fade-slide-enter-active, .fade-slide-leave-active { transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1); }
.fade-slide-enter-from, .fade-slide-leave-to { opacity: 0; transform: translate3d(20px, -20px, 0); }
</style>
