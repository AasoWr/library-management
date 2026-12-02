<template>
  <div class="pt-2 text-start">
    <!-- Loading -->
    <div v-if="isLoadingProfile" class="bv-card text-center py-5">
      <div class="spinner-border text-navy" style="width: 2.5rem; height: 2.5rem;" role="status"></div>
      <p class="mt-3 text-muted fw-semibold small mb-0">Đang tải hồ sơ...</p>
    </div>

    <!-- Main Content -->
    <div v-else-if="!hasError" class="row g-4">
      <!-- Left Column: Profile Summary -->
      <div class="col-lg-4">
        <div class="bv-card overflow-hidden text-center h-100 d-flex flex-column">
          <div class="profile-cover-band"></div>
          <div class="p-4 flex-grow-1 d-flex flex-column">
            <div class="avatar-wrapper mb-3">
              <img :src="avatarPreview || avatarUrl" class="avatar-image" @error="handleAvatarError" alt="Avatar">
              <label for="avatarUpload" class="avatar-upload-btn" title="Đổi ảnh đại diện">
                <i class="bi bi-camera-fill small"></i>
              </label>
              <input type="file" id="avatarUpload" class="d-none" accept="image/*" @change="handleFileUpload">
            </div>

            <h4 class="font-serif fw-bold text-navy fs-5 mb-1">
              {{ authStore.isAdmin ? user.hoTenNV : `${user.hoLot} ${user.ten}` }}
            </h4>

            <div class="text-muted mb-3 d-flex align-items-center justify-content-center gap-1 small">
              <i class="bi bi-telephone text-amber"></i> {{ user.dienThoai || user.soDienThoai }}
            </div>

            <div class="mb-4">
              <span class="badge rounded-pill px-3 py-1.5 fw-semibold bg-navy-soft text-navy">
                {{ authStore.isAdmin ? (user.chucVu || 'Quản trị viên') : 'Thành viên Thư Viện' }}
              </span>
            </div>

            <!-- Reputation Widget (Reader) -->
            <div v-if="!authStore.isAdmin" class="p-3 rounded-3 bg-ivory border border-warm text-start mb-3">
              <div class="d-flex justify-content-between align-items-center mb-2">
                <span class="text-muted fw-bold text-uppercase" style="font-size: 10px; letter-spacing: 0.06em;">Điểm uy tín</span>
                <span class="badge rounded-pill fw-bold" :class="(user.diemUyTin ?? 100) < 50 ? 'bg-danger-subtle text-danger' : 'bg-success-subtle text-success'">
                  <i class="bi bi-star-fill text-warning me-1"></i>{{ user.diemUyTin ?? 100 }} / 100
                </span>
              </div>
              <div class="progress" style="height: 7px; background-color: #E6E0D4;">
                <div
                  class="progress-bar rounded-pill"
                  :class="(user.diemUyTin ?? 100) < 50 ? 'bg-danger' : 'bg-navy'"
                  :style="{ width: `${Math.min(100, Math.max(0, user.diemUyTin ?? 100))}%` }"
                ></div>
              </div>
            </div>

            <router-link
              v-if="!authStore.isAdmin"
              to="/history"
              class="option-item d-flex align-items-center justify-content-between py-3 px-2 border-top border-warm mt-auto rounded-2"
            >
              <div class="d-flex align-items-center gap-2">
                <div class="rounded-2 bg-navy-soft text-navy d-flex align-items-center justify-content-center" style="width: 32px; height: 32px;">
                  <i class="bi bi-clock-history"></i>
                </div>
                <span class="fw-semibold text-navy small">Lịch sử mượn trả</span>
              </div>
              <i class="bi bi-chevron-right text-muted small"></i>
            </router-link>
          </div>
        </div>
      </div>

      <!-- Right Column: Forms -->
      <div class="col-lg-8">
        <div class="bv-card p-4 p-md-5 h-100">
          <!-- Tabs -->
          <div class="profile-tabs">
            <button class="profile-tab-btn" :class="{ active: activeTab === 'info' }" @click="activeTab = 'info'">
              <i class="bi bi-person-badge me-2"></i>Thông tin cá nhân
            </button>
            <button class="profile-tab-btn" :class="{ active: activeTab === 'password' }" @click="activeTab = 'password'">
              <i class="bi bi-shield-lock me-2"></i>Đổi mật khẩu
            </button>
          </div>

          <!-- Info Tab -->
          <div v-if="activeTab === 'info'">
            <form @submit.prevent="updateProfile">
              <div class="row g-3">
                <div v-if="!authStore.isAdmin" class="col-md-6">
                  <label class="profile-form-label">Họ lót</label>
                  <input type="text" class="form-control bv-input rounded-3" v-model="user.hoLot" required>
                </div>
                <div v-if="!authStore.isAdmin" class="col-md-6">
                  <label class="profile-form-label">Tên</label>
                  <input type="text" class="form-control bv-input rounded-3" v-model="user.ten" required>
                </div>

                <div v-if="authStore.isAdmin" class="col-12">
                  <label class="profile-form-label">Họ và Tên</label>
                  <input type="text" class="form-control bv-input rounded-3" v-model="user.hoTenNV" required>
                </div>

                <div class="col-md-6">
                  <label class="profile-form-label">Số điện thoại</label>
                  <input v-if="!authStore.isAdmin" type="tel" class="form-control bv-input rounded-3 bg-light" v-model="user.dienThoai" readonly>
                  <input v-else type="tel" class="form-control bv-input rounded-3" v-model="user.soDienThoai" pattern="[0-9]{10,11}">
                  <span v-if="!authStore.isAdmin" class="text-muted d-block mt-1" style="font-size: 11px;">
                    <i class="bi bi-info-circle me-1"></i>Số điện thoại đăng ký không thể thay đổi.
                  </span>
                </div>

                <div v-if="!authStore.isAdmin" class="col-md-6">
                  <label class="profile-form-label">Giới tính</label>
                  <div class="d-flex gap-2">
                    <button
                      v-for="g in ['Nam', 'Nữ', 'Khác']"
                      :key="g"
                      type="button"
                      class="gender-option-btn flex-fill"
                      :class="{ active: user.phai === g }"
                      @click="user.phai = g"
                    >
                      {{ g }}
                    </button>
                  </div>
                </div>

                <div v-if="!authStore.isAdmin" class="col-md-6">
                  <label class="profile-form-label">Ngày sinh</label>
                  <input type="date" class="form-control bv-input rounded-3" v-model="formattedNgaySinh">
                </div>

                <div class="col-12">
                  <label class="profile-form-label">Địa chỉ</label>
                  <input type="text" class="form-control bv-input rounded-3" v-model="user.diaChi">
                </div>
              </div>

              <div class="mt-4 text-end">
                <button type="submit" class="btn btn-navy rounded-3 px-4 py-2 fw-bold d-inline-flex align-items-center gap-2" :disabled="isSavingProfile">
                  <span v-if="isSavingProfile" class="spinner-border spinner-border-sm" role="status"></span>
                  <i v-else class="bi bi-check-circle"></i>
                  Lưu Thông Tin
                </button>
              </div>
            </form>
          </div>

          <!-- Password Tab -->
          <div v-if="activeTab === 'password'">
            <form @submit.prevent="changePassword">
              <div class="row g-3">
                <div class="col-12">
                  <label class="profile-form-label">Mật khẩu hiện tại <span class="text-danger">*</span></label>
                  <input type="password" class="form-control bv-input rounded-3" v-model="pwdForm.oldPassword" required>
                </div>
                <div class="col-md-6">
                  <label class="profile-form-label">Mật khẩu mới <span class="text-danger">*</span></label>
                  <input type="password" class="form-control bv-input rounded-3" v-model="pwdForm.newPassword" required minlength="6">
                </div>
                <div class="col-md-6">
                  <label class="profile-form-label">Xác nhận mật khẩu mới <span class="text-danger">*</span></label>
                  <input type="password" class="form-control bv-input rounded-3" v-model="pwdForm.confirmPassword" required minlength="6">
                </div>
              </div>

              <div class="mt-4 text-end">
                <button type="submit" class="btn btn-amber rounded-3 px-4 py-2 fw-bold d-inline-flex align-items-center gap-2" :disabled="isSavingPwd">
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

    <!-- Error -->
    <div v-else class="bv-card text-center py-5 px-4">
      <i class="bi bi-exclamation-circle text-danger display-4 mb-3"></i>
      <h4 class="fw-bold text-navy">Không thể tải thông tin</h4>
      <p class="text-muted mt-1 small">Vui lòng tải lại trang hoặc đăng nhập lại.</p>
      <button class="btn btn-outline-navy rounded-3 px-4 py-2 mt-3 fw-bold" @click="fetchProfile">Thử lại</button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { useAuthStore } from '../store/auth.store';
import api from '../services/api';
import notify from '../utils/notify';
import { getImageUrl } from '../utils/formatters';

const authStore = useAuthStore();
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
  chucVu: '',
  diemUyTin: 100,
});

const isLoadingProfile = ref(true);
const hasError = ref(false);
const isSavingProfile = ref(false);
const isSavingPwd = ref(false);
const avatarPreview = ref(null);
const pwdForm = ref({ oldPassword: '', newPassword: '', confirmPassword: '' });

const avatarFallback = computed(() => {
  const name = user.value.ten || user.value.hoTenNV || 'U';
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=1E3A5F&color=fff&size=150`;
});

const avatarUrl = computed(() => getImageUrl(user.value.hinhAnh, avatarFallback.value));

const handleAvatarError = (e) => {
  e.target.onerror = null;
  e.target.src = avatarFallback.value;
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
  },
});

const fetchProfile = async () => {
  isLoadingProfile.value = true;
  hasError.value = false;
  try {
    if (authStore.user) user.value = { ...user.value, ...authStore.user };
    const endpoint = authStore.isAdmin ? '/auth/me' : '/readers/profile';
    const res = await api.get(endpoint);
    const freshData = res.data?.data || res.data;
    if (freshData) {
      user.value = { ...user.value, ...freshData, hinhAnh: freshData.hinhAnh || '' };
    }
  } catch (error) {
    if (!authStore.user) hasError.value = true;
  } finally {
    isLoadingProfile.value = false;
  }
};

const handleFileUpload = async (event) => {
  const file = event.target.files[0];
  if (!file) return;
  avatarPreview.value = URL.createObjectURL(file);

  try {
    const formDataUpload = new FormData();
    formDataUpload.append('image', file);
    const uploadRes = await api.post('/upload', formDataUpload);
    const imageUrl = uploadRes.data.data?.imageUrl || uploadRes.data.imageUrl;
    user.value.hinhAnh = imageUrl;

    const updateEndpoint = authStore.isAdmin ? '/auth/profile' : '/readers/profile';
    await api.put(updateEndpoint, { hinhAnh: imageUrl });
    await authStore.fetchCurrentUser();
    notify.toastSuccess('Đã cập nhật ảnh đại diện thành công!');
  } catch (error) {
    notify.toastError('Không thể tải ảnh lên.');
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
          hinhAnh: user.value.hinhAnh,
        }
      : {
          hoLot: user.value.hoLot,
          ten: user.value.ten,
          phai: user.value.phai,
          diaChi: user.value.diaChi,
          ngaySinh: user.value.ngaySinh,
          hinhAnh: user.value.hinhAnh,
        };

    await api.put(updateEndpoint, updateData);
    await authStore.fetchCurrentUser();
    notify.toastSuccess('Đã cập nhật thông tin cá nhân!');
  } catch (error) {
    notify.toastError(error.response?.data?.message || 'Có lỗi xảy ra khi lưu thông tin.');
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
      newPassword: pwdForm.value.newPassword,
    });
    notify.toastSuccess('Đổi mật khẩu thành công!');
    pwdForm.value = { oldPassword: '', newPassword: '', confirmPassword: '' };
  } catch (error) {
    notify.toastError(error.response?.data?.message || 'Mật khẩu hiện tại không chính xác.');
  } finally {
    isSavingPwd.value = false;
  }
};

onMounted(fetchProfile);
</script>

<style scoped>
.profile-cover-band {
  height: 92px;
  background: linear-gradient(135deg, #142844 0%, #1E3A5F 65%, #C86D3B 100%);
}
.avatar-wrapper {
  position: relative;
  width: 126px;
  height: 126px;
  margin: -64px auto 0 auto;
}
.avatar-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 50%;
  border: 4px solid #ffffff;
  box-shadow: 0 8px 20px rgba(20, 40, 68, 0.14);
  background-color: #FAF8F4;
}
.avatar-upload-btn {
  position: absolute;
  bottom: 4px;
  right: 4px;
  width: 34px;
  height: 34px;
  background-color: #C86D3B;
  color: #ffffff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  border: 3px solid #ffffff;
  transition: transform 0.2s ease;
}
.avatar-upload-btn:hover {
  transform: scale(1.08);
}
.profile-tabs {
  border-bottom: 2px solid #E6E0D4;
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
  color: #64748B;
  position: relative;
  cursor: pointer;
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
}
.profile-form-label {
  font-size: 11px;
  font-weight: 700;
  color: #475569;
  margin-bottom: 6px;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  display: block;
}
.gender-option-btn {
  background-color: #FAF8F4;
  border: 1px solid #E6E0D4;
  border-radius: 10px;
  padding: 9px 12px;
  font-size: 13px;
  color: #475569;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}
.gender-option-btn.active {
  background-color: rgba(30, 58, 95, 0.08);
  border-color: #1E3A5F;
  color: #1E3A5F;
}
.option-item:hover {
  background-color: #FAF8F4;
}
</style>
