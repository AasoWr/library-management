<template>
  <div class="min-vh-100 d-flex align-items-center justify-content-center bg-ivory py-4 px-3">
    <div class="w-100 mx-auto" style="max-width: 960px;">
      <div class="card border border-warm shadow-lg rounded-4 overflow-hidden">
        <div class="row g-0">
          <!-- Left Editorial Navy Panel -->
          <div class="col-md-5 auth-banner text-white p-4 p-lg-5 d-flex flex-column justify-content-between position-relative overflow-hidden">
            <div class="position-relative z-1 text-start">
              <router-link to="/" class="d-inline-flex align-items-center gap-2 text-decoration-none text-white mb-4">
                <div class="rounded-3 d-flex align-items-center justify-content-center" style="width: 40px; height: 40px; background-color: #C86D3B;">
                  <i class="bi bi-journal-richtext fs-5 text-white"></i>
                </div>
                <span class="font-serif fw-bold fs-4">BookVault</span>
              </router-link>

              <h2 class="font-serif fw-bold text-white mb-3">Mở Cánh Cửa Tri Thức Số</h2>
              <p class="small text-white-50 mb-0" style="line-height: 1.7;">
                Tra cứu hàng trăm đầu sách chọn lọc, đặt lịch mượn nhanh chóng và theo dõi hạn trả mọi lúc mọi nơi.
              </p>
            </div>

            <div class="position-relative z-1 mt-4 p-3 rounded-3" style="background: rgba(255, 255, 255, 0.08); border: 1px solid rgba(255, 255, 255, 0.14);">
              <div class="d-flex align-items-center gap-2 text-warning small fw-bold mb-1">
                <i class="bi bi-bookmark-star-fill"></i> Triết lý thư viện
              </div>
              <p class="small fst-italic text-white-50 mb-0">
                "Đọc sách không chỉ để biết thêm, mà để tư duy sâu sắc hơn mỗi ngày."
              </p>
            </div>
          </div>

          <!-- Right Form Panel -->
          <div class="col-md-7 p-4 p-lg-5 bg-white d-flex flex-column justify-content-center text-start">
            <div class="mb-4">
              <span class="text-amber fw-bold text-uppercase" style="font-size: 11px; letter-spacing: 0.1em;">Chào mừng trở lại</span>
              <h3 class="font-serif fw-bold text-navy mt-1 mb-0 fs-3">Đăng Nhập Hệ Thống</h3>
            </div>

            <!-- Role Switcher -->
            <div class="mb-4">
              <div class="p-1 rounded-3 d-flex gap-1" style="background-color: #FAF8F4; border: 1px solid #E8E3D9;">
                <button
                  type="button"
                  class="btn btn-sm flex-fill py-2 rounded-2 fw-bold d-flex align-items-center justify-content-center gap-2 border-0"
                  :class="role === 'user' ? 'btn-navy shadow-xs' : 'text-secondary bg-transparent'"
                  @click="role = 'user'">
                  <i class="bi bi-person-fill"></i>
                  <span>Độc giả</span>
                </button>
                <button
                  type="button"
                  class="btn btn-sm flex-fill py-2 rounded-2 fw-bold d-flex align-items-center justify-content-center gap-2 border-0"
                  :class="role === 'admin' ? 'btn-navy shadow-xs' : 'text-secondary bg-transparent'"
                  @click="role = 'admin'">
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
                    class="form-control form-control-lg bg-ivory border-warm fs-6"
                    v-model="dienThoai"
                    placeholder="Nhập số điện thoại đăng ký"
                    required>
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
                    class="form-control form-control-lg bg-ivory border-warm border-end-0 fs-6"
                    v-model="password"
                    placeholder="Nhập mật khẩu"
                    required>
                  <button
                    type="button"
                    class="input-group-text bg-ivory border-warm text-muted cursor-pointer"
                    @click="showPassword = !showPassword">
                    <i class="bi" :class="showPassword ? 'bi-eye-slash-fill' : 'bi-eye-fill'"></i>
                  </button>
                </div>
              </div>

              <button
                type="submit"
                class="btn btn-navy btn-lg rounded-3 fw-bold shadow-sm d-flex align-items-center justify-content-center gap-2 py-3 mt-2"
                :disabled="isLoading">
                <span v-if="isLoading" class="spinner-border spinner-border-sm me-2" role="status"></span>
                <i v-else class="bi bi-box-arrow-in-right fs-5"></i>
                <span>{{ isLoading ? 'Đang xác thực...' : 'ĐĂNG NHẬP' }}</span>
              </button>
            </form>

            <div class="text-center mt-4 pt-3 border-top border-warm" v-if="role === 'user'">
              <span class="text-muted small">Chưa có thẻ thư viện? </span>
              <router-link to="/register" class="fw-bold text-amber small ms-1">
                Đăng ký tài khoản mới <i class="bi bi-arrow-right"></i>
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
      </div>
    </div>
  </div>
</template>

<script setup>
import Swal from 'sweetalert2';
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../../store/auth.store';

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
            role: role.value
        });

        if (authStore.isAdmin) {
            router.push('/admin');
        } else {
            router.push('/');
        }

        Swal.fire({
            icon: 'success',
            title: 'Đăng nhập thành công',
            text: `Chào mừng ${authStore.user?.ten || authStore.user?.hoTenNV || 'bạn'} quay trở lại!`,
            timer: 1500,
            showConfirmButton: false
        });
    } catch (error) {
        const errorMsg = error.response?.data?.message || 'Số điện thoại hoặc mật khẩu không chính xác';
        Swal.fire({
            icon: 'error',
            title: 'Đăng nhập thất bại',
            text: errorMsg,
            confirmButtonColor: '#1E3A5F'
        });
    } finally {
        isLoading.value = false;
    }
};
</script>

<style scoped>
.cursor-pointer { cursor: pointer; }
.auth-banner {
  background: linear-gradient(155deg, #142844 0%, #1E3A5F 65%, #2B4C7E 100%);
  min-height: 400px;
}
.form-control:focus {
  border-color: #1E3A5F;
  box-shadow: 0 0 0 3px rgba(30, 58, 95, 0.12);
  background-color: #ffffff;
}
</style>
