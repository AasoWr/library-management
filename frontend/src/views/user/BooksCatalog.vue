<template>
  <div class="pt-0 pb-3 text-start">
    <!-- Page Heading -->
    <div class="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4 pb-3 border-bottom border-warm">
      <div>
        <span class="text-amber fw-bold text-uppercase" style="font-size: 11px; letter-spacing: 0.1em;">Danh mục tài liệu</span>
        <h2 class="font-serif fw-bold text-navy mb-0 mt-1">Tủ Sách Thư Viện</h2>
      </div>
      <div class="text-muted small fw-semibold">
        Hiển thị <span class="text-navy fw-bold">{{ displayedBooks.length }}</span> đầu sách
        <span v-if="selectedPublisherName !== 'Tất cả NXB'"> · {{ selectedPublisherName }}</span>
      </div>
    </div>

    <!-- SIDEBAR + GRID LAYOUT -->
    <div class="row g-4 align-items-start">
      <!-- Left Filter Sidebar -->
      <aside class="col-12 col-lg-3">
        <div class="bv-card p-4 sticky-lg-top" style="top: 86px;">
          <div class="d-flex align-items-center justify-content-between mb-3">
            <h6 class="fw-bold text-navy mb-0 d-flex align-items-center gap-2">
              <i class="bi bi-sliders text-amber"></i> Bộ Lọc Tra Cứu
            </h6>
            <button
              v-if="searchQuery || selectedPublisher || onlyAvailable"
              type="button"
              class="btn btn-link btn-sm p-0 text-amber fw-semibold"
              @click="clearFilters"
            >
              Đặt lại
            </button>
          </div>

          <!-- Keyword -->
          <form @submit.prevent="handleSearch" class="mb-4">
            <label class="form-label text-muted text-uppercase mb-2 fw-bold" style="font-size: 10px;">Từ khóa</label>
            <div class="input-group">
              <input
                type="text"
                class="form-control bv-input rounded-start-3"
                style="font-size: 13px;"
                v-model="searchQuery"
                placeholder="Tên sách, tác giả..."
              />
              <button class="btn btn-navy rounded-end-3 px-3" type="submit" title="Tìm kiếm">
                <i class="bi bi-search"></i>
              </button>
            </div>
          </form>

          <!-- Stock Toggle -->
          <div class="mb-4 pb-3 border-bottom border-warm">
            <div class="form-check form-switch">
              <input class="form-check-input cursor-pointer" type="checkbox" id="onlyAvailableSwitch" v-model="onlyAvailable">
              <label class="form-check-label small fw-semibold text-navy cursor-pointer" for="onlyAvailableSwitch">
                Chỉ hiện sách còn sẵn
              </label>
            </div>
          </div>

          <!-- Publisher Filter List -->
          <div>
            <label class="form-label text-muted text-uppercase mb-2 fw-bold" style="font-size: 10px;">Nhà xuất bản</label>
            <div class="d-flex flex-column gap-1 publisher-list">
              <button
                type="button"
                class="btn btn-sm text-start rounded-2 px-3 py-2 fw-semibold border-0"
                :class="selectedPublisher === '' ? 'bg-navy text-white' : 'bg-transparent text-secondary publisher-btn'"
                @click="selectPublisher('')"
              >
                Tất cả Nhà xuất bản
              </button>
              <button
                v-for="nxb in publishers"
                :key="nxb._id"
                type="button"
                class="btn btn-sm text-start rounded-2 px-3 py-2 fw-semibold border-0 text-truncate"
                :class="selectedPublisher === nxb._id ? 'bg-navy text-white' : 'bg-transparent text-secondary publisher-btn'"
                :title="nxb.tenNXB"
                @click="selectPublisher(nxb._id)"
              >
                {{ nxb.tenNXB }}
              </button>
            </div>
          </div>
        </div>
      </aside>

      <!-- Right Book Catalog Grid -->
      <section class="col-12 col-lg-9">
        <div v-if="isLoading" class="text-center py-5 bv-card">
          <div class="spinner-border text-navy" style="width: 2.5rem; height: 2.5rem;" role="status"></div>
          <p class="mt-3 text-muted fw-semibold small mb-0">Đang truy xuất tủ sách...</p>
        </div>

        <div v-else-if="displayedBooks.length === 0" class="text-center py-5 bv-card p-5">
          <i class="bi bi-journal-x text-muted mb-3 d-block" style="font-size: 54px;"></i>
          <h5 class="fw-bold text-navy">Không tìm thấy ấn phẩm phù hợp</h5>
          <p class="text-muted mx-auto mb-4 small" style="max-width: 380px;">
            Vui lòng thử điều chỉnh từ khóa tìm kiếm hoặc chọn nhà xuất bản khác.
          </p>
          <button v-if="searchQuery || selectedPublisher || onlyAvailable" class="btn btn-navy rounded-pill px-4 fw-bold small" @click="clearFilters">
            Xem tất cả sách
          </button>
        </div>

        <div v-else class="row g-3 g-md-4">
          <div v-for="book in displayedBooks" :key="book._id" class="col-12 col-sm-6 col-xl-4">
            <div class="card h-100 border-warm shadow-xs rounded-4 overflow-hidden hover-lift bg-white book-card d-flex flex-column">
              <!-- Cover -->
              <div
                class="position-relative bg-ivory text-center p-3 d-flex align-items-center justify-content-center cursor-pointer overflow-hidden border-bottom border-warm"
                style="height: 225px;"
                @click="$router.push(`/books/${book._id}`)"
              >
                <img :src="getImageUrl(book.hinhAnh)" class="h-100 rounded-2 book-img-hover" :alt="book.tenSach" @error="handleImageError">
                <span
                  class="position-absolute badge rounded-pill px-2.5 py-1"
                  style="top: 10px; right: 10px; font-size: 10px;"
                  :class="book.soQuyenHienTai > 0 ? 'bg-success-subtle text-success border border-success-subtle' : 'bg-danger text-white'"
                >
                  {{ book.soQuyenHienTai > 0 ? `Kho: ${book.soQuyenHienTai}` : 'Đã hết' }}
                </span>
              </div>

              <!-- Info -->
              <div class="card-body p-3 p-md-4 d-flex flex-column">
                <div class="text-uppercase text-muted mb-1 text-truncate" style="font-size: 10px; font-weight: 700;">
                  <i class="bi bi-building me-1 text-amber"></i>{{ book.maNXB?.tenNXB || 'N/A' }}
                </div>
                <h6
                  class="fw-bold text-navy mb-1 book-title cursor-pointer text-line-clamp-2"
                  style="font-size: 15px; line-height: 1.45; min-height: 43px;"
                  :title="book.tenSach"
                  @click="$router.push(`/books/${book._id}`)"
                >
                  {{ book.tenSach }}
                </h6>
                <div class="small text-muted mb-3 text-truncate" style="font-size: 12px;">
                  <i class="bi bi-pen me-1"></i>{{ book.tacGia }}
                </div>

                <div class="mt-auto pt-3 border-top border-warm d-flex justify-content-between align-items-center">
                  <span class="fw-bold text-amber" style="font-size: 15px;">{{ formatCurrency(book.donGia) }}</span>
                  <span class="text-muted small">{{ book.namXuatBan || '' }}</span>
                </div>
              </div>

              <!-- Action -->
              <div v-if="!authStore.isAdmin" class="px-3 px-md-4 pb-3 pb-md-4 pt-0">
                <button
                  class="btn btn-navy rounded-3 w-100 fw-bold d-flex align-items-center justify-content-center gap-2"
                  style="font-size: 13px;"
                  :disabled="book.soQuyenHienTai <= 0 || cartStore.totalItems >= maxBorrowBooks || cartStore.getQuantityInCart(book._id) >= book.soQuyenHienTai"
                  @click.stop="handleAddToCart(book)"
                >
                  <span v-if="book.soQuyenHienTai <= 0"><i class="bi bi-x-circle me-1"></i>Hết Sách</span>
                  <span v-else class="d-flex align-items-center gap-2">
                    <i class="bi bi-cart-plus"></i> Thêm Vào Giỏ
                    <span
                      v-if="cartStore.getQuantityInCart(book._id) > 0"
                      class="badge bg-amber rounded-pill text-white"
                      style="font-size: 10px;"
                    >
                      {{ cartStore.getQuantityInCart(book._id) }}
                    </span>
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Pagination -->
        <nav v-if="totalPages > 1 && !isLoading" class="mt-4 d-flex justify-content-center">
          <ul class="pagination pagination-sm shadow-xs border border-warm rounded-3 bg-white p-1 gap-1 mb-0">
            <li class="page-item" :class="{ 'disabled opacity-50': currentPage === 1 }">
              <button class="page-link border-0 text-ink bg-transparent rounded-3 px-3 py-2 fw-semibold" @click="changePage(currentPage - 1)">Trước</button>
            </li>
            <li class="page-item" v-for="page in totalPages" :key="page">
              <button
                class="page-link border-0 rounded-3 px-3 py-2 fw-bold"
                :class="page === currentPage ? 'bg-navy text-white shadow-xs' : 'text-ink bg-transparent'"
                @click="changePage(page)"
              >
                {{ page }}
              </button>
            </li>
            <li class="page-item" :class="{ 'disabled opacity-50': currentPage === totalPages }">
              <button class="page-link border-0 text-ink bg-transparent rounded-3 px-3 py-2 fw-semibold" @click="changePage(currentPage + 1)">Sau</button>
            </li>
          </ul>
        </nav>
      </section>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch, computed } from 'vue';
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

const books = ref([]);
const publishers = ref([]);
const selectedPublisher = ref('');
const onlyAvailable = ref(false);
const isLoading = ref(true);
const searchQuery = ref(route.query.search || '');
const currentPage = ref(1);
const totalPages = ref(1);
const maxBorrowBooks = ref(5);

const selectedPublisherName = computed(() => {
  if (!selectedPublisher.value) return 'Tất cả NXB';
  const found = publishers.value.find((p) => p._id === selectedPublisher.value);
  return found ? found.tenNXB : 'Tất cả NXB';
});

const displayedBooks = computed(() => {
  if (!onlyAvailable.value) return books.value;
  return books.value.filter((b) => b.soQuyenHienTai > 0);
});

const fetchBooks = async () => {
  isLoading.value = true;
  try {
    const res = await api.get('/books', {
      params: {
        page: currentPage.value,
        limit: 12,
        search: searchQuery.value,
        maNXB: selectedPublisher.value,
      },
    });
    if (res.data?.success && res.data?.data) {
      books.value = res.data.data.books || [];
      totalPages.value = res.data.data.totalPages || 1;
      currentPage.value = res.data.data.currentPage || 1;
    } else {
      const raw = res.data?.data || res.data;
      books.value = Array.isArray(raw) ? raw : [];
      totalPages.value = 1;
    }
  } catch (e) {
    books.value = [];
  } finally {
    isLoading.value = false;
  }
};

const selectPublisher = (id) => {
  selectedPublisher.value = id;
  handleSearch();
};

const handleSearch = () => {
  currentPage.value = 1;
  fetchBooks();
};

const clearFilters = () => {
  searchQuery.value = '';
  selectedPublisher.value = '';
  onlyAvailable.value = false;
  handleSearch();
};

const changePage = (page) => {
  if (page >= 1 && page <= totalPages.value) {
    currentPage.value = page;
    fetchBooks();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
};

const fetchPublishers = async () => {
  try {
    const res = await api.get('/publishers');
    publishers.value = res.data?.data || res.data || [];
  } catch (e) {}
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
    router.push('/login');
    return;
  }
  const result = cartStore.addToCart(book, maxBorrowBooks.value);
  if (result?.added) notify.toastSuccess(`Đã thêm "${book.tenSach}" vào giỏ sách`);
  else if (result?.atMax) notify.toastWarning('Đã đạt giới hạn mượn hoặc vượt quá số lượng sách trong kho!');
};

watch(
  () => route.query.search,
  (v) => {
    searchQuery.value = v || '';
    currentPage.value = 1;
    fetchBooks();
  }
);

onMounted(() => {
  fetchSettings();
  fetchPublishers();
  fetchBooks();
});
</script>

<style scoped>
.publisher-list {
  max-height: 280px;
  overflow-y: auto;
}
.publisher-btn:hover {
  background-color: #FAF8F4 !important;
  color: #1E3A5F !important;
}
.book-img-hover {
  object-fit: contain;
  transition: transform 0.3s ease;
}
.book-card:hover .book-img-hover {
  transform: scale(1.05);
}
.book-title:hover {
  color: #C86D3B !important;
}
</style>
