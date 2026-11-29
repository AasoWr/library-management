<template>
  <div class="cart-page py-4">
    <!-- Max alert -->
    <transition name="fade-slide">
      <div v-if="showMaxNotification" class="max-qty-alert shadow-sm border rounded-3 px-3 py-2">
        <i class="bi bi-exclamation-triangle-fill me-2"></i> Đạt số lượng mượn tối đa
      </div>
    </transition>

    <!-- Header -->
    <div class="d-flex justify-content-between align-items-center mb-4 pb-3 border-bottom border-warm">
      <h5 class="fw-bold text-navy mb-0 d-flex align-items-center gap-2">
        <span class="cart-icon-badge">
          <i class="bi bi-bag-heart-fill text-amber fs-6"></i>
        </span>
        Giỏ Sách
        <span v-if="cartStore.totalItems > 0" class="badge bg-amber-soft text-amber rounded-pill ms-1" style="font-size:11px;">
          {{ cartStore.totalItems }}
        </span>
      </h5>
      <div class="d-flex align-items-center gap-2">
        <router-link to="/books" class="btn btn-light btn-sm rounded-pill px-3 fw-semibold d-flex align-items-center gap-1 border border-warm" style="font-size:12px;">
          <i class="bi bi-arrow-left"></i> Tủ sách
        </router-link>
        <button v-if="cartStore.totalItems > 0" class="btn btn-outline-danger btn-sm rounded-pill px-3 fw-semibold d-flex align-items-center gap-1" style="font-size:12px;" @click="clearCart">
          <i class="bi bi-trash3"></i> Xóa tất cả
        </button>
      </div>
    </div>

    <!-- Empty -->
    <div v-if="cartStore.totalItems === 0" class="text-center py-5 bg-white shadow-sm rounded-4 p-5 border border-warm">
      <div class="empty-icon-wrap rounded-circle bg-ivory d-flex align-items-center justify-content-center mx-auto mb-4">
        <i class="bi bi-bag-x text-muted" style="font-size:36px;"></i>
      </div>
      <h5 class="fw-bold text-navy mb-2">Giỏ sách đang trống</h5>
      <p class="text-muted mb-4" style="font-size:13px;">Hãy khám phá tủ sách và thêm vào giỏ mượn.</p>
      <router-link to="/books" class="btn btn-navy rounded-pill px-5 py-2 fw-bold d-inline-flex align-items-center gap-2">
        <i class="bi bi-journals"></i> Khám phá tủ sách
      </router-link>
    </div>

    <!-- Cart layout -->
    <div v-else class="row g-4 align-items-start">
      <!-- Book list -->
      <div class="col-12 col-lg-8">
        <div class="card border-warm shadow-sm rounded-4 bg-white overflow-hidden">
          <div class="px-4 py-3 border-bottom border-warm bg-ivory d-flex justify-content-between align-items-center">
            <span class="text-muted fw-semibold" style="font-size:12px;text-transform:uppercase;letter-spacing:.05em;">Danh sách sách đã chọn</span>
            <span class="text-muted" style="font-size:12px;">{{ cartStore.totalItems }} cuốn</span>
          </div>
          <div class="p-4 d-flex flex-column gap-0">
            <div v-for="(book, index) in cartStore.items" :key="book._id"
                 class="book-row d-flex flex-column flex-sm-row align-items-start align-items-sm-center justify-content-between gap-3 py-3"
                 :class="{'border-bottom border-warm': index !== cartStore.items.length - 1}">
              <!-- Book info -->
              <div class="d-flex align-items-center gap-3 flex-grow-1 min-w-0">
                <span class="text-muted fw-bold" style="font-size:13px;width:22px;flex-shrink:0;">#{{ index+1 }}</span>
                <img :src="getImageUrl(book.hinhAnh)" class="rounded-3 border border-warm shadow-sm cursor-pointer book-cover"
                     style="width:48px;height:70px;object-fit:cover;flex-shrink:0;" @error="handleImageError"
                     @click="$router.push(`/books/${book._id}`)">
                <div class="text-start min-w-0 flex-grow-1">
                  <h6 class="fw-bold text-navy mb-1 text-truncate cursor-pointer book-title-hover" style="font-size:14px;" @click="$router.push(`/books/${book._id}`)">
                    {{ book.tenSach }}
                  </h6>
                  <div class="text-muted mb-2 text-truncate" style="font-size:12px;"><i class="bi bi-pen me-1"></i>{{ book.tacGia }}</div>
                  <span class="badge bg-light text-dark border border-warm rounded-2" style="font-size:10px;padding:3px 7px;">
                    <i class="bi bi-building me-1 text-amber"></i>{{ book.maNXB?.tenNXB || 'N/A' }}
                  </span>
                </div>
              </div>
              <!-- Qty & remove -->
              <div class="d-flex align-items-center gap-2 ms-auto ms-sm-0">
                <div class="qty-control d-flex align-items-center bg-ivory border border-warm rounded-pill p-1 gap-1">
                  <button class="qty-btn d-flex align-items-center justify-content-center rounded-circle fw-bold text-navy" @click="cartStore.decreaseQuantity(book._id)">−</button>
                  <span class="fw-bold text-dark" style="font-size:12px;min-width:22px;text-align:center;">{{ book.soLuongMuon }}</span>
                  <button class="qty-btn d-flex align-items-center justify-content-center rounded-circle fw-bold"
                          :class="isAtMax(book) ? 'text-muted qty-btn-disabled' : 'text-navy'" @click="increaseQuantity(book)">+</button>
                </div>
                <button class="remove-btn d-flex align-items-center justify-content-center rounded-circle border-0" @click="cartStore.removeFromCart(book._id)" title="Xóa khỏi giỏ">
                  <i class="bi bi-trash3 text-danger" style="font-size:13px;"></i>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Summary -->
      <div class="col-12 col-lg-4 sticky-top" style="top:90px;z-index:10;">
        <div class="card border-warm shadow-sm rounded-4 bg-white overflow-hidden">
          <div class="px-4 py-3 border-bottom border-warm bg-ivory">
            <span class="text-muted fw-semibold" style="font-size:12px;text-transform:uppercase;letter-spacing:.05em;">Thông Tin Mượn Sách</span>
          </div>
          <div class="p-4">
            <div class="d-flex justify-content-between align-items-center mb-3">
              <span class="text-muted fw-semibold" style="font-size:13px;">Số lượng sách:</span>
              <span class="fw-bold text-navy">{{ cartStore.totalItems }} <span class="text-muted small" style="font-weight:normal;font-size:12px;">cuốn</span></span>
            </div>
            <div class="p-3 bg-amber-soft border border-amber-subtle rounded-3 mb-4 d-flex gap-2 align-items-start">
              <i class="bi bi-info-circle-fill text-amber mt-1" style="font-size:13px;flex-shrink:0;"></i>
              <span class="text-muted" style="font-size:11px;line-height:1.5;">
                Bạn có thể mượn tối đa <strong>{{ settings.soSachMuonToiDa || 5 }}</strong> cuốn, trong vòng <strong>{{ settings.soNgayMuonToiDa || 14 }} ngày</strong>.
              </span>
            </div>
            <button class="btn btn-amber w-100 fw-bold shadow-sm d-flex align-items-center justify-content-center gap-2 py-2 rounded-3"
                    style="font-size:13px;" :disabled="cartStore.totalItems === 0 || isSubmitting" @click="submitBorrowRequest">
              <span v-if="isSubmitting" class="spinner-border spinner-border-sm" role="status"></span>
              <i v-else class="bi bi-send-check fs-6"></i>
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
import { useNotificationStore } from '../../store/notification.store';
import notify from '../../utils/notify';
import api from '../../services/api';

const router = useRouter();
const cartStore = useCartStore();
const notifStore = useNotificationStore();
const isSubmitting = ref(false);
const settings = ref({});
const showMaxNotification = ref(false);
let alertTimeout = null;

const showMaxAlert = () => {
    showMaxNotification.value = true;
    if (alertTimeout) clearTimeout(alertTimeout);
    alertTimeout = setTimeout(() => { showMaxNotification.value = false; }, 3000);
};

const isAtMax = (book) => {
    const max = settings.value.soSachMuonToiDa || 5;
    return cartStore.totalItems >= max || cartStore.getQuantityInCart(book._id) >= (book.soQuyenHienTai ?? 0);
};

const increaseQuantity = (book) => {
    if (isAtMax(book)) { showMaxAlert(); return; }
    const max = settings.value.soSachMuonToiDa || 5;
    cartStore.addToCart(book, max, { silent: true });
};

const fetchSettings = async () => {
    try {
        const res = await api.get('/settings');
        const s = res.data?.data || res.data;
        if (s) settings.value = s;
    } catch (e) {}
};

const clearCart = async () => {
    const confirmed = await notify.confirm({ title: 'Xóa giỏ hàng?', text: 'Bạn có muốn xóa toàn bộ sách khỏi giỏ không?', icon: null, confirmText: 'Xóa', cancelText: 'Hủy', confirmButtonColor: '#ef4444' });
    if (confirmed) cartStore.clearCart();
};

const submitBorrowRequest = async () => {
    if (cartStore.totalItems === 0) return;
    isSubmitting.value = true;
    try {
        const bookTitles = cartStore.items.map(b => b.tenSach).join(', ');
        const dsMaSach = [];
        cartStore.items.forEach(book => { for (let i = 0; i < book.soLuongMuon; i++) dsMaSach.push(book._id); });
        const res = await api.post('/borrows', { dsMaSach });
        cartStore.clearCart();
        notifStore.addNotification({ title: 'Gửi yêu cầu mượn thành công', message: `Bạn vừa gửi yêu cầu mượn: ${bookTitles}`, type: 'borrow', icon: 'bi-journal-arrow-up text-amber' });
        const soNgay = settings.value.soNgayMuonToiDa || 14;
        await notify.borrowSuccess(bookTitles, `${soNgay} ngày kể từ khi nhận sách`);
        router.push('/history');
    } catch (e) {
        const msg = e.response?.data?.message || 'Không thể gửi yêu cầu mượn, vui lòng thử lại.';
        notify.toastError(msg);
    } finally { isSubmitting.value = false; }
};

const defaultImage = 'data:image/svg+xml;charset=UTF-8,%3Csvg%20width%3D%2250%22%20height%3D%2270%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Crect%20width%3D%2250%22%20height%3D%2270%22%20fill%3D%22%23E8E3D9%22%2F%3E%3C%2Fsvg%3E';
const getImageUrl = (path) => {
    if (!path) return defaultImage;
    if (path.startsWith('http') || path.startsWith('data:')) return path;
    return (path.startsWith('/') ? 'http://localhost:3000' : 'http://localhost:3000/') + path;
};
const handleImageError = (e) => { e.target.src = defaultImage; e.target.onerror = null; };

onMounted(fetchSettings);
</script>

<style scoped>
.text-navy { color: #1E3A5F !important; }
.text-amber { color: #C86D3B !important; }
.bg-ivory { background-color: #FAF8F4 !important; }
.border-warm { border-color: #E8E3D9 !important; }
.bg-amber-soft { background-color: rgba(200,109,59,.08) !important; }
.border-amber-subtle { border-color: rgba(200,109,59,.2) !important; }
.btn-navy { background-color: #1E3A5F; border: none; color: #fff; transition: all .2s; }
.btn-navy:hover { background-color: #142844; color: #fff; }
.btn-amber { background-color: #C86D3B; border: none; color: #fff; transition: all .2s; }
.btn-amber:hover:not(:disabled) { background-color: #a85a2f; color: #fff; }
.btn-amber:disabled { opacity: .6; cursor: not-allowed; }
.cart-icon-badge { width: 30px; height: 30px; background: rgba(200,109,59,.1); border-radius: 8px; display: inline-flex; align-items: center; justify-content: center; }
.empty-icon-wrap { width: 80px; height: 80px; }
.book-title-hover:hover { color: #C86D3B !important; }
.cursor-pointer { cursor: pointer; }

.book-row { transition: background-color .2s ease; border-radius: .5rem; }
.book-row:hover { background-color: rgba(0,0,0,.015); }
.book-cover { transition: transform .2s ease; cursor: pointer; }
.book-cover:hover { transform: scale(1.06); }

.qty-control { gap: 2px; }
.qty-btn { width: 24px; height: 24px; font-size: 14px; background: transparent; border: none; cursor: pointer; line-height: 1; transition: background-color .2s; }
.qty-btn:hover { background-color: rgba(30,58,95,.1) !important; }
.qty-btn-disabled { cursor: not-allowed; opacity: .35; }
.remove-btn { width: 34px; height: 34px; background-color: rgba(220,53,69,.07); transition: background-color .2s ease; }
.remove-btn:hover { background-color: #dc3545; }
.remove-btn:hover i { color: white !important; }

.max-qty-alert { position: fixed; top: 90px; right: 24px; z-index: 9999; background-color: #fef2f2; color: #dc2626; border: 1px solid #fca5a5 !important; font-size: 13px; font-weight: 600; display: flex; align-items: center; pointer-events: none; }
.fade-slide-enter-active, .fade-slide-leave-active { transition: all .3s cubic-bezier(.16,1,.3,1); }
.fade-slide-enter-from, .fade-slide-leave-to { opacity: 0; transform: translate3d(20px,-20px,0); }
</style>
