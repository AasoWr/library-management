<template>
  <div class="home-page pb-4 text-start">
    <!-- SPLIT EDITORIAL HERO -->
    <section class="hero-editorial rounded-4 border border-warm bg-white shadow-editorial overflow-hidden mb-5">
      <div class="row g-0 align-items-stretch">
        <!-- Left Typographic & Search Column -->
        <div class="col-12 col-lg-7 p-4 p-md-5 d-flex flex-column justify-content-center">
          <div class="mb-3">
            <span v-if="authStore.isAuthenticated" class="badge rounded-pill px-3 py-2 bg-amber-soft text-amber fw-bold d-inline-flex align-items-center gap-2" style="font-size: 12px;">
              <i class="bi bi-person-check-fill"></i>
              Xin chào, {{ authStore.user?.ten || authStore.user?.hoTenNV }}
            </span>
            <span v-else class="badge rounded-pill px-3 py-2 bg-navy-soft text-navy fw-bold d-inline-flex align-items-center gap-2" style="font-size: 12px;">
              <i class="bi bi-journal-bookmark-fill text-amber"></i> Nền Tảng Thư Viện Số BookVault
            </span>
          </div>

          <h1 class="display-5 font-serif fw-bold text-navy mb-3" style="line-height: 1.18;">
            Không Gian Đọc Sách<br>
            <span class="text-amber fst-italic">Mượn Trả Trực Tuyến</span>
          </h1>
          <p class="text-muted mb-4" style="max-width: 540px; font-size: 15px; line-height: 1.75;">
            Tra cứu kho sách theo thời gian thực, đặt giữ sách chỉ với một chạm và theo dõi hạn trả, gia hạn hoàn toàn trực tuyến.
          </p>

          <!-- Integrated Hero Search -->
          <form @submit.prevent="submitHeroSearch" class="hero-search-bar d-flex align-items-center p-1.5 rounded-3 border border-warm bg-ivory mb-4" style="max-width: 520px;">
            <i class="bi bi-search text-muted ms-3 me-2"></i>
            <input
              type="text"
              v-model="heroSearch"
              class="form-control border-0 bg-transparent shadow-none"
              placeholder="Tìm kiếm tên sách hoặc tác giả..."
              style="font-size: 14px;"
            />
            <button type="submit" class="btn btn-navy rounded-2 px-4 py-2 fw-bold small flex-shrink-0">
              Tra cứu
            </button>
          </form>

          <div class="d-flex flex-wrap align-items-center gap-3">
            <router-link to="/books" class="btn btn-amber rounded-pill px-4 py-2 fw-bold d-inline-flex align-items-center gap-2 shadow-xs">
              <i class="bi bi-grid-fill"></i> Duyệt Toàn Bộ Tủ Sách
            </router-link>
            <router-link v-if="authStore.isAdmin" to="/admin" class="btn btn-outline-navy rounded-pill px-4 py-2 fw-semibold d-inline-flex align-items-center gap-2">
              <i class="bi bi-shield-lock"></i> Trang quản trị
            </router-link>
            <router-link v-else-if="authStore.isAuthenticated" to="/history" class="btn btn-outline-navy rounded-pill px-4 py-2 fw-semibold d-inline-flex align-items-center gap-2">
              <i class="bi bi-clock-history"></i> Lịch sử mượn
            </router-link>
            <router-link v-else to="/register" class="btn btn-outline-navy rounded-pill px-4 py-2 fw-semibold d-inline-flex align-items-center gap-2">
              <i class="bi bi-person-plus"></i> Mở thẻ độc giả
            </router-link>
          </div>
        </div>

        <!-- Right Asymmetric Navy Showcase -->
        <div class="col-12 col-lg-5 hero-showcase p-4 p-md-5 text-white d-flex flex-column justify-content-between min-w-0 overflow-hidden">
          <div class="min-w-0 w-100">
            <div class="d-flex align-items-center justify-content-between mb-3 gap-2">
              <span class="text-uppercase fw-bold" style="font-size: 10px; letter-spacing: 0.14em; color: #F59E0B;">
                Sách Đáng Chú Ý
              </span>
              <span class="badge bg-white bg-opacity-10 text-white rounded-pill px-2.5 py-1 flex-shrink-0" style="font-size: 11px;">
                Cập nhật liên tục
              </span>
            </div>

            <div v-if="spotlightBooks.length > 0" class="d-flex flex-column gap-2.5 min-w-0">
              <div
                v-for="(item, idx) in spotlightBooks"
                :key="item._id"
                @click="$router.push(`/books/${item._id}`)"
                class="spotlight-item d-flex align-items-center gap-2.5 p-2.5 rounded-3 cursor-pointer min-w-0 w-100 overflow-hidden"
              >
                <span class="fw-bold font-mono text-warning flex-shrink-0" style="font-size: 12px; width: 20px;">0{{ idx + 1 }}</span>
                <img
                  :src="getImageUrl(item.hinhAnh)"
                  class="rounded-2 flex-shrink-0 bg-white"
                  style="width: 38px; height: 52px; object-fit: cover;"
                  @error="handleImageError"
                  :alt="item.tenSach"
                />
                <div class="min-w-0 flex-grow-1 overflow-hidden">
                  <div class="fw-bold text-white text-truncate small" :title="item.tenSach">{{ item.tenSach }}</div>
                  <div class="text-white-50 text-truncate" style="font-size: 11px;" :title="item.tacGia">{{ item.tacGia }}</div>
                </div>
                <span class="badge rounded-pill flex-shrink-0 px-2 py-1" :class="item.soQuyenHienTai > 0 ? 'bg-success bg-opacity-25 text-white' : 'bg-danger bg-opacity-50 text-white'" style="font-size: 10px;">
                  {{ item.soQuyenHienTai > 0 ? `Còn ${item.soQuyenHienTai}` : 'Hết' }}
                </span>
              </div>
            </div>
            <div v-else class="py-4 text-center text-white-50 small">
              Đang đồng bộ danh mục nổi bật...
            </div>
          </div>

          <div class="mt-4 pt-3 border-top border-white border-opacity-10 d-flex justify-content-between align-items-center small">
            <div>
              <div class="fw-bold text-white">100 Điểm Uy Tín</div>
              <div class="text-white-50" style="font-size: 11px;">Đánh giá minh bạch khi trả đúng hạn</div>
            </div>
            <i class="bi bi-shield-check fs-3 text-warning"></i>
          </div>
        </div>
      </div>
    </section>

    <!-- 3-STEP WORKFLOW STRIP -->
    <section class="mb-5">
      <div class="row g-3">
        <div class="col-12 col-md-4">
          <div class="bv-card p-4 h-100 d-flex align-items-start gap-3">
            <span class="step-num font-serif fw-bold text-amber">01</span>
            <div>
              <h6 class="fw-bold text-navy mb-1">Tra Cứu Thời Gian Thực</h6>
              <p class="text-muted small mb-0">Kiểm tra số lượng sách còn sẵn trên kệ và lọc nhanh theo nhà xuất bản trước khi đến thư viện.</p>
            </div>
          </div>
        </div>
        <div class="col-12 col-md-4">
          <div class="bv-card p-4 h-100 d-flex align-items-start gap-3">
            <span class="step-num font-serif fw-bold text-amber">02</span>
            <div>
              <h6 class="fw-bold text-navy mb-1">Giỏ Sách & Xét Duyệt</h6>
              <p class="text-muted small mb-0">Chọn nhiều đầu sách vào giỏ mượn, gửi yêu cầu trực tuyến để thủ thư phê duyệt nhanh chóng.</p>
            </div>
          </div>
        </div>
        <div class="col-12 col-md-4">
          <div class="bv-card p-4 h-100 d-flex align-items-start gap-3">
            <span class="step-num font-serif fw-bold text-amber">03</span>
            <div>
              <h6 class="fw-bold text-navy mb-1">Gia Hạn & Điểm Uy Tín</h6>
              <p class="text-muted small mb-0">Theo dõi hạn trả, gửi yêu cầu gia hạn trực tuyến và tích lũy điểm uy tín cá nhân.</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- NEW ARRIVALS -->
    <section>
      <div class="d-flex justify-content-between align-items-end mb-4 pb-2 border-bottom border-warm">
        <div>
          <span class="text-amber fw-bold text-uppercase" style="font-size: 11px; letter-spacing: 0.1em;">Cập nhật mới</span>
          <h4 class="fw-bold text-navy font-serif mb-0 mt-1">Tủ Sách Mới Tiếp Nhận</h4>
        </div>
        <router-link to="/books" class="btn btn-sm btn-outline-navy rounded-pill px-3 fw-semibold d-inline-flex align-items-center gap-1">
          Xem tất cả <i class="bi bi-arrow-right"></i>
        </router-link>
      </div>

      <div v-if="isLoading" class="text-center py-5 bv-card">
        <div class="spinner-border text-navy" role="status"></div>
        <p class="mt-3 text-muted small fw-semibold mb-0">Đang tải dữ liệu thư viện...</p>
      </div>

      <div v-else-if="recentBooks.length === 0" class="text-center py-5 text-muted small bv-card">
        Chưa có sách nào khả dụng trong hệ thống.
      </div>

      <div v-else class="row row-cols-2 row-cols-sm-3 row-cols-md-4 row-cols-lg-5 g-3 g-md-4">
        <div v-for="book in recentBooks" :key="book._id" class="col">
          <div class="card h-100 border-warm shadow-xs rounded-4 overflow-hidden hover-lift cursor-pointer bg-white book-card"
               @click="$router.push(`/books/${book._id}`)">
            <div class="d-flex align-items-center justify-content-center bg-ivory position-relative overflow-hidden p-3" style="height: 205px;">
              <img :src="getImageUrl(book.hinhAnh)" class="img-fluid book-cover-img rounded-2 shadow-xs" :alt="book.tenSach" @error="handleImageError">
              <div class="position-absolute" style="top: 10px; right: 10px;">
                <span v-if="book.soQuyenHienTai > 0" class="badge bg-success-subtle text-success border border-success-subtle rounded-pill px-2" style="font-size: 10px;">
                  Còn {{ book.soQuyenHienTai }}
                </span>
                <span v-else class="badge bg-danger-subtle text-danger border border-danger-subtle rounded-pill px-2" style="font-size: 10px;">
                  Hết sách
                </span>
              </div>
            </div>
            <div class="card-body p-3 d-flex flex-column">
              <div class="text-muted text-truncate mb-1" style="font-size: 10px; font-weight: 700;">
                {{ book.maNXB?.tenNXB || 'BookVault' }}
              </div>
              <h6 class="fw-bold text-navy mb-1 text-line-clamp-2 book-title-hover" :title="book.tenSach" style="font-size: 13px; min-height: 36px;">
                {{ book.tenSach }}
              </h6>
              <div class="text-muted text-truncate mb-2" style="font-size: 11px;">{{ book.tacGia }}</div>
              <div class="mt-auto pt-2 border-top border-warm d-flex align-items-center justify-content-between">
                <span class="fw-bold text-amber" style="font-size: 12px;">{{ formatCurrency(book.donGia) }}</span>
                <span class="text-muted" style="font-size: 11px;">{{ book.namXuatBan || '' }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../../store/auth.store';
import api from '../../services/api';
import { getImageUrl, handleImageError, formatCurrency } from '../../utils/formatters';

const router = useRouter();
const authStore = useAuthStore();
const recentBooks = ref([]);
const isLoading = ref(true);
const heroSearch = ref('');

const spotlightBooks = computed(() => recentBooks.value.slice(0, 3));

const fetchRecentBooks = async () => {
  isLoading.value = true;
  try {
    const res = await api.get('/books', { params: { limit: 10 } });
    const all = res.data?.data?.books || res.data?.data || res.data || [];
    recentBooks.value = Array.isArray(all) ? all.slice(0, 10) : [];
  } catch (e) {
    recentBooks.value = [];
  } finally {
    isLoading.value = false;
  }
};

const submitHeroSearch = () => {
  const q = heroSearch.value.trim();
  router.push({ path: '/books', query: q ? { search: q } : {} });
};

onMounted(fetchRecentBooks);
</script>

<style scoped>
.hero-showcase {
  background: linear-gradient(155deg, #142844 0%, #1E3A5F 68%, #294A75 100%);
}
.spotlight-item {
  background-color: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.12);
  transition: background-color 0.2s ease, transform 0.2s ease;
}
.spotlight-item:hover {
  background-color: rgba(255, 255, 255, 0.15);
  transform: translateX(4px);
}
.step-num {
  font-size: 28px;
  line-height: 1;
  flex-shrink: 0;
}
.book-cover-img {
  max-height: 100%;
  object-fit: contain;
  transition: transform 0.3s ease;
}
.book-card:hover .book-cover-img {
  transform: scale(1.05);
}
.book-card:hover .book-title-hover {
  color: #C86D3B !important;
}
</style>
