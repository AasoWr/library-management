<template>
  <div class="min-vh-100 d-flex align-items-center justify-content-center bg-ivory py-4 px-3">
    <div class="w-100 mx-auto" style="max-width: 600px;">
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
            <h5 class="font-serif fw-bold mb-0">Đăng Ký Thẻ Độc Giả</h5>
            <span class="text-white-50" style="font-size: 12px;">Khởi tạo tài khoản mượn sách miễn phí</span>
          </div>
          <i class="bi bi-person-badge text-warning fs-4"></i>
        </div>

        <div class="p-4 p-md-5 bg-white text-start">
          <form @submit.prevent="handleRegister" class="d-flex flex-column gap-3">
            <div class="row g-2">
              <div class="col-md-7">
                <label class="form-label text-navy fw-semibold small mb-1">Họ lót <span class="text-danger">*</span></label>
                <input type="text" class="form-control bv-input" v-model="formData.hoLot" placeholder="Trần Nhật" required>
              </div>
              <div class="col-md-5">
                <label class="form-label text-navy fw-semibold small mb-1">Tên <span class="text-danger">*</span></label>
                <input type="text" class="form-control bv-input" v-model="formData.ten" placeholder="Quan" required>
              </div>
            </div>

            <div class="row g-2">
              <div class="col-md-7">
                <label class="form-label text-navy fw-semibold small mb-1">Số điện thoại <span class="text-danger">*</span></label>
                <input
                  type="tel"
                  class="form-control bv-input"
                  v-model="formData.dienThoai"
                  placeholder="0912345678"
                  required
                  pattern="[0-9]{10,11}"
                  title="Vui lòng nhập số điện thoại từ 10 đến 11 chữ số"
                />
              </div>
              <div class="col-md-5">
                <label class="form-label text-navy fw-semibold small mb-1">Giới tính</label>
                <select class="form-select bv-input cursor-pointer" v-model="formData.phai">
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
                  class="form-control bv-input border-end-0"
                  v-model="formData.password"
                  placeholder="Tối thiểu 6 ký tự"
                  required
                  minlength="6"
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

            <div class="row g-2">
              <div class="col-md-5">
                <label class="form-label text-navy fw-semibold small mb-1">Ngày sinh</label>
                <input type="date" class="form-control bv-input cursor-pointer" v-model="formData.ngaySinh">
              </div>
              <div class="col-md-7">
                <label class="form-label text-navy fw-semibold small mb-1">Địa chỉ liên hệ</label>
                <input type="text" class="form-control bv-input" v-model="formData.diaChi" placeholder="Ninh Kiều, Cần Thơ">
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
              class="btn btn-navy btn-lg rounded-3 fw-bold shadow-xs d-flex align-items-center justify-content-center gap-2 py-2.5 mt-2"
              :disabled="isLoading"
            >
              <span v-if="isLoading" class="spinner-border spinner-border-sm me-1" role="status"></span>
              <i v-else class="bi bi-check-circle-fill fs-5"></i>
              <span>{{ isLoading ? 'Đang xử lý...' : 'TẠO TÀI KHOẢN' }}</span>
            </button>
          </form>

          <div class="text-center mt-4 pt-3 border-top border-warm">
            <span class="text-muted small">Đã có tài khoản?</span>
            <router-link to="/login" class="fw-bold text-amber small ms-1">
              Đăng nhập ngay <i class="bi bi-arrow-right"></i>
            </router-link>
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
  ngaySinh: '',
});

const showTerms = () => {
  Swal.fire({
    title: 'Quy Định Thư Viện BookVault',
    html: `
      <div class="text-start small text-secondary">
        <p><strong>1. Hạn mượn sách:</strong> Độc giả được mượn tối đa 5 quyển sách trong vòng 14 ngày.</p>
        <p><strong>2. Gia hạn:</strong> Được gửi yêu cầu gia hạn 1 lần trực tuyến trước khi quá hạn.</p>
        <p><strong>3. Uy tín & bảo quản:</strong> Trả sách đúng hạn được cộng điểm uy tín; trễ hạn bị trừ điểm và tính phí phạt theo quy định.</p>
      </div>
    `,
    confirmButtonColor: '#1E3A5F',
    confirmButtonText: 'Đã hiểu',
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
      confirmButtonText: 'Đăng nhập ngay',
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
