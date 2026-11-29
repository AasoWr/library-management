<template>
  <div class="pt-20 text-start">
    <!-- Floating Alert Top-Right -->
    <transition name="fade-slide">
      <div v-if="notification.show" class="profile-floating-alert shadow-sm border rounded-3 px-3 py-2" :class="notification.type">
        <i class="bi" :class="notification.type === 'success' ? 'bi-check-circle-fill me-2' : 'bi-exclamation-triangle-fill me-2'"></i>
        {{ notification.message }}
      </div>
    </transition>

    <!-- Loading State -->
    <div v-if="isLoadingProfile" class="profile-card text-center py-5">
      <div class="spinner-border text-teal" style="width: 3rem; height: 3rem;" role="status">
        <span class="visually-hidden">Đang tải...</span>
      </div>
      <p class="mt-3 text-muted fw-semibold" style="font-size: 14px;">Đang tải hồ sơ...</p>
    </div>

    <!-- Main Content -->
    <div v-else-if="!hasError" class="row g-4">
      <!-- Left Column: User Card -->
      <div class="col-lg-4">
        <!-- Profile Summary Card -->
        <div class="profile-card text-center h-100">
          <div class="profile-card-header"></div>
          <div class="profile-card-body p-4">
            <div class="avatar-wrapper mb-3">
              <img :src="avatarPreview || getImageUrl(user.hinhAnh)"
                class="avatar-image" @error="handleImageError">
              <label for="avatarUpload" class="avatar-upload-btn" title="Đổi ảnh đại diện">
                <i class="bi bi-camera-fill text-sm"></i>
              </label>
              <input type="file" id="avatarUpload" class="d-none" accept="image/*" @change="handleFileUpload">
            </div>

            <h4 class="fw-bold text-dark fs-5 mb-1">{{ user.hoLot }} {{ user.ten }} {{ user.hoTenNV }}</h4>
            
            <div class="text-muted mb-3 d-flex align-items-center justify-content-center gap-1.5" style="font-size: 13px;">
              <i class="bi bi-telephone text-teal"></i> {{ user.dienThoai || user.soDienThoai }}
            </div>

            <div class="mb-4">
              <span class="badge rounded-pill px-3 py-1.5 fw-semibold" :class="authStore.isAdmin ? 'bg-teal-subtle text-teal' : 'bg-primary-subtle text-primary'">
                {{ authStore.isAdmin ? 'Quản trị viên' : 'Thành viên Thư Viện' }}
              </span>
            </div>

            <!-- Reputation widget for user -->
            <div v-if="!authStore.isAdmin" class="reputation-card text-start mb-3">
              <div class="d-flex justify-content-between align-items-center mb-0">
                <span class="text-muted fw-bold uppercase-label">Điểm uy tín</span>
                <span class="reputation-badge" :class="{ 'low': user.diemUyTin < 50 }">
                  <i class="bi bi-star-fill text-warning me-1"></i>{{ user.diemUyTin }}
                </span>
              </div>
            </div>

            <!-- For Reader: Lịch sử mượn trả -->
            <router-link v-if="!authStore.isAdmin" to="/history" class="option-item d-flex align-items-center justify-content-between py-3 px-2 border-top border-light mt-auto">
              <div class="d-flex align-items-center gap-2.5">
                <div class="icon-circle bg-teal-subtle text-teal">
                  <i class="bi bi-clock-history"></i>
                </div>
                <span class="option-text ms-2 fw-semibold text-secondary">Lịch sử mượn trả</span>
              </div>
              <i class="bi bi-chevron-right text-muted small transition-arrow"></i>
            </router-link>
          </div>
        </div>
      </div>

      <!-- Right Column: Forms -->
      <div class="col-lg-8">
        <div class="profile-card p-4 h-100">
          <!-- Tabs Header -->
          <div class="profile-tabs">
            <button class="profile-tab-btn" :class="{ active: activeTab === 'info' }" @click="activeTab = 'info'">
              <i class="bi bi-person-badge me-2"></i>Thông tin cá nhân
            </button>
            <button class="profile-tab-btn" :class="{ active: activeTab === 'password' }" @click="activeTab = 'password'">
              <i class="bi bi-shield-lock me-2"></i>Đổi mật khẩu
            </button>
          </div>

          <!-- Tab Contents -->
          <div class="tab-content text-start">
            <!-- Info Tab -->
            <div v-if="activeTab === 'info'" class="fade-in">
              <form @submit.prevent="updateProfile">
                <div class="row g-3">
                  <!-- First & Last Name for Readers -->
                  <div v-if="!authStore.isAdmin" class="col-md-6">
                    <label class="profile-form-label">Họ lót</label>
                    <input type="text" class="form-control profile-input" v-model="user.hoLot" required>
                  </div>
                  <div v-if="!authStore.isAdmin" class="col-md-6">
                    <label class="profile-form-label">Tên</label>
                    <input type="text" class="form-control profile-input" v-model="user.ten" required>
                  </div>

                  <!-- Full Name for Admins -->
                  <div v-if="authStore.isAdmin" class="col-12">
                    <label class="profile-form-label">Họ và Tên</label>
                    <input type="text" class="form-control profile-input" v-model="user.hoTenNV" required>
                  </div>

                  <!-- Phone -->
                  <div class="col-md-6">
                    <label class="profile-form-label">Số điện thoại</label>
                    <input v-if="!authStore.isAdmin" type="tel" class="form-control profile-input" v-model="user.dienThoai" readonly title="Số điện thoại đăng ký không thể thay đổi">
                    <input v-else type="tel" class="form-control profile-input" v-model="user.soDienThoai" pattern="[0-9]{10,11}">
                    <span v-if="!authStore.isAdmin" class="text-muted d-block mt-1" style="font-size: 10px;">
                      <i class="bi bi-info-circle me-1"></i>Không thể thay đổi số điện thoại độc giả.
                    </span>
                  </div>

                  <!-- Gender (Reader only) -->
                  <div v-if="!authStore.isAdmin" class="col-md-6">
                    <label class="profile-form-label">Giới tính</label>
                    <div class="d-flex gap-2">
                      <button 
                        type="button" 
                        class="gender-option-btn flex-fill" 
                        :class="{ active: user.phai === 'Nam' }" 
                        @click="user.phai = 'Nam'"
                      >
                        <i class="bi bi-gender-male text-primary fs-6 me-1.5"></i>Nam
                      </button>
                      <button 
                        type="button" 
                        class="gender-option-btn flex-fill" 
                        :class="{ active: user.phai === 'Nữ' }" 
                        @click="user.phai = 'Nữ'"
                      >
                        <i class="bi bi-gender-female text-danger fs-6 me-1.5"></i>Nữ
                      </button>
                      <button 
                        type="button" 
                        class="gender-option-btn flex-fill" 
                        :class="{ active: user.phai === 'Khác' }" 
                        @click="user.phai = 'Khác'"
                      >
                        <i class="bi bi-gender-ambiguous text-warning fs-6 me-1.5"></i>Khác
                      </button>
                    </div>
                  </div>

                  <!-- Birth Date (Reader only) -->
                  <div v-if="!authStore.isAdmin" class="col-md-6">
                    <label class="profile-form-label">Ngày sinh</label>
                    <input type="date" class="form-control profile-input" v-model="formattedNgaySinh">
                  </div>

                  <!-- Address -->
                  <div class="col-md-12">
                    <label class="profile-form-label">Địa chỉ</label>
                    <input type="text" class="form-control profile-input" v-model="user.diaChi">
                  </div>
                </div>

                <div class="mt-4 text-end">
                  <button type="submit" class="btn btn-teal d-inline-flex align-items-center justify-content-center gap-2" :disabled="isSavingProfile">
                    <span v-if="isSavingProfile" class="spinner-border spinner-border-sm" role="status"></span>
                    <i v-else class="bi bi-check-circle"></i>
                    Lưu Thông Tin
                  </button>
                </div>
              </form>
            </div>

            <!-- Password Tab -->
            <div v-if="activeTab === 'password'" class="fade-in">
              <form @submit.prevent="changePassword">
                <div class="row g-3">
                  <div class="col-12">
                    <label class="profile-form-label">Mật khẩu hiện tại <span class="text-danger">*</span></label>
                    <input type="password" class="form-control profile-input" v-model="pwdForm.oldPassword" required>
                  </div>
                  <div class="col-md-6">
                    <label class="profile-form-label">Mật khẩu mới <span class="text-danger">*</span></label>
                    <input type="password" class="form-control profile-input" v-model="pwdForm.newPassword" required minlength="6">
                  </div>
                  <div class="col-md-6">
                    <label class="profile-form-label">Xác nhận mật khẩu mới <span class="text-danger">*</span></label>
                    <input type="password" class="form-control profile-input" v-model="pwdForm.confirmPassword" required minlength="6">
                  </div>
                </div>
                
                <div class="mt-4 text-end">
                  <button type="submit" class="btn btn-orange d-inline-flex align-items-center justify-content-center gap-2" :disabled="isSavingPwd">
                    <span v-if="isSavingPwd" class="spinner-border spinner-border-sm" role="status"></span>
                    <i v-else class="bi bi-shield-check"></i>
                    Cập Nhật Mật Khẩu
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Error State -->
    <div v-else class="profile-card text-center py-5 px-4 shadow-sm">
      <i class="bi bi-exclamation-circle text-danger display-4 mb-3"></i>
      <h4 class="fw-bold text-dark">Không thể tải thông tin</h4>
      <p class="text-muted mt-1" style="font-size: 13px;">Vui lòng tải lại trang hoặc đăng nhập lại.</p>
      <button class="btn btn-outline-teal rounded-3 px-4 py-2 mt-3 fw-bold" @click="fetchProfile">Thử lại</button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../store/auth.store';
import { useCartStore } from '../store/cart.store';
import api from '../services/api';
import notify from '../utils/notify';

const router = useRouter();
const authStore = useAuthStore();
const cartStore = useCartStore();

const activeTab = ref('info');

const user = ref({
    _id: '',
    hoLot: '',
    ten: '',
    hoTenNV: '',
    dienThoai: '',
    soDienThoai: '',
    phai: 'Nam',
    diaChi: '',
    ngaySinh: '',
    hinhAnh: '',
    diemUyTin: 100
});

const isLoadingProfile = ref(true);
const hasError = ref(false);
const isSavingProfile = ref(false);
const isSavingPwd = ref(false);

const notification = ref({
    show: false,
    message: '',
    type: 'success'
});

const triggerNotification = (msg, type = 'success') => {
    notification.value.message = msg;
    notification.value.type = type;
    notification.value.show = true;
    setTimeout(() => {
        notification.value.show = false;
    }, 3200);
};

const avatarFile = ref(null);
const avatarPreview = ref(null);

const pwdForm = ref({
    oldPassword: '',
    newPassword: '',
    confirmPassword: ''
});

const getImageUrl = (path) => {
    if (!path) return 'https://ui-avatars.com/api/?name=' + encodeURIComponent(user.value.ten || user.value.hoTenNV || 'U') + '&background=764ba2&color=fff&size=150';
    if (path.startsWith('http') || path.startsWith('data:')) return path;
    const baseUrl = 'http://localhost:3000';
    return path.startsWith('/') ? `${baseUrl}${path}` : `${baseUrl}/${path}`;
};

const handleImageError = (e) => {
    e.target.onerror = null;
    e.target.src = 'https://ui-avatars.com/api/?name=' + encodeURIComponent(user.value.ten || user.value.hoTenNV || 'U') + '&background=764ba2&color=fff&size=150';
};

const formattedNgaySinh = computed({
    get() {
        if (!user.value.ngaySinh) return '';
        const d = new Date(user.value.ngaySinh);
        if (isNaN(d.getTime())) return '';
        return d.toISOString().split('T')[0];
    },
    set(newValue) {
        user.value.ngaySinh = newValue;
    }
});

const fetchProfile = async () => {
    isLoadingProfile.value = true;
    hasError.value = false;
    try {
        if (authStore.user) {
            user.value = { ...user.value, ...authStore.user };
        }

        let endpoint = '';
        if (authStore.isAdmin) {
            endpoint = '/auth/me';
        } else {
            endpoint = '/readers/profile';
        }

        const res = await api.get(endpoint);
        const freshData = res.data?.data || res.data;

        if (freshData) {
            user.value = {
                ...user.value,
                ...freshData,
                hinhAnh: freshData.hinhAnh || freshData.avatar || ''
            };
        }
    } catch (error) {
        console.error("Lỗi lấy thông tin:", error);
        if (!authStore.user) {
            hasError.value = true;
        }
    } finally {
        isLoadingProfile.value = false;
    }
};

const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    avatarFile.value = file;
    avatarPreview.value = URL.createObjectURL(file);

    try {
        const formDataUpload = new FormData();
        formDataUpload.append('image', file);

        const uploadRes = await api.post('/upload', formDataUpload, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });

        const imageUrl = uploadRes.data.data?.imageUrl || uploadRes.data.imageUrl;
        user.value.hinhAnh = imageUrl;

        const updateEndpoint = authStore.isAdmin ? '/auth/profile' : '/readers/profile';
        await api.put(updateEndpoint, { hinhAnh: imageUrl });

        await authStore.fetchCurrentUser();
        triggerNotification('Đã cập nhật ảnh đại diện thành công!', 'success');
    } catch (error) {
        console.error("Lỗi upload avatar:", error);
        triggerNotification('Không thể tải ảnh lên.', 'error');
    }
};

const updateProfile = async () => {
    isSavingProfile.value = true;
    try {
        const updateEndpoint = authStore.isAdmin ? '/auth/profile' : '/readers/profile';
        const updateData = authStore.isAdmin
            ? {
                hoTenNV: user.value.hoTenNV,
                soDienThoai: user.value.soDienThoai,
                diaChi: user.value.diaChi,
                hinhAnh: user.value.hinhAnh
            }
            : {
                hoLot: user.value.hoLot,
                ten: user.value.ten,
                phai: user.value.phai,
                diaChi: user.value.diaChi,
                ngaySinh: user.value.ngaySinh,
                hinhAnh: user.value.hinhAnh
            };

        await api.put(updateEndpoint, updateData);
        await authStore.fetchCurrentUser();
        triggerNotification('Đã cập nhật thông tin cá nhân thành công!', 'success');
    } catch (error) {
        console.error("Lỗi cập nhật profile:", error);
        triggerNotification(error.response?.data?.message || 'Có lỗi xảy ra khi lưu thông tin.', 'error');
    } finally {
        isSavingProfile.value = false;
    }
};

const changePassword = async () => {
    if (pwdForm.value.newPassword !== pwdForm.value.confirmPassword) {
        return notify.toastWarning('Mật khẩu xác nhận không khớp!');
    }

    isSavingPwd.value = true;
    try {
        await api.put('/auth/password', {
            oldPassword: pwdForm.value.oldPassword,
            newPassword: pwdForm.value.newPassword
        });

        notify.toastSuccess('Đổi mật khẩu thành công. Hãy ghi nhớ mật khẩu mới!');
        pwdForm.value = { oldPassword: '', newPassword: '', confirmPassword: '' };
    } catch (error) {
        console.error("Lỗi đổi mật khẩu:", error);
        const errorMsg = error.response?.data?.message || 'Mật khẩu cũ không chính xác.';
        notify.toastError(errorMsg);
    } finally {
        isSavingPwd.value = false;
    }
};

const handleLogout = async () => {
    const isConfirmed = await notify.confirm({
        title: 'Đăng xuất tài khoản?',
        text: 'Bạn có muốn đăng xuất khỏi hệ thống thư viện?',
        confirmText: 'Đăng xuất',
        cancelText: 'Quay lại',
        icon: null
    });
    if (isConfirmed) {
        authStore.logout();
        cartStore.clearCart();
        router.push('/login');
    }
};

onMounted(() => {
    fetchProfile();
});
</script>

<style scoped>
.profile-card {
  background: rgba(255, 255, 255, 0.7);
  border: 1px solid rgba(255, 255, 255, 0.6);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-radius: 24px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.04);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.profile-card-body {
  flex-grow: 1;
  display: flex;
  flex-direction: column;
}

.profile-card-header {
  height: 100px;
  background: linear-gradient(135deg, rgba(30, 58, 95, 0.12), rgba(200, 109, 59, 0.15));
  border-top-left-radius: 24px;
  border-top-right-radius: 24px;
}

.avatar-wrapper {
  position: relative;
  width: 140px;
  height: 140px;
  margin: -70px auto 0 auto;
}

.avatar-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 50%;
  border: 4px solid #ffffff;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  background-color: #f8f9fa;
}

.avatar-upload-btn {
  position: absolute;
  bottom: 5px;
  right: 5px;
  width: 38px;
  height: 38px;
  background: linear-gradient(135deg, #1E3A5F, #C86D3B);
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 4px 10px rgba(30, 58, 95, 0.3);
  transition: all 0.2s ease;
  border: 3px solid #ffffff;
}

.avatar-upload-btn:hover {
  transform: scale(1.1);
  box-shadow: 0 6px 14px rgba(30, 58, 95, 0.4);
}

.text-teal {
  color: #1E3A5F !important;
}

.bg-teal-subtle {
  background-color: rgba(30, 58, 95, 0.1) !important;
}

.reputation-card {
  background-color: rgba(248, 250, 252, 0.8);
  border: 1px solid rgba(226, 232, 240, 0.8);
  border-radius: 16px;
  padding: 12px 16px;
  width: 100%;
}

.reputation-badge {
  background-color: rgba(22, 163, 74, 0.1);
  color: #16a34a;
  border: 1px solid rgba(22, 163, 74, 0.2);
  border-radius: 20px;
  font-weight: 700;
  padding: 4px 12px;
  font-size: 11px;
  display: inline-flex;
  align-items: center;
}

.reputation-badge.low {
  background-color: rgba(220, 38, 38, 0.1);
  color: #dc2626;
  border: 1px solid rgba(220, 38, 38, 0.2);
}

.progress-bar-custom {
  height: 8px;
  border-radius: 4px;
  background-color: #e2e8f0;
  overflow: hidden;
}

.progress-bar-fill {
  height: 100%;
  background: linear-gradient(90deg, #10b981, #059669);
  transition: width 0.5s cubic-bezier(0.4, 0, 0.2, 1);
}

.uppercase-label {
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.profile-tabs {
  border-bottom: 2px solid #f1f5f9;
  display: flex;
  gap: 24px;
  margin-bottom: 24px;
}

.profile-tab-btn {
  background: none;
  border: none;
  padding-bottom: 12px;
  font-size: 14px;
  font-weight: 600;
  color: #94a3b8;
  position: relative;
  cursor: pointer;
  transition: color 0.2s ease;
}

.profile-tab-btn:hover {
  color: #475569;
}

.profile-tab-btn.active {
  color: #1E3A5F;
  font-weight: 700;
}

.profile-tab-btn.active::after {
  content: '';
  position: absolute;
  bottom: -2px;
  left: 0;
  width: 100%;
  height: 2px;
  background-color: #C86D3B;
  border-radius: 2px;
}

.profile-form-label {
  font-size: 11px;
  font-weight: 700;
  color: #475569;
  margin-bottom: 6px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.profile-input, .profile-select {
  background-color: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 10px 16px;
  font-size: 13px;
  color: #1e293b;
  transition: all 0.2s ease;
}

.profile-input:focus, .profile-select:focus {
  background-color: #ffffff;
  border-color: #1E3A5F;
  box-shadow: 0 0 0 4px rgba(30, 58, 95, 0.12);
  outline: none;
}

.gender-option-btn {
  background-color: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 10px 16px;
  font-size: 13px;
  color: #475569;
  font-weight: 600;
  transition: all 0.2s ease;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.gender-option-btn:hover {
  background-color: #f1f5f9;
  border-color: #cbd5e1;
  color: #1e293b;
}

.gender-option-btn.active {
  background-color: rgba(30, 58, 95, 0.1);
  border-color: #1E3A5F;
  color: #1E3A5F;
  box-shadow: 0 0 0 4px rgba(30, 58, 95, 0.12);
}

.profile-input[readonly] {
  background-color: #f1f5f9;
  color: #94a3b8;
  cursor: not-allowed;
  border-color: #e2e8f0;
}

.btn-teal {
  background-color: #1E3A5F;
  border: none;
  color: white;
  border-radius: 12px;
  padding: 11px 24px;
  font-size: 13px;
  font-weight: 700;
  transition: all 0.2s ease;
  cursor: pointer;
}

.btn-teal:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 15px rgba(30, 58, 95, 0.25);
  background-color: #142844;
}

.btn-orange {
  background-color: #C86D3B;
  border: none;
  color: white;
  border-radius: 12px;
  padding: 11px 24px;
  font-size: 13px;
  font-weight: 700;
  transition: all 0.2s ease;
  cursor: pointer;
}

.btn-orange:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 15px rgba(200, 109, 59, 0.25);
  background-color: #a85a2f;
}

.btn-outline-teal {
  border: 1px solid #1E3A5F;
  color: #1E3A5F;
  background-color: transparent;
  transition: all 0.2s ease;
}

.btn-outline-teal:hover {
  background-color: #1E3A5F;
  color: white;
}

.option-item {
  text-decoration: none;
  cursor: pointer;
  background-color: transparent;
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  display: flex;
}

.option-item:hover {
  background-color: rgba(13, 148, 136, 0.04);
}

.option-item:hover .option-text {
  color: #0d9488 !important;
}

.option-item:hover .transition-arrow {
  transform: translateX(4px);
  color: #0d9488 !important;
}

.icon-circle {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  flex-shrink: 0;
}

.bg-warning-subtle {
  background-color: rgba(245, 158, 11, 0.1) !important;
}

.text-warning {
  color: #f59e0b !important;
}

.bg-primary-subtle {
  background-color: rgba(59, 130, 246, 0.1) !important;
}

.text-primary {
  color: #3b82f6 !important;
}

.transition-arrow {
  transition: transform 0.2s ease, color 0.2s ease;
}

.fade-in {
  animation: fadeIn 0.3s ease-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.profile-floating-alert {
  position: fixed;
  top: 90px;
  right: 24px;
  z-index: 9999;
  font-size: 13px;
  font-weight: 600;
  display: flex;
  align-items: center;
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05) !important;
  pointer-events: none;
}

.profile-floating-alert.success {
  background-color: #f0fdf4;
  color: #16a34a;
  border: 1px solid #bbf7d0 !important;
}

.profile-floating-alert.error {
  background-color: #fef2f2;
  color: #dc2626;
  border: 1px solid #fca5a5 !important;
}

.fade-slide-enter-active,
.fade-slide-leave-active {
  transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}
.fade-slide-enter-from {
  opacity: 0;
  transform: translate3d(20px, -20px, 0);
}
.fade-slide-leave-to {
  opacity: 0;
  transform: translate3d(20px, -20px, 0);
}
</style>
