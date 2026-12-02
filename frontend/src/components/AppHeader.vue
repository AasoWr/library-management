<template>
  <header class="bv-header sticky-top bg-white border-bottom border-warm">
    <div class="bv-top-accent"></div>
    <nav class="navbar navbar-expand-lg py-2">
      <div class="container px-3 px-lg-4" style="max-width: 1240px;">
        <!-- Brand -->
        <router-link class="navbar-brand d-flex align-items-center gap-2 text-decoration-none" to="/" @click="closeMenu">
          <div class="bv-logo d-flex align-items-center justify-content-center rounded-3 shadow-xs">
            <i class="bi bi-journal-richtext text-white fs-5"></i>
          </div>
          <div class="d-flex flex-column lh-1">
            <span class="font-serif fw-bold text-navy fs-5">BookVault</span>
            <span class="text-amber fw-bold" style="font-size: 9px; letter-spacing: 0.14em;">THƯ VIỆN SỐ</span>
          </div>
        </router-link>

        <!-- Mobile Toggle -->
        <button class="navbar-toggler border-0 shadow-none" type="button" @click="toggleMobileMenu" aria-label="Toggle navigation">
          <i class="bi" :class="isMobileMenuOpen ? 'bi-x-lg fs-4 text-navy' : 'bi-list fs-3 text-navy'"></i>
        </button>

        <!-- Links & Search & Actions -->
        <div :class="['collapse navbar-collapse', isMobileMenuOpen ? 'show mt-3 mt-lg-0' : '']" id="navbarNav">
          <ul class="navbar-nav me-auto ms-lg-4 mb-2 mb-lg-0 gap-lg-1">
            <li class="nav-item" @click="closeMenu">
              <router-link to="/" class="nav-link bv-nav-link px-3 py-2 fw-semibold" exact-active-class="active">
                Trang Chủ
              </router-link>
            </li>
            <li class="nav-item" @click="closeMenu">
              <router-link to="/books" class="nav-link bv-nav-link px-3 py-2 fw-semibold" active-class="active">
                Tủ Sách
              </router-link>
            </li>
            <li class="nav-item" @click="closeMenu">
              <router-link to="/about" class="nav-link bv-nav-link px-3 py-2 fw-semibold" active-class="active">
                Giới Thiệu
              </router-link>
            </li>
            <li class="nav-item" @click="closeMenu">
              <router-link to="/contact" class="nav-link bv-nav-link px-3 py-2 fw-semibold" active-class="active">
                Liên Hệ
              </router-link>
            </li>
          </ul>

          <!-- Inline Quick Search -->
          <form @submit.prevent="handleQuickSearch" class="d-none d-xl-flex align-items-center me-3 bv-quick-search">
            <i class="bi bi-search text-muted ms-3 me-2" style="font-size: 13px;"></i>
            <input
              type="text"
              v-model="quickSearch"
              class="form-control border-0 bg-transparent shadow-none py-1 pe-3"
              placeholder="Tìm tên sách, tác giả..."
              style="font-size: 13px; width: 205px;"
            />
          </form>

          <!-- Right Actions -->
          <ul class="navbar-nav align-items-lg-center gap-2">
            <!-- Cart (Readers & Guests) -->
            <li v-if="!authStore.isAdmin" class="nav-item" @click="closeMenu">
              <router-link to="/cart" class="btn bv-cart-pill d-flex align-items-center gap-2 px-3" title="Giỏ sách">
                <i class="bi bi-bag-check text-navy"></i>
                <span class="small fw-semibold text-navy d-none d-sm-inline">Giỏ sách</span>
                <span class="badge rounded-pill bv-cart-badge">
                  {{ cartStore.totalItems }}
                </span>
              </router-link>
            </li>

            <!-- Profile Dropdown -->
            <li class="nav-item dropdown position-relative user-dropdown" v-if="authStore.isAuthenticated">
              <button
                type="button"
                class="btn bv-user-pill d-flex align-items-center gap-2 py-1 px-2"
                @click="toggleDropdown">
                <div class="rounded-circle bg-navy text-white d-flex align-items-center justify-content-center fw-bold overflow-hidden" style="width: 30px; height: 30px; font-size: 12px;">
                  <img v-if="authStore.user?.hinhAnh" :src="userAvatar" class="w-100 h-100 object-fit-cover" @error="handleAvatarError" alt="Avatar">
                  <span v-else>{{ userInitials }}</span>
                </div>
                <span class="small fw-bold text-navy">{{ authStore.user?.ten || authStore.user?.hoTenNV }}</span>
                <i class="bi bi-chevron-down text-muted" style="font-size: 11px;"></i>
              </button>

              <ul v-if="isDropdownOpen" class="dropdown-menu dropdown-menu-end show shadow-lg border border-warm p-3 rounded-4 mt-2 position-absolute" style="min-width: 245px; right: 0; z-index: 1050;">
                <li class="d-flex align-items-center gap-2 pb-3 mb-2 border-bottom border-warm">
                  <div class="rounded-circle bg-navy text-white d-flex align-items-center justify-content-center fw-bold overflow-hidden flex-shrink-0" style="width: 38px; height: 38px;">
                    <img v-if="authStore.user?.hinhAnh" :src="userAvatar" class="w-100 h-100 object-fit-cover" @error="handleAvatarError" alt="Avatar">
                    <span v-else>{{ userInitials }}</span>
                  </div>
                  <div class="overflow-hidden text-start">
                    <h6 class="mb-0 text-sm fw-bold text-navy text-truncate" style="max-width: 155px;">
                      {{ authStore.user?.hoLot ? `${authStore.user.hoLot} ${authStore.user.ten}` : (authStore.user?.hoTenNV || 'Thành viên') }}
                    </h6>
                    <span class="text-muted" style="font-size: 11px;">{{ authStore.user?.dienThoai || authStore.user?.soDienThoai || 'Độc giả' }}</span>
                  </div>
                </li>

                <li v-if="!authStore.isAdmin" class="mb-2">
                  <div class="d-flex align-items-center justify-content-between px-3 py-2 rounded-3 bg-ivory border border-warm">
                    <span class="small text-muted fw-semibold">Điểm uy tín:</span>
                    <span class="badge rounded-pill d-flex align-items-center gap-1 bg-amber-soft text-amber fw-bold">
                      <i class="bi bi-star-fill text-warning"></i>{{ authStore.user?.diemUyTin ?? 100 }}
                    </span>
                  </div>
                </li>

                <li @click="closeMenu">
                  <router-link :to="authStore.isAdmin ? '/admin/profile' : '/profile'" class="dropdown-item d-flex align-items-center gap-2 py-2 rounded-2 text-secondary fw-semibold">
                    <i class="bi bi-person-vcard text-navy"></i><span>Hồ sơ cá nhân</span>
                  </router-link>
                </li>

                <li v-if="!authStore.isAdmin" @click="closeMenu">
                  <router-link to="/history" class="dropdown-item d-flex align-items-center gap-2 py-2 rounded-2 text-secondary fw-semibold">
                    <i class="bi bi-clock-history text-navy"></i><span>Lịch sử mượn trả</span>
                  </router-link>
                </li>

                <li v-if="authStore.isAdmin" @click="closeMenu">
                  <router-link to="/admin" class="dropdown-item d-flex align-items-center gap-2 py-2 rounded-2 text-navy fw-bold bg-navy-soft">
                    <i class="bi bi-shield-lock-fill text-amber"></i><span>Trang quản trị</span>
                  </router-link>
                </li>

                <li class="dropdown-divider my-2"></li>
                <li>
                  <button @click.stop="handleLogout" class="dropdown-item d-flex align-items-center gap-2 py-2 rounded-2 text-danger border-0 bg-transparent text-start w-100 fw-semibold">
                    <i class="bi bi-box-arrow-right"></i><span>Đăng xuất</span>
                  </button>
                </li>
              </ul>
            </li>

            <!-- Login Button -->
            <li v-else @click="closeMenu" class="nav-item">
              <router-link to="/login" class="btn btn-navy fw-bold px-4 py-2 rounded-3 shadow-xs small">
                Đăng nhập
              </router-link>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  </header>
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../store/auth.store';
import { useCartStore } from '../store/cart.store';
import { getImageUrl } from '../utils/formatters';
import notify from '../utils/notify';

const router = useRouter();
const authStore = useAuthStore();
const cartStore = useCartStore();

const isDropdownOpen = ref(false);
const isMobileMenuOpen = ref(false);
const quickSearch = ref('');

const toggleDropdown = () => {
  isDropdownOpen.value = !isDropdownOpen.value;
};

const toggleMobileMenu = () => {
  isMobileMenuOpen.value = !isMobileMenuOpen.value;
};

const closeMenu = () => {
  isDropdownOpen.value = false;
  isMobileMenuOpen.value = false;
};

const handleQuickSearch = () => {
  const q = quickSearch.value.trim();
  closeMenu();
  router.push({ path: '/books', query: q ? { search: q } : {} });
};

const handleClickOutside = (e) => {
  if (!e.target.closest('.user-dropdown')) {
    isDropdownOpen.value = false;
  }
};

onMounted(() => {
  document.addEventListener('click', handleClickOutside);
});

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside);
});

const userInitials = computed(() => {
  const name = authStore.user?.ten || authStore.user?.hoTenNV || 'U';
  const words = name.trim().split(' ');
  return words[words.length - 1].charAt(0).toUpperCase();
});

const userAvatar = computed(() => getImageUrl(authStore.user?.hinhAnh, ''));

const handleAvatarError = (e) => {
  e.target.style.display = 'none';
};

const handleLogout = async () => {
  const isConfirmed = await notify.confirm({
    title: 'Đăng xuất tài khoản?',
    text: 'Bạn có chắc chắn muốn đăng xuất khỏi hệ thống?',
    confirmText: 'Đăng xuất',
    cancelText: 'Quay lại',
  });
  if (isConfirmed) {
    closeMenu();
    authStore.logout();
    cartStore.clearCart();
    router.push('/login');
  }
};
</script>

<style scoped>
.bv-header {
  box-shadow: 0 2px 12px rgba(23, 37, 54, 0.04);
  z-index: 1030;
}
.bv-top-accent {
  height: 3px;
  background: linear-gradient(90deg, #1E3A5F 0%, #C86D3B 65%, #1E3A5F 100%);
}
.bv-logo {
  width: 38px;
  height: 38px;
  background: linear-gradient(135deg, #1E3A5F, #2D5586);
}
.bv-nav-link {
  color: #475569 !important;
  font-size: 14px;
  border-radius: 8px;
  transition: all 0.2s ease;
}
.bv-nav-link:hover {
  color: #1E3A5F !important;
  background-color: #FAF8F4;
}
.bv-nav-link.active {
  color: #1E3A5F !important;
  background-color: rgba(30, 58, 95, 0.08);
  font-weight: 700 !important;
}
.bv-quick-search {
  background-color: #FAF8F4;
  border: 1px solid #E6E0D4;
  border-radius: 10px;
  height: 38px;
}
.bv-quick-search:focus-within {
  border-color: #1E3A5F;
  background-color: #FFFFFF;
}
.bv-cart-pill {
  height: 38px;
  border-radius: 10px;
  background-color: #FAF8F4;
  border: 1px solid #E6E0D4;
}
.bv-cart-pill:hover {
  background-color: #F0ECE3;
}
.bv-cart-badge {
  background-color: #C86D3B;
  color: #fff;
  font-size: 10px;
  padding: 3px 7px;
}
.bv-user-pill {
  background-color: #FAF8F4;
  border: 1px solid #E6E0D4;
  border-radius: 12px;
}
.bv-user-pill:hover {
  background-color: #F2EFE7;
}
.dropdown-item:hover {
  background-color: #FAF8F4;
  color: #1E3A5F !important;
}
</style>
