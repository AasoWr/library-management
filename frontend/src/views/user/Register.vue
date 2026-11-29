<template>
  <div class="min-vh-100 d-flex align-items-center justify-content-center bg-ivory py-4 px-3">
    <div class="w-100 mx-auto" style="max-width: 980px;">
      <div class="card border border-warm shadow-lg rounded-4 overflow-hidden">
        <div class="row g-0">
          <!-- Left Banner -->
          <div class="col-md-5 auth-banner text-white p-4 p-lg-5 d-flex flex-column justify-content-between">
            <div class="text-start">
              <router-link to="/" class="d-inline-flex align-items-center gap-2 text-decoration-none text-white mb-4">
                <div class="rounded-3 d-flex align-items-center justify-content-center" style="width: 40px; height: 40px; background-color: #C86D3B;">
                  <i class="bi bi-journal-richtext fs-5 text-white"></i>
                </div>
                <span class="font-serif fw-bold fs-4">BookVault</span>
              </router-link>

              <h2 class="font-serif fw-bold text-white mb-3">Đăng Ký Thẻ Độc Giả</h2>
              <p class="small text-white-50 mb-4" style="line-height: 1.7;">
                Trở thành thành viên của BookVault để mượn sách miễn phí, gia hạn trực tuyến và tích lũy điểm uy tín.
              </p>
            </div>

            <div class="d-flex flex-column gap-2 small text-white-50 text-start">
              <div class="d-flex align-items-center gap-2">
                <i class="bi bi-check-circle-fill text-warning"></i>
                <span>Mượn tối đa 5 cuốn sách cùng lúc</span>
              </div>
              <div class="d-flex align-items-center gap-2">
                <i class="bi bi-check-circle-fill text-warning"></i>
                <span>Theo dõi lịch sử & hạn trả trực quan</span>
              </div>
              <div class="d-flex align-items-center gap-2">
                <i class="bi bi-check-circle-fill text-warning"></i>
                <span>Hỗ trợ xin gia hạn trực tuyến nhanh chóng</span>
              </div>
            </div>
          </div>

          <!-- Right Form -->
          <div class="col-md-7 p-4 p-lg-5 bg-white d-flex flex-column justify-content-center text-start">
            <div class="mb-4">
              <span class="text-amber fw-bold text-uppercase" style="font-size: 11px; letter-spacing: 0.1em;">Thành viên mới</span>
              <h3 class="font-serif fw-bold text-navy mt-1 mb-0 fs-3">Tạo Tài Khoản Độc Giả</h3>
            </div>

            <form @submit.prevent="handleRegister" class="d-flex flex-column gap-3">
              <div class="row g-2">
                <div class="col-md-7">
                  <label class="form-label text-navy fw-semibold small mb-1">Họ lót <span class="text-danger">*</span></label>
                  <input type="text" class="form-control bg-ivory border-warm" v-model="formData.hoLot" placeholder="Nguyễn Văn" required>
                </div>
                <div class="col-md-5">
                  <label class="form-label text-navy fw-semibold small mb-1">Tên <span class="text-danger">*</span></label>
                  <input type="text" class="form-control bg-ivory border-warm" v-model="formData.ten" placeholder="An" required>
                </div>
              </div>

              <div class="row g-2">
                <div class="col-md-7">
                  <label class="form-label text-navy fw-semibold small mb-1">Số điện thoại <span class="text-danger">*</span></label>
                  <input
                    type="tel"
                    class="form-control bg-ivory border-warm"
                    v-model="formData.dienThoai"
                    placeholder="0912345678"
                    required
                    pattern="[0-9]{10,11}"
                    title="Vui lòng nhập số điện thoại từ 10 đến 11 chữ số">
                </div>
                <div class="col-md-5">
                  <label class="form-label text-navy fw-semibold small mb-1">Giới tính</label>
                  <select class="form-select bg-ivory border-warm cursor-pointer" v-model="formData.phai">
                    <option value="Nam">Nam</option>
                    <option value="Nữ">Nữ</option>
                    <option value="Khác">Khác</option>
                  </select>
                </div>
              </div>

              <div>
                <label class="form-label text-navy fw-semibold small mb-1">Mật khẩu <span class="text-danger">*</span></label>
                <div class="input-group">
                  <input
                    :type="showPassword ? 'text' : 'password'"
                    class="form-control bg-ivory border-warm border-end-0"
                    v-model="formData.password"
                    placeholder="Tối thiểu 6 ký tự"
                    required
                    minlength="6">
                  <button
                    type="button"
                    class="input-group-text bg-ivory border-warm text-muted cursor-pointer"
                    @click="showPassword = !showPassword">
                    <i class="bi" :class="showPassword ? 'bi-eye-slash-fill' : 'bi-eye-fill'"></i>
                  </button>
                </div>
              </div>

              <div class="row g-2">
                <div class="col-md-5">
                  <label class="form-label text-navy fw-semibold small mb-1">Ngày sinh</label>
                  <input type="date" class="form-control bg-ivory border-warm cursor-pointer" v-model="formData.ngaySinh">
                </div>
                <div class="col-md-7">
                  <label class="form-label text-navy fw-semibold small mb-1">Địa chỉ liên hệ</label>
                  <input type="text" class="form-control bg-ivory border-warm" v-model="formData.diaChi" placeholder="Ninh Kiều, Cần Thơ">
                </div>
              </div>

              <div class="form-check pt-1 m-0">
                <input type="checkbox" v-model="agreeTerms" required class="form-check-input cursor-pointer" id="agreeTerms">
                <label class="form-check-label text-secondary small cursor-pointer" for="agreeTerms">
                  Tôi đồng ý với <a href="#" @click.prevent="showTerms" class="text-amber fw-bold">Quy định mượn trả sách</a> của Thư viện.
                </label>
              </div>

              <button
                type="submit"
                class="btn btn-navy btn-lg rounded-3 fw-bold shadow-sm d-flex align-items-center justify-content-center gap-2 py-2.5 mt-2"
                :disabled="isLoading">
                <span v-if="isLoading" class="spinner-border spinner-border-sm me-2" role="status"></span>
                <i v-else class="bi bi-check-circle-fill fs-5"></i>
                <span>{{ isLoading ? 'Đang xử lý...' : 'TẠO TÀI KHOẢN' }}</span>
              </button>
            </form>

            <div class="text-center mt-4 pt-3 border-top border-warm">
              <span class="text-muted small">Đã có tài khoản? </span>
              <router-link to="/login" class="fw-bold text-amber small ms-1">
                Đăng nhập ngay <i class="bi bi-arrow-right"></i>
              </router-link>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import api from '../../services/api';
import Swal from 'sweetalert2';

const router = useRouter();
const isLoading = ref(false);
const showPassword = ref(false);
const agreeTerms = ref(true);

const formData = ref({
    hoLot: '',
    ten: '',
    dienThoai: '',
    phai: 'Nam',
    password: '',
    diaChi: '',
    ngaySinh: ''
});

const showTerms = () => {
    Swal.fire({
        title: 'Quy Định Thư Viện BookVault',
        html: `
          <div class="text-start small text-secondary">
            <p><strong>1. Hạn mượn sách:</strong> Độc giả được mượn tối đa 5 quyển sách trong vòng 14 ngày.</p>
            <p><strong>2. Gia hạn:</strong> Được gửi yêu cầu gia hạn 1 lần trực tuyến trước khi quá hạn.</p>
            <p><strong>3. Uy tín & bảo quản:</strong> Trả sách đúng hạn được cộng điểm uy tín; trễ hạn bị tính phí phạt theo quy định.</p>
          </div>
        `,
        confirmButtonColor: '#1E3A5F',
        confirmButtonText: 'Đã hiểu'
    });
};

const handleRegister = async () => {
    if (!agreeTerms.value) {
        Swal.fire('Thông báo', 'Vui lòng đồng ý với Quy định thư viện để tiếp tục', 'warning');
        return;
    }

    isLoading.value = true;
    try {
        await api.post('/auth/register', formData.value);

        Swal.fire({
            icon: 'success',
            title: 'Đăng ký thành công!',
            text: 'Tài khoản độc giả của bạn đã được khởi tạo. Vui lòng đăng nhập!',
            confirmButtonColor: '#1E3A5F',
            confirmButtonText: 'Đăng nhập ngay'
        }).then(() => {
            router.push('/login');
        });
    } catch (error) {
        const errorMsg = error.response?.data?.message || 'Không thể đăng ký tài khoản. Vui lòng kiểm tra lại thông tin!';
        Swal.fire('Đăng ký thất bại', errorMsg, 'error');
    } finally {
        isLoading.value = false;
    }
};
</script>

<style scoped>
.cursor-pointer { cursor: pointer; }
.auth-banner {
  background: linear-gradient(155deg, #142844 0%, #1E3A5F 65%, #2B4C7E 100%);
  min-height: 420px;
}
.form-control:focus, .form-select:focus {
  border-color: #1E3A5F;
  box-shadow: 0 0 0 3px rgba(30, 58, 95, 0.12);
  background-color: #ffffff;
}
</style>
