<template>
  <div class="pt-0 pb-2">
    <!-- FILTER PANEL -->
    <div class="card border-warm shadow-sm rounded-4 px-4 py-3 mb-4 bg-white">
      <form @submit.prevent="handleSearch" class="row g-3 align-items-end">
        <!-- Keyword -->
        <div class="col-12 col-md-5">
          <label class="form-label text-muted text-uppercase mb-2" style="font-size:10px;font-weight:700;">Tìm kiếm từ khóa</label>
          <div class="input-group bg-ivory border-warm rounded-3 px-3 py-2 align-items-center" style="height:43px;">
            <i class="bi bi-search text-muted me-2" style="font-size:14px;"></i>
            <input type="text" class="form-control bg-transparent border-0 p-0 text-dark focus-none"
              style="font-size:13px;" v-model="searchQuery" placeholder="Tên sách, tác giả...">
          </div>
        </div>

        <!-- Publisher dropdown -->
        <div class="col-12 col-md-4">
          <label class="form-label text-muted text-uppercase mb-2" style="font-size:10px;font-weight:700;">Nhà xuất bản</label>
          <div class="position-relative" ref="dropdownRef">
            <button type="button" class="form-select bg-ivory border-warm rounded-3 px-3 py-2 text-dark focus-none d-flex align-items-center justify-content-between text-start"
              style="font-size:13px;height:43px;width:100%;" @click="isDropdownOpen = !isDropdownOpen">
              <span>{{ selectedPublisherName }}</span>
            </button>
            <ul v-if="isDropdownOpen" class="dropdown-menu show shadow-lg border-0 p-2 rounded-3 mt-1 position-absolute w-100 overflow-y-auto"
              style="max-height:250px;z-index:1000;background:#fff;">
              <li>
                <button type="button" class="dropdown-item rounded-2 py-2 px-3 text-dark text-start"
                  style="font-size:13px;" :class="{'active-filter': selectedPublisher === ''}" @click="selectPublisher('')">
                  Tất cả NXB
                </button>
              </li>
              <li v-for="nxb in publishers" :key="nxb._id">
                <button type="button" class="dropdown-item rounded-2 py-2 px-3 text-dark text-start text-truncate"
                  style="font-size:13px;" :class="{'active-filter': selectedPublisher === nxb._id}"
                  :title="nxb.tenNXB" @click="selectPublisher(nxb._id)">
                  {{ nxb.tenNXB }}
                </button>
              </li>
            </ul>
          </div>
        </div>

        <!-- Buttons -->
        <div class="col-12 col-md-3 d-flex gap-2">
          <button class="btn btn-navy rounded-3 fw-bold shadow-sm text-white flex-grow-1" style="font-size:13px;height:43px;" type="submit">
            Tìm kiếm
          </button>
          <button v-if="searchQuery || selectedPublisher" class="btn btn-outline-navy rounded-3 px-3 fw-bold" style="font-size:13px;height:43px;" type="button" @click="clearFilters">
            <i class="bi bi-arrow-counterclockwise"></i>
          </button>
        </div>
      </form>
    </div>

    <!-- BOOK GRID -->
    <div class="row g-4">
      <div class="col-12">
        <!-- Loading -->
        <div v-if="isLoading" class="text-center py-5 bg-white border-warm rounded-4 shadow-sm">
          <div class="spinner-border text-navy" style="width:3rem;height:3rem;" role="status"></div>
          <p class="mt-3 text-muted fw-semibold" style="font-size:14px;">Đang truy xuất tủ sách...</p>
        </div>

        <!-- Empty -->
        <div v-else-if="!books || books.length === 0" class="text-center py-5 bg-white border-warm rounded-4 shadow-sm p-5">
          <i class="bi bi-journal-x text-muted mb-3" style="font-size:64px;"></i>
          <h4 class="fw-bold text-navy" style="font-size:18px;">Không tìm thấy sách phù hợp</h4>
          <p class="text-muted mx-auto mb-4" style="max-width:400px;font-size:13px;">Vui lòng thử điều chỉnh lại từ khóa hoặc nhà xuất bản khác.</p>
          <button v-if="searchQuery || selectedPublisher" class="btn btn-navy rounded-3 px-4 fw-bold" style="font-size:13px;" @click="clearFilters">
            Xem tất cả sách
          </button>
        </div>

        <!-- Grid -->
        <div v-else class="row g-4">
          <div v-for="book in books" :key="book._id" class="col-12 col-sm-6 col-md-4 col-lg-3">
            <div class="card h-100 border-warm shadow-sm rounded-4 overflow-hidden hover-lift bg-white book-card d-flex flex-column">
              <!-- Cover -->
              <div class="position-relative bg-ivory text-center p-3 d-flex align-items-center justify-content-center cursor-pointer overflow-hidden border-bottom border-warm"
                   style="height:240px;" @click="$router.push(`/books/${book._id}`)">
                <img :src="getImageUrl(book.hinhAnh)" class="h-100 object-contain rounded-3 book-img-hover" :alt="book.tenSach" @error="handleImageError">
                <div v-if="book.soQuyenHienTai <= 0"
                  class="position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center bg-dark bg-opacity-75" style="z-index:2;">
                  <span class="badge bg-danger rounded-pill px-3 py-2 text-uppercase" style="font-size:10px;font-weight:700;">Đã hết sách</span>
                </div>
              </div>

              <!-- Details -->
              <div class="card-body p-4 d-flex flex-column text-start">
                <div class="text-uppercase text-muted mb-2 text-truncate" style="font-size:9px;font-weight:700;" :title="book.maNXB?.tenNXB">
                  <i class="bi bi-building me-1 text-amber"></i>{{ book.maNXB?.tenNXB || 'N/A' }}
                </div>
                <h6 class="fw-bold text-navy mb-2 book-title cursor-pointer text-line-clamp-2"
                    style="font-size:14px;line-height:1.5;min-height:42px;" :title="book.tenSach"
                    @click="$router.push(`/books/${book._id}`)">{{ book.tenSach }}</h6>
                <div class="small text-muted mb-3 text-truncate" style="font-size:12px;">
                  <i class="bi bi-pen me-1 text-muted"></i>{{ book.tacGia }}
                </div>
                <div class="mt-auto w-100 d-flex justify-content-between align-items-center pt-3 border-top border-warm">
                  <span class="fw-bold" style="font-size:15px;color:#C86D3B;">{{ formatCurrency(book.donGia) }}</span>
                  <span class="badge bg-light text-dark border border-warm rounded-3 px-2" style="font-size:11px;">Kho: {{ book.soQuyenHienTai }}</span>
                </div>
              </div>

              <!-- Action -->
              <div v-if="!authStore.isAdmin" class="px-4 pb-4 pt-0 mt-auto">
                <button class="btn btn-navy rounded-3 w-100 fw-bold shadow-sm d-flex align-items-center justify-content-center gap-2 hover-lift"
                  style="font-size:12px;"
                  :disabled="book.soQuyenHienTai <= 0 || cartStore.totalItems >= maxBorrowBooks || cartStore.getQuantityInCart(book._id) >= book.soQuyenHienTai"
                  @click.stop="handleAddToCart(book)">
                  <span v-if="book.soQuyenHienTai <= 0"><i class="bi bi-x-circle me-1"></i>Hết Sách</span>
                  <span v-else class="d-flex align-items-center gap-2">
                    <i class="bi bi-cart-plus fs-6"></i> Mượn Sách
                    <span v-if="cartStore.getQuantityInCart && cartStore.getQuantityInCart(book._id) > 0"
                      class="badge bg-danger rounded-pill text-white border border-white" style="font-size:9px;padding:3px 6px;">
                      {{ cartStore.getQuantityInCart(book._id) }}
                    </span>
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Pagination -->
        <nav v-if="totalPages > 1 && !isLoading" class="mt-5 d-flex justify-content-center">
          <ul class="pagination pagination-sm shadow-sm border border-warm rounded-3 bg-white p-1 gap-1 mb-0">
            <li class="page-item" :class="{'disabled opacity-50': currentPage === 1}">
              <button class="page-link border-0 text-dark bg-transparent rounded-3 px-3 py-2 hover-navy" style="font-weight:600;font-size:12px;" @click="changePage(currentPage-1)">Trước</button>
            </li>
            <li class="page-item" v-for="page in totalPages" :key="page">
              <button class="page-link border-0 rounded-3 px-3 py-2" style="font-weight:700;font-size:12px;"
                :class="page === currentPage ? 'bg-navy text-white shadow-sm' : 'text-dark bg-transparent hover-navy'"
                @click="changePage(page)">{{ page }}</button>
            </li>
            <li class="page-item" :class="{'disabled opacity-50': currentPage === totalPages}">
              <button class="page-link border-0 text-dark bg-transparent rounded-3 px-3 py-2 hover-navy" style="font-weight:600;font-size:12px;" @click="changePage(currentPage+1)">Sau</button>
            </li>
          </ul>
        </nav>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import api from '../../services/api';
import { useCartStore } from '../../store/cart.store';
import { useAuthStore } from '../../store/auth.store';
import notify from '../../utils/notify';

const route = useRoute();
const router = useRouter();
const cartStore = useCartStore();
const authStore = useAuthStore();
const isDropdownOpen = ref(false);
const dropdownRef = ref(null);

const selectedPublisherName = computed(() => {
    if (!selectedPublisher.value) return 'Tất cả NXB';
    const found = publishers.value.find(p => p._id === selectedPublisher.value);
    return found ? found.tenNXB : 'Tất cả NXB';
});

const selectPublisher = (id) => { selectedPublisher.value = id; isDropdownOpen.value = false; handleSearch(); };
const handleClickOutside = (e) => { if (dropdownRef.value && !dropdownRef.value.contains(e.target)) isDropdownOpen.value = false; };

const books = ref([]);
const publishers = ref([]);
const selectedPublisher = ref('');
const isLoading = ref(true);
const searchQuery = ref(route.query.search || '');
const currentPage = ref(1);
const totalPages = ref(1);
const maxBorrowBooks = ref(5);

const fetchBooks = async () => {
    isLoading.value = true;
    try {
        const url = `/books?page=${currentPage.value}&limit=12&search=${encodeURIComponent(searchQuery.value)}&maNXB=${selectedPublisher.value}`;
        const res = await api.get(url);
        if (res.data?.success && res.data?.data) {
            books.value = res.data.data.books || [];
            totalPages.value = res.data.data.totalPages || 1;
            currentPage.value = res.data.data.currentPage || 1;
        } else {
            const raw = res.data?.data || res.data;
            books.value = Array.isArray(raw) ? raw : [];
            totalPages.value = 1;
        }
    } catch (e) { books.value = []; } finally { isLoading.value = false; }
};

const handleSearch = () => { currentPage.value = 1; fetchBooks(); };
const clearFilters = () => { searchQuery.value = ''; selectedPublisher.value = ''; handleSearch(); };
const changePage = (page) => { if (page >= 1 && page <= totalPages.value) { currentPage.value = page; fetchBooks(); window.scrollTo({ top: 0, behavior: 'smooth' }); } };

const fetchPublishers = async () => {
    try { const res = await api.get('/publishers'); publishers.value = res.data?.data || res.data || []; } catch (e) {}
};

const fetchSettings = async () => {
    if (!authStore.isAuthenticated) return;
    try {
        const res = await api.get('/settings');
        const s = res.data?.data || res.data;
        if (s?.soSachMuonToiDa) maxBorrowBooks.value = s.soSachMuonToiDa;
    } catch (e) {}
};

const handleAddToCart = (book) => {
    if (!authStore.isAuthenticated) {
        notify.toastInfo('Vui lòng đăng nhập để thêm sách vào giỏ mượn!');
        router.push('/login'); return;
    }
    const result = cartStore.addToCart(book, maxBorrowBooks.value);
    if (result?.added) notify.toastSuccess(`Đã thêm "${book.tenSach}" vào giỏ sách`);
    else if (result?.atMax) notify.toastWarning('Đã đạt giới hạn mượn hoặc vượt quá số lượng sách trong kho!');
};

const formatCurrency = (val) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);

const defaultImage = 'data:image/svg+xml;charset=UTF-8,%3Csvg%20width%3D%2250%22%20height%3D%2270%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Crect%20width%3D%2250%22%20height%3D%2270%22%20fill%3D%22%23E8E3D9%22%2F%3E%3C%2Fsvg%3E';
const getImageUrl = (path) => {
    if (!path) return defaultImage;
    if (path.startsWith('http') || path.startsWith('data:')) return path;
    return (path.startsWith('/') ? 'http://localhost:3000' : 'http://localhost:3000/') + path;
};
const handleImageError = (e) => { e.target.src = defaultImage; e.target.onerror = null; };

watch(() => route.query.search, (v) => { searchQuery.value = v || ''; currentPage.value = 1; fetchBooks(); });
onMounted(() => { window.addEventListener('click', handleClickOutside); fetchSettings(); fetchPublishers(); fetchBooks(); });
onUnmounted(() => window.removeEventListener('click', handleClickOutside));
</script>

<style scoped>
.text-navy { color: #1E3A5F !important; }
.text-amber { color: #C86D3B !important; }
.bg-navy { background-color: #1E3A5F !important; }
.bg-ivory { background-color: #FAF8F4 !important; }
.border-warm { border-color: #E8E3D9 !important; }
.btn-navy { background-color: #1E3A5F; border: none; color: #fff; transition: all .2s; }
.btn-navy:hover:not(:disabled) { background-color: #142844; color: #fff; }
.btn-navy:disabled { opacity: .6; cursor: not-allowed; }
.btn-outline-navy { border: 1px solid #1E3A5F; color: #1E3A5F; background: transparent; transition: all .2s; }
.btn-outline-navy:hover { background-color: #1E3A5F; color: #fff; }
.hover-navy:hover { color: #1E3A5F !important; }
.focus-none:focus { outline: none !important; box-shadow: none !important; }
.cursor-pointer { cursor: pointer; }

.active-filter { background-color: rgba(30,58,95,.08) !important; color: #1E3A5F !important; font-weight: 700; }
.dropdown-item:hover { background-color: rgba(30,58,95,.06) !important; color: #1E3A5F !important; }

.book-card { transition: transform .2s ease, box-shadow .2s ease; }
.book-img-hover { transition: transform .3s ease; object-fit: contain; }
.book-card:hover .book-img-hover { transform: scale(1.06) rotate(1deg); }
.book-title:hover { color: #C86D3B !important; }

.text-line-clamp-2 { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.hover-lift { transition: transform .25s ease, box-shadow .25s ease; }
.hover-lift:hover { transform: translateY(-4px); box-shadow: 0 10px 25px rgba(0,0,0,.07) !important; }
.object-contain { object-fit: contain; }
</style>
