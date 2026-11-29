<template>
  <div class="d-flex vh-100 overflow-hidden bg-admin-canvas text-slate-800">
    
    <!-- Sidebar Overlay for mobile -->
    <div 
      v-if="isSidebarOpen" 
      class="position-fixed inset-0 bg-dark bg-opacity-50 z-40 d-md-none backdrop-blur"
      @click="toggleSidebar">
    </div>

    <!-- Sidebar -->
    <aside 
      class="admin-sidebar bg-navy-deep text-white d-flex flex-column z-50 flex-shrink-0 transition-all shadow-lg"
      :class="[isSidebarOpen ? 'sidebar-expanded' : 'sidebar-collapsed']">
      
      <!-- Brand Header -->
      <div class="sidebar-brand d-flex align-items-center justify-content-between p-3 border-bottom border-navy-line">
        <router-link to="/admin" class="text-decoration-none d-flex align-items-center gap-3 overflow-hidden text-white">
          <div class="brand-icon rounded-3 d-flex align-items-center justify-content-center text-white flex-shrink-0 shadow-sm" style="width: 38px; height: 38px; background-color: #C86D3B;">
            <i class="bi bi-journal-richtext fs-5"></i>
          </div>
          <div v-if="isSidebarOpen" class="brand-text text-truncate">
            <h6 class="font-serif fw-bold mb-0 fs-5 text-white">BookVault</h6>
            <span class="text-white-50" style="font-size: 10px; letter-spacing: 0.1em;">ADMIN PORTAL</span>
          </div>
        </router-link>

        <button class="btn btn-sm text-white-50 d-md-none border-0 p-1" @click="toggleSidebar">
          <i class="bi bi-x-lg fs-5"></i>
        </button>
      </div>

      <!-- Navigation Links -->
      <div class="sidebar-menu flex-grow-1 overflow-y-auto p-3 custom-scrollbar">
        <div v-if="isSidebarOpen" class="menu-label text-uppercase text-white-50 fw-bold mb-2 px-2" style="font-size: 10px; letter-spacing: 1px;">
          Tổng Quan
        </div>

        <ul class="nav nav-pills flex-column gap-1 mb-4">
          <li class="nav-item">
            <router-link to="/admin" class="nav-link admin-nav-link d-flex align-items-center gap-3 rounded-3 px-3 py-2.5 text-slate-300" exact-active-class="active">
              <i class="bi bi-bar-chart-steps fs-5 me-1"></i>
              <span v-if="isSidebarOpen" class="text-truncate fw-medium small">Thống Kê Hệ Thống</span>
            </router-link>
          </li>
        </ul>

        <div v-if="isSidebarOpen" class="menu-label text-uppercase text-white-50 fw-bold mb-2 px-2" style="font-size: 10px; letter-spacing: 1px;">
          Nghiệp Vụ Thư Viện
        </div>

        <ul class="nav nav-pills flex-column gap-1 mb-4">
          <li class="nav-item">
            <router-link to="/admin/books" class="nav-link admin-nav-link d-flex align-items-center gap-3 rounded-3 px-3 py-2.5 text-slate-300" active-class="active">
              <i class="bi bi-journal-bookmark-fill fs-5 me-1"></i>
              <span v-if="isSidebarOpen" class="text-truncate fw-medium small">Kho Sách</span>
            </router-link>
          </li>
          <li class="nav-item">
            <router-link to="/admin/borrows" class="nav-link admin-nav-link d-flex align-items-center gap-3 rounded-3 px-3 py-2.5 text-slate-300" active-class="active">
              <i class="bi bi-card-checklist fs-5 me-1"></i>
              <span v-if="isSidebarOpen" class="text-truncate fw-medium small">Mượn / Trả Sách</span>
            </router-link>
          </li>
          <li class="nav-item">
            <router-link to="/admin/readers" class="nav-link admin-nav-link d-flex align-items-center gap-3 rounded-3 px-3 py-2.5 text-slate-300" active-class="active">
              <i class="bi bi-people-fill fs-5 me-1"></i>
              <span v-if="isSidebarOpen" class="text-truncate fw-medium small">Độc Giả</span>
            </router-link>
          </li>
          <li class="nav-item">
            <router-link to="/admin/publishers" class="nav-link admin-nav-link d-flex align-items-center gap-3 rounded-3 px-3 py-2.5 text-slate-300" active-class="active">
              <i class="bi bi-building fs-5 me-1"></i>
              <span v-if="isSidebarOpen" class="text-truncate fw-medium small">Nhà Xuất Bản</span>
            </router-link>
          </li>
        </ul>

        <div v-if="isSidebarOpen" class="menu-label text-uppercase text-white-50 fw-bold mb-2 px-2" style="font-size: 10px; letter-spacing: 1px;">
          Cấu Hình
        </div>

        <ul class="nav nav-pills flex-column gap-1">
          <li class="nav-item">
            <router-link to="/admin/settings" class="nav-link admin-nav-link d-flex align-items-center gap-3 rounded-3 px-3 py-2.5 text-slate-300" active-class="active">
              <i class="bi bi-sliders fs-5 me-1"></i>
              <span v-if="isSidebarOpen" class="text-truncate fw-medium small">Quy Định Mượn Trả</span>
            </router-link>
          </li>
          <li class="nav-item">
            <router-link to="/" class="nav-link admin-nav-link d-flex align-items-center gap-3 rounded-3 px-3 py-2.5" style="color: #FCD34D;">
              <i class="bi bi-box-arrow-up-right fs-5 me-1"></i>
              <span v-if="isSidebarOpen" class="text-truncate fw-medium small">Cổng Độc Giả</span>
            </router-link>
          </li>
        </ul>
      </div>

      <!-- User Info & Logout Footer -->
      <div class="sidebar-footer p-3 border-top border-navy-line" style="background-color: #0D192B;">
        <div class="d-flex align-items-center justify-content-between">
          <div class="d-flex align-items-center gap-2 overflow-hidden">
            <div class="rounded-circle text-white fw-bold d-flex align-items-center justify-content-center flex-shrink-0 shadow-sm" style="width: 36px; height: 36px; background-color: #C86D3B;">
              {{ adminInitials }}
            </div>
            <div v-if="isSidebarOpen" class="text-truncate">
              <div class="fw-bold text-white small leading-tight text-truncate">{{ authStore.user?.hoTenNV || 'Thủ thư' }}</div>
              <span class="badge p-0" style="font-size: 10px; color: #FCD34D;">
                {{ authStore.user?.chucVu || 'Quản trị viên' }}
              </span>
            </div>
          </div>

          <button 
            @click="handleLogout" 
            class="btn btn-sm border-0 rounded-2 p-2 text-danger" 
            title="Đăng xuất khỏi hệ thống">
            <i class="bi bi-box-arrow-right fs-5"></i>
          </button>
        </div>
      </div>
    </aside>

    <!-- Main Content Wrapper -->
    <div class="flex-grow-1 d-flex flex-column min-w-0 vh-100 overflow-y-auto">
      
      <!-- Top Navigation Bar -->
      <header class="bg-white border-bottom border-warm sticky-top z-30 px-3 px-md-4 py-2.5 d-flex align-items-center justify-content-between shadow-xs" style="height: 64px;">
        <div class="d-flex align-items-center gap-3">
          <button class="btn btn-light btn-sm rounded-3 border d-flex align-items-center justify-content-center p-2 text-navy" @click="toggleSidebar" title="Thu gọn / Mở rộng Sidebar">
            <i class="bi bi-list fs-5"></i>
          </button>

          <div class="d-none d-sm-flex align-items-center gap-2 small">
            <span class="font-serif fw-bold text-navy fs-6">{{ currentRouteName }}</span>
          </div>
        </div>

        <div class="d-flex align-items-center gap-2 gap-md-3">
          <router-link to="/" class="btn btn-sm btn-outline-navy rounded-pill px-3 py-1.5 fw-bold d-flex align-items-center gap-1.5">
            <i class="bi bi-house-door-fill"></i>
            <span>Về Trang Chủ</span>
          </router-link>

          <!-- Profile Menu -->
          <div class="dropdown position-relative">
            <button 
              class="btn bg-ivory border border-warm rounded-pill px-3 py-1.5 d-flex align-items-center gap-2 shadow-xs" 
              type="button" 
              @click="isDropdownOpen = !isDropdownOpen">
              <i class="bi bi-person-circle fs-5 text-navy"></i>
              <span class="small fw-bold text-navy d-none d-sm-inline">{{ authStore.user?.hoTenNV || 'Quản trị viên' }}</span>
              <i class="bi bi-chevron-down text-muted" style="font-size: 11px;"></i>
            </button>

            <ul class="dropdown-menu dropdown-menu-end position-absolute shadow-md border-warm rounded-3 p-2 mt-2" :class="{ show: isDropdownOpen }" style="min-width: 210px; right: 0; left: auto;">
              <li class="px-3 py-2 border-bottom border-warm mb-1">
                <div class="fw-bold text-navy small">{{ authStore.user?.hoTenNV }}</div>
                <div class="text-muted text-truncate" style="font-size: 11px;">Chức vụ: {{ authStore.user?.chucVu || 'Quản trị viên' }}</div>
              </li>
              <li>
                <router-link to="/admin/profile" class="dropdown-item rounded-2 py-2 small fw-semibold text-slate-700 d-flex align-items-center gap-2" @click="isDropdownOpen = false">
                  <i class="bi bi-person-vcard text-navy"></i> Hồ sơ tài khoản
                </router-link>
              </li>
              <li>
                <router-link to="/admin/settings" class="dropdown-item rounded-2 py-2 small fw-semibold text-slate-700 d-flex align-items-center gap-2" @click="isDropdownOpen = false">
                  <i class="bi bi-sliders text-amber"></i> Quy định thư viện
                </router-link>
              </li>
              <li><hr class="dropdown-divider my-1"></li>
              <li>
                <button class="dropdown-item rounded-2 py-2 small fw-semibold text-danger d-flex align-items-center gap-2 w-100 border-0 bg-transparent text-start" @click="handleLogout">
                  <i class="bi bi-box-arrow-right"></i> Đăng xuất
                </button>
              </li>
            </ul>
          </div>
        </div>
      </header>

      <!-- Main Content Canvas -->
      <main class="flex-grow-1 p-3 p-md-4 p-xl-4 bg-admin-canvas">
        <router-view v-slot="{ Component }">
          <transition name="fade-slide" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </main>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '../store/auth.store';
import notify from '../utils/notify';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();

const isSidebarOpen = ref(true);
const isDropdownOpen = ref(false);

const toggleSidebar = () => {
  isSidebarOpen.value = !isSidebarOpen.value;
};

const adminInitials = computed(() => {
  const name = authStore.user?.hoTenNV || 'A';
  const words = name.trim().split(' ');
  return words[words.length - 1].charAt(0).toUpperCase();
});

const currentRouteName = computed(() => {
  switch (route.name) {
    case 'Dashboard':
    case 'AdminDashboard':
      return 'Bảng Điều Khiển Tổng Quan';
    case 'AdminBooks':
      return 'Quản Lý Kho Sách';
    case 'AdminPublishers':
      return 'Quản Lý Nhà Xuất Bản';
    case 'AdminReaders':
      return 'Quản Lý Độc Giả';
    case 'AdminBorrows':
      return 'Quản Lý Mượn Trả Sách';
    case 'AdminSettings':
      return 'Cài Đặt Quy Định Thư Viện';
    case 'AdminProfile':
      return 'Hồ Sơ Cá Nhân';
    default:
      return 'Quản Trị Hệ Thống';
  }
});

const handleClickOutside = (e) => {
  if (isDropdownOpen.value && !e.target.closest('.dropdown')) {
    isDropdownOpen.value = false;
  }
};

onMounted(() => {
  document.addEventListener('click', handleClickOutside);
});

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside);
});

const handleLogout = async () => {
  const isConfirmed = await notify.confirm({
    title: 'Đăng xuất tài khoản?',
    text: 'Bạn có muốn đăng xuất khỏi hệ thống thư viện?',
    confirmText: 'Đăng xuất',
    cancelText: 'Quay lại',
    icon: null
  });
  if (isConfirmed) {
    isDropdownOpen.value = false;
    authStore.logout();
    router.push('/login');
  }
};
</script>

<style scoped>
.bg-admin-canvas { background-color: #F4F6FA; }
.bg-navy-deep { background-color: #122138; }
.border-navy-line { border-color: rgba(255, 255, 255, 0.1) !important; }
.text-slate-300 { color: #CBD5E1 !important; }
.text-slate-700 { color: #334155 !important; }
.text-slate-800 { color: #1E293B !important; }

.backdrop-blur { backdrop-filter: blur(4px); }

.admin-sidebar {
  transition: width 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  height: 100vh;
  position: sticky;
  top: 0;
}

@media (min-width: 768px) {
  .sidebar-expanded { width: 256px; }
  .sidebar-collapsed { width: 74px; }

  .sidebar-collapsed .sidebar-brand,
  .sidebar-collapsed .sidebar-brand a {
    justify-content: center !important;
    padding-left: 0.5rem !important;
    padding-right: 0.5rem !important;
    width: 100%;
  }
  .sidebar-collapsed .sidebar-menu {
    padding-left: 0.5rem !important;
    padding-right: 0.5rem !important;
  }
  .sidebar-collapsed .admin-nav-link {
    justify-content: center;
    padding-left: 0 !important;
    padding-right: 0 !important;
    gap: 0 !important;
    border-left: none !important;
  }
  .sidebar-collapsed .admin-nav-link i {
    margin: 0 !important;
  }
  .sidebar-collapsed .sidebar-footer > div {
    flex-direction: column !important;
    gap: 0.75rem;
  }
}

@media (max-width: 767.98px) {
  .admin-sidebar {
    position: fixed;
    top: 0;
    bottom: 0;
    left: 0;
    width: 260px;
  }
  .sidebar-collapsed { transform: translateX(-100%); }
  .sidebar-expanded { transform: translateX(0); }
}

.admin-nav-link {
  transition: all 0.2s ease;
  border-left: 3px solid transparent;
}
.admin-nav-link:hover {
  background-color: rgba(255, 255, 255, 0.08);
  color: #ffffff !important;
}
.admin-nav-link.active {
  background-color: #C86D3B !important;
  color: #ffffff !important;
  border-left-color: #FCD34D;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.18);
}

.shadow-xs { box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05); }

.fade-slide-enter-active,
.fade-slide-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}
.fade-slide-enter-from { opacity: 0; transform: translateY(6px); }
.fade-slide-leave-to { opacity: 0; transform: translateY(-6px); }

.custom-scrollbar::-webkit-scrollbar { width: 4px; }
.custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.2); border-radius: 4px; }
</style>
