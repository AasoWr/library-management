<template>
  <div class="row justify-content-center text-start">
    <div class="col-12 col-lg-10 col-xl-9">
      <div class="bv-card overflow-hidden">
        <!-- Header -->
        <div class="bg-navy text-white py-3.5 px-4 d-flex align-items-center justify-content-between">
          <div class="d-flex align-items-center gap-2.5">
            <div class="rounded-2 p-1.5 bg-amber text-white d-flex align-items-center justify-content-center" style="width: 34px; height: 34px;">
              <i class="bi bi-gear-fill fs-5"></i>
            </div>
            <h5 class="font-serif fw-bold text-white mb-0 ms-2 fs-6">Cài Đặt Tham Số Quy Định Thư Viện</h5>
          </div>
        </div>

        <div class="p-4 bg-white">
          <form v-if="!isLoading" class="row g-3" @submit.prevent="saveSettings">
            <div class="col-md-4">
              <div class="p-3 rounded-3 bg-ivory border border-warm h-100 d-flex flex-column justify-content-between">
                <label class="form-label fw-bold text-navy mb-2 d-flex align-items-center gap-2">
                  <i class="bi bi-calendar-check text-amber"></i>
                  <span>Thời Gian Mượn Tối Đa</span>
                </label>
                <div class="input-group mt-auto">
                  <input type="number" class="form-control bv-input font-mono fw-bold" v-model="settings.soNgayMuonToiDa" min="1">
                  <span class="input-group-text bg-cream border-warm text-navy fw-semibold">Ngày</span>
                </div>
              </div>
            </div>

            <div class="col-md-4">
              <div class="p-3 rounded-3 bg-ivory border border-warm h-100 d-flex flex-column justify-content-between">
                <label class="form-label fw-bold text-navy mb-2 d-flex align-items-center gap-2">
                  <i class="bi bi-book text-amber"></i>
                  <span>Giới Hạn Sách Mượn</span>
                </label>
                <div class="input-group mt-auto">
                  <input type="number" class="form-control bv-input font-mono fw-bold" v-model="settings.soSachMuonToiDa" min="1">
                  <span class="input-group-text bg-cream border-warm text-navy fw-semibold">Cuốn</span>
                </div>
              </div>
            </div>

            <div class="col-md-4">
              <div class="p-3 rounded-3 bg-ivory border border-warm h-100 d-flex flex-column justify-content-between">
                <label class="form-label fw-bold text-navy mb-2 d-flex align-items-center gap-2">
                  <i class="bi bi-cash-stack text-amber"></i>
                  <span>Phí Phạt Trễ Hạn</span>
                </label>
                <div class="input-group mt-auto">
                  <input type="number" class="form-control bv-input font-mono fw-bold" v-model="settings.phiPhatTrenNgay" min="0" step="1000">
                  <span class="input-group-text bg-cream border-warm text-navy fw-semibold">đ / ngày</span>
                </div>
              </div>
            </div>
          </form>

          <div v-else class="text-center py-5">
            <div class="spinner-border text-navy mx-auto mb-2" style="width: 2rem; height: 2rem;" role="status"></div>
            <div class="text-muted small fw-medium">Đang tải tham số cài đặt...</div>
          </div>
        </div>

        <div class="bg-ivory border-top border-warm py-3 px-4 d-flex justify-content-end align-items-center gap-2">
          <button class="btn btn-outline-warm btn-sm fw-semibold" @click="fetchSettings">
            <i class="bi bi-arrow-clockwise me-1"></i> Tải lại
          </button>
          <button class="btn btn-navy btn-sm fw-bold px-3 py-1.5 shadow-xs" @click="saveSettings" :disabled="isSaving">
            <span v-if="isSaving" class="spinner-border spinner-border-sm me-1"></span>
            <i v-else class="bi bi-check2-circle me-1"></i> Lưu Quy Định
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import api from '../../services/api';
import notify from '../../utils/notify';

const isSaving = ref(false);
const settings = ref({
  soNgayMuonToiDa: 14,
  phiPhatTrenNgay: 5000,
  soSachMuonToiDa: 5,
});
const isLoading = ref(true);

const fetchSettings = async () => {
  isLoading.value = true;
  try {
    const response = await api.get('/settings');
    if (response.data?.success && response.data?.data) {
      settings.value = response.data.data;
    } else if (response.data) {
      settings.value = response.data;
    }
  } catch (error) {
    console.error('Lỗi lấy cài đặt:', error);
  } finally {
    isLoading.value = false;
  }
};

const saveSettings = async () => {
  isSaving.value = true;
  try {
    await api.put('/settings', settings.value);
    notify.toastSuccess('Đã cập nhật quy định mượn trả thành công!');
  } catch (error) {
    notify.toastError(error.response?.data?.message || 'Không thể lưu tham số quy định.');
  } finally {
    isSaving.value = false;
  }
};

onMounted(fetchSettings);
</script>
