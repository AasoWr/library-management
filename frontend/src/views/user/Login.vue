<template>
  <div class="min-vh-100 d-flex align-items-center justify-content-center bg-ivory py-4 px-3">
    <div class="w-100 mx-auto" style="max-width: 470px;">
      <div class="text-center mb-4">
        <router-link to="/" class="d-inline-flex align-items-center gap-2 text-decoration-none">
          <div class="rounded-3 d-flex align-items-center justify-content-center bg-navy text-white shadow-xs" style="width: 42px; height: 42px;">
            <i class="bi bi-journal-richtext fs-5"></i>
          </div>
          <div class="text-start lh-1">
            <span class="font-serif fw-bold text-navy fs-4 d-block">BookVault</span>
            <span class="text-amber fw-bold" style="font-size: 9px; letter-spacing: 0.14em;">THƯ VIỆN SỐ</span>
          </div>
        </router-link>
      </div>

      <div class="bv-card overflow-hidden shadow-editorial">
        <div class="bg-navy text-white px-4 py-3 d-flex justify-content-between align-items-center">
          <div>
            <h5 class="font-serif fw-bold mb-0">Đăng Nhập Hệ Thống</h5>
            <span class="text-white-50" style="font-size: 12px;">Chọn vai trò để tiếp tục</span>
          </div>
          <i class="bi bi-shield-lock text-warning fs-4"></i>
        </div>

        <div class="p-4 p-md-5 bg-white text-start">
          <!-- Role Switcher -->
          <div class="mb-4">
            <div class="p-1 rounded-3 d-flex gap-1 bg-ivory border border-warm">
              <button
                type="button"
                class="btn btn-sm flex-fill py-2 rounded-2 fw-bold d-flex align-items-center justify-content-center gap-2 border-0"
                :class="role === 'user' ? 'btn-navy shadow-xs' : 'text-secondary bg-transparent'"
                @click="role = 'user'"
              >
                <i class="bi bi-person-fill"></i>
                <span>Độc giả</span>
              </button>
              <button
                type="button"
                class="btn btn-sm flex-fill py-2 rounded-2 fw-bold d-flex align-items-center justify-content-center gap-2 border-0"
                :class="role === 'admin' ? 'btn-navy shadow-xs' : 'text-secondary bg-transparent'"
                @click="role = 'admin'"
              >
                <i class="bi bi-shield-lock-fill"></i>
                <span>Quản trị viên</span>
              </button>
            </div>
          </div>

          <form @submit.prevent="handleLogin" class="d-flex flex-column gap-3">
            <div>
              <label class="form-label text-navy fw-semibold small mb-1">Số điện thoại <span class="text-danger">*</span></label>
              <div class="input-group">
                <span class="input-group-text bg-ivory border-warm text-muted">
                  <i class="bi bi-telephone-fill"></i>
                </span>
                <input
                  type="text"
                  class="form-control bv-input fs-6"
                  v-model="dienThoai"
                  placeholder="Nhập số điện thoại đăng ký"
                  required
                />
              </div>
            </div>

            <div>
              <label class="form-label text-navy fw-semibold small mb-1">Mật khẩu <span class="text-danger">*</span></label>
              <div class="input-group">
                <span class="input-group-text bg-ivory border-warm text-muted">
                  <i class="bi bi-lock-fill"></i>
                </span>
                <input
                  :type="showPassword ? 'text' : 'password'"
                  class="form-control bv-input border-end-0 fs-6"
                  v-model="password"
                  placeholder="Nhập mật khẩu"
                  required
                />
                <button
                  type="button"
                  class="input-group-text bg-ivory border-warm text-muted cursor-pointer"
                  @click="showPassword = !showPassword"
                >
                  <i class="bi" :class="showPassword ? 'bi-eye-slash-fill' : 'bi-eye-fill'"></i>
                </button>
              </div>
            </div>

            <button
              type="submit"
              class="btn btn-navy btn-lg rounded-3 fw-bold shadow-xs d-flex align-items-center justify-content-center gap-2 py-2.5 mt-2"
              :disabled="isLoading"
            >
              <span v-if="isLoading" class="spinner-border spinner-border-sm me-1" role="status"></span>
              <i v-else class="bi bi-box-arrow-in-right fs-5"></i>
              <span>{{ isLoading ? 'Đang xác thực...' : 'ĐĂNG NHẬP' }}</span>
            </button>
          </form>

          <div class="text-center mt-4 pt-3 border-top border-warm" v-if="role === 'user'">
            <span class="text-muted small">Chưa có thẻ thư viện?</span>
            <router-link to="/register" class="fw-bold text-amber small ms-1">
              Đăng ký ngay <i class="bi bi-arrow-right"></i>
            </router-link>
          </div>

          <div class="text-center mt-4 pt-3 border-top border-warm" v-else>
            <span class="text-muted small">Khu vực dành cho Thủ thư & Quản trị viên.</span>
            <button type="button" @click="role = 'user'" class="btn btn-link btn-sm p-0 fw-bold text-amber ms-1">
              Về cổng Độc giả
            </button>
          </div>
        </div>
      </div>

      <div class="text-center mt-3">
        <router-link to="/" class="small text-muted fw-semibold">
          <i class="bi bi-arrow-left me-1"></i> Quay lại Trang chủ
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import Swal from 'sweetalert2';
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../../store/auth.store';
import notify from '../../utils/notify';

const router = useRouter();
const authStore = useAuthStore();

const dienThoai = ref('');
const password = ref('');
const role = ref('user');
const isLoading = ref(false);
const showPassword = ref(false);

const handleLogin = async () => {
  isLoading.value = true;
  try {
    await authStore.login({
      dienThoai: dienThoai.value,
      password: password.value,
      role: role.value,
    });

    router.push(authStore.isAdmin ? '/admin' : '/');
    notify.toastSuccess(`Chào mừng ${authStore.user?.ten || authStore.user?.hoTenNV || 'bạn'} quay trở lại!`);
  } catch (error) {
    const errorMsg = error.response?.data?.message || 'Số điện thoại hoặc mật khẩu không chính xác';
    Swal.fire({
      icon: 'error',
      title: 'Đăng nhập thất bại',
      text: errorMsg,
      confirmButtonColor: '#1E3A5F',
    });
  } finally {
    isLoading.value = false;
  }
};
</script>
