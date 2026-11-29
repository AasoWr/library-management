<template>
  <div class="home-page pb-5">
    <!-- HERO BANNER -->
    <div class="hero-banner row align-items-center rounded-4 p-5 shadow overflow-hidden position-relative mb-5">
      <!-- Blobs -->
      <div class="position-absolute rounded-circle" style="width:320px;height:320px;background:rgba(200,109,59,0.08);filter:blur(80px);right:-60px;top:-60px;z-index:1;pointer-events:none;"></div>
      <div class="position-absolute rounded-circle" style="width:420px;height:420px;background:rgba(255,255,255,0.03);filter:blur(100px);left:-80px;bottom:-80px;z-index:1;pointer-events:none;"></div>

      <div class="col-12 col-md-7 position-relative" style="z-index:2;">
        <!-- Welcome badge -->
        <span v-if="authStore.isAuthenticated" class="badge rounded-pill px-3 py-2 mb-4 d-inline-flex align-items-center gap-2 text-white border border-white border-opacity-25" style="background:rgba(255,255,255,0.12);font-size:12px;">
          <span class="rounded-circle bg-amber d-inline-block" style="width:7px;height:7px;"></span>
          Chào mừng trở lại, {{ authStore.user?.ten || authStore.user?.hoTenNV }}! 👋
        </span>
        <span v-else class="badge rounded-pill px-3 py-2 mb-4 d-inline-flex align-items-center gap-2 bg-amber text-white" style="font-size:12px;">
          <i class="bi bi-stars"></i> Thư Viện Thế Hệ Mới
        </span>

        <h1 class="display-4 fw-black text-white mb-3 font-serif" style="line-height:1.15;letter-spacing:-0.02em;">
          KHO TRI THỨC<br><span style="color:#E8C49A;">KHÔNG GIỚI HẠN</span>
        </h1>
        <p class="text-white mb-4" style="max-width:520px;font-size:15px;line-height:1.75;opacity:0.8;">
          BookVault — nơi hội tụ hàng ngàn đầu sách tinh chọn. Mượn sách trực tuyến 24/7, quản lý thông minh, trải nghiệm đọc sách tiện lợi hơn bao giờ hết.
        </p>

        <div class="d-flex flex-wrap gap-3">
          <button @click="goToCatalog" class="btn btn-amber rounded-pill px-4 py-2 fw-bold d-flex align-items-center gap-2 shadow">
            <i class="bi bi-journals"></i> Khám Phá Ngay
          </button>
          <router-link v-if="authStore.isAuthenticated" to="/history" class="btn btn-outline-light rounded-pill px-4 py-2 fw-semibold d-flex align-items-center gap-2">
            <i class="bi bi-clock-history"></i> Lịch sử mượn
          </router-link>
          <router-link v-else to="/register" class="btn btn-outline-light rounded-pill px-4 py-2 fw-semibold d-flex align-items-center gap-2">
            <i class="bi bi-person-plus"></i> Đăng ký miễn phí
          </router-link>
        </div>
      </div>

      <!-- Right visual card -->
      <div class="col-12 col-md-5 d-none d-md-flex align-items-center justify-content-center position-relative" style="z-index:2;">
        <div class="glass-stat-card rounded-4 p-4 text-white text-center animate-floating shadow-lg">
          <div class="rounded-3 mx-auto mb-3 d-flex align-items-center justify-content-center bg-amber" style="width:56px;height:56px;">
            <i class="bi bi-book-half fs-2"></i>
          </div>
          <h4 class="fw-bold font-serif mb-0">BookVault</h4>
          <p class="mb-3 text-uppercase" style="font-size:9px;letter-spacing:.15em;color:rgba(255,255,255,.65);">Thư Viện Số</p>
          <hr style="border-color:rgba(255,255,255,.15);">
          <div class="row g-0 small">
            <div class="col-6 border-end border-white border-opacity-10 text-center">
              <div class="fw-bold">24/7</div>
              <div style="color:rgba(255,255,255,.6);font-size:10px;">Truy cập</div>
            </div>
            <div class="col-6 text-center">
              <div class="fw-bold">Miễn phí</div>
              <div style="color:rgba(255,255,255,.6);font-size:10px;">Thành viên</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- BENEFITS ROW -->
    <div class="mb-5">
      <div class="text-center mb-4">
        <h3 class="fw-bold font-serif text-navy mb-1">Tại sao chọn BookVault?</h3>
        <p class="text-muted" style="font-size:14px;">Hệ thống thư viện số tiện lợi và hiện đại nhất</p>
      </div>
      <div class="row g-4">
        <div class="col-12 col-md-4">
          <div class="card border-warm shadow-sm rounded-4 p-4 text-center hover-lift bg-white h-100">
            <div class="rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3 bg-amber-subtle text-amber" style="width:72px;height:72px;">
              <i class="bi bi-clock-fill fs-2"></i>
            </div>
            <h5 class="fw-bold text-navy mb-2">Truy Cập 24/7</h5>
            <p class="text-muted small mb-0">Mượn sách mọi lúc, mọi nơi — không giới hạn thời gian hay địa điểm.</p>
          </div>
        </div>
        <div class="col-12 col-md-4">
          <div class="card border-warm shadow-sm rounded-4 p-4 text-center hover-lift bg-white h-100">
            <div class="rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3 bg-navy-subtle text-navy" style="width:72px;height:72px;">
              <i class="bi bi-bookmark-star-fill fs-2"></i>
            </div>
            <h5 class="fw-bold text-navy mb-2">Quản Lý Dễ Dàng</h5>
            <p class="text-muted small mb-0">Theo dõi lịch sử mượn, hạn trả và gia hạn trực tuyến ngay từ điện thoại.</p>
          </div>
        </div>
        <div class="col-12 col-md-4">
          <div class="card border-warm shadow-sm rounded-4 p-4 text-center hover-lift bg-white h-100">
            <div class="rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3" style="width:72px;height:72px;background:rgba(22,163,74,.1);color:#16a34a;">
              <i class="bi bi-shield-fill-check fs-2"></i>
            </div>
            <h5 class="fw-bold text-navy mb-2">An Toàn & Tin Cậy</h5>
            <p class="text-muted small mb-0">Bảo mật thông tin, hệ thống điểm uy tín minh bạch cho từng độc giả.</p>
          </div>
        </div>
      </div>
    </div>

    <!-- NEW BOOKS SECTION -->
    <div class="mb-5">
      <div class="d-flex justify-content-between align-items-end mb-4 pb-2 border-bottom border-warm">
        <h4 class="fw-bold text-navy font-serif border-start border-4 border-amber ps-3 mb-0">
          Sách Mới Nhất
        </h4>
        <router-link to="/books" class="text-amber small fw-bold text-decoration-none d-flex align-items-center gap-1">
          Xem tất cả <i class="bi bi-arrow-right"></i>
        </router-link>
      </div>

      <div v-if="isLoading" class="text-center py-5">
        <div class="spinner-border text-navy" role="status" style="color:#1E3A5F!important;">
          <span class="visually-hidden">Loading...</span>
        </div>
        <p class="mt-3 text-muted small fw-semibold">Đang tải dữ liệu thư viện...</p>
      </div>

      <div v-else-if="recentBooks.length === 0" class="text-center py-5 text-muted small border border-warm rounded-4 bg-ivory">
        Chưa có sách nào khả dụng trong hệ thống.
      </div>

      <div v-else class="row row-cols-2 row-cols-sm-3 row-cols-md-4 row-cols-lg-5 g-4">
        <div v-for="book in recentBooks" :key="book._id" class="col">
          <div class="card h-100 border-warm shadow-sm rounded-4 overflow-hidden position-relative hover-lift cursor-pointer bg-white book-card"
               @click="$router.push(`/books/${book._id}`)">
            <!-- Cover -->
            <div class="d-flex align-items-center justify-content-center bg-ivory position-relative overflow-hidden" style="height:200px;">
              <img :src="getImageUrl(book.hinhAnh)" class="img-fluid book-cover-img" :alt="book.tenSach" @error="handleImageError">
              <!-- Hover overlay -->
              <div class="book-hover-overlay position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center">
                <span class="btn btn-light btn-sm rounded-pill fw-bold px-3 py-1 d-flex align-items-center gap-1 shadow" style="font-size:11px;color:#1E3A5F;">
                  <i class="bi bi-eye-fill"></i> Chi Tiết
                </span>
              </div>
              <!-- Status badge -->
              <div class="position-absolute" style="top:8px;right:8px;z-index:5;">
                <span v-if="book.soQuyenHienTai > 0" class="badge bg-success-subtle text-success border border-success-subtle rounded px-2" style="font-size:9px;">Còn sách</span>
                <span v-else class="badge bg-danger-subtle text-danger border border-danger-subtle rounded px-2" style="font-size:9px;">Hết sách</span>
              </div>
            </div>
            <!-- Info -->
            <div class="card-body p-3 d-flex flex-column">
              <h6 class="fw-bold text-navy mb-1 text-truncate book-title-hover" :title="book.tenSach" style="font-size:13px;">{{ book.tenSach }}</h6>
              <div class="text-muted text-truncate mb-2" style="font-size:11px;">{{ book.tacGia }}</div>
              <div class="mt-auto pt-2 border-top border-warm d-flex align-items-center justify-content-between">
                <span class="fw-bold" style="font-size:11px;color:#C86D3B;">{{ formatPrice(book.donGia) }}đ</span>
                <span class="text-muted" style="font-size:10px;">{{ book.namXuatBan }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../../store/auth.store';
import api from '../../services/api';

const router = useRouter();
const authStore = useAuthStore();
const recentBooks = ref([]);
const isLoading = ref(true);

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

const formatPrice = (val) => (!val ? '0' : val.toLocaleString('vi-VN'));
const goToCatalog = () => router.push('/books');

const defaultImage = 'data:image/svg+xml;charset=UTF-8,%3Csvg%20width%3D%2250%22%20height%3D%2270%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Crect%20width%3D%2250%22%20height%3D%2270%22%20fill%3D%22%23E8E3D9%22%2F%3E%3Ctext%20x%3D%2225%22%20y%3D%2238%22%20text-anchor%3D%22middle%22%20fill%3D%22%231E3A5F%22%20font-size%3D%228%22%3ENo%20img%3C%2Ftext%3E%3C%2Fsvg%3E';
const getImageUrl = (path) => {
    if (!path) return defaultImage;
    if (path.startsWith('http') || path.startsWith('data:')) return path;
    return (path.startsWith('/') ? 'http://localhost:3000' : 'http://localhost:3000/') + path;
};
const handleImageError = (e) => { e.target.src = defaultImage; e.target.onerror = null; };

onMounted(fetchRecentBooks);
</script>

<style scoped>
.hero-banner {
  background: linear-gradient(135deg, #142844 0%, #1E3A5F 60%, #2a4d7a 100%);
}
.glass-stat-card {
  width: 240px;
  background: rgba(255,255,255,0.06);
  border: 1px solid rgba(255,255,255,0.12);
  backdrop-filter: blur(16px);
}
.bg-amber { background-color: #C86D3B !important; }
.bg-amber-subtle { background-color: rgba(200,109,59,0.1) !important; }
.bg-navy-subtle { background-color: rgba(30,58,95,0.1) !important; }
.text-amber { color: #C86D3B !important; }
.text-navy { color: #1E3A5F !important; }
.font-serif { font-family: 'Lora', Georgia, serif !important; }
.border-warm { border-color: #E8E3D9 !important; }
.bg-ivory { background-color: #FAF8F4 !important; }
.btn-amber { background-color: #C86D3B; border: none; color: #fff; transition: all .2s; }
.btn-amber:hover { background-color: #a85a2f; color: #fff; }

.book-card { transition: transform .2s ease, box-shadow .2s ease; }
.book-cover-img { height: 100%; object-fit: contain; transition: transform .3s ease; }
.book-hover-overlay { background: rgba(20,40,68,.6); opacity: 0; transition: opacity .3s; }
.book-card:hover .book-hover-overlay { opacity: 1; }
.book-card:hover .book-cover-img { transform: scale(1.05); }
.book-title-hover:hover { color: #C86D3B !important; }

.hover-lift { transition: transform .25s ease, box-shadow .25s ease; }
.hover-lift:hover { transform: translateY(-5px); box-shadow: 0 12px 30px rgba(0,0,0,.08) !important; }
.cursor-pointer { cursor: pointer; }
.fw-black { font-weight: 900; }

@keyframes floating {
  0%,100% { transform: translateY(0); }
  50% { transform: translateY(-12px); }
}
.animate-floating { animation: floating 4s ease-in-out infinite; }
</style>
