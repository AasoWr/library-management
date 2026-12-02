<template>
  <div class="pt-1 text-start">
    <!-- Header -->
    <div class="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4 pb-3 border-bottom border-warm">
      <div>
        <span class="text-amber fw-bold text-uppercase" style="font-size: 11px; letter-spacing: 0.1em;">Theo dõi giao dịch</span>
        <h3 class="font-serif fw-bold text-navy mb-0 mt-1">Lịch Sử Mượn Trả Sách</h3>
      </div>
      <button class="btn btn-outline-warm btn-sm rounded-pill px-3 fw-semibold" @click="fetchHistory">
        <i class="bi bi-arrow-clockwise me-1"></i> Làm mới
      </button>
    </div>

    <!-- Pill Filter Bar -->
    <div class="bv-card p-2 mb-4">
      <div class="d-flex flex-wrap gap-2">
        <button
          v-for="tab in filterTabs"
          :key="tab.key"
          type="button"
          class="btn btn-sm rounded-3 px-3 py-2 fw-semibold d-flex align-items-center gap-2 border-0"
          :class="selectedFilter === tab.key ? 'btn-navy text-white' : 'bg-transparent text-secondary'"
          @click="selectedFilter = tab.key"
        >
          <i class="bi" :class="tab.icon"></i>
          <span>{{ tab.label }}</span>
          <span
            class="badge rounded-pill"
            :class="selectedFilter === tab.key ? 'bg-amber text-white' : 'bg-ivory text-navy border border-warm'"
            style="font-size: 11px;"
          >
            {{ tab.count }}
          </span>
        </button>
      </div>
    </div>

    <!-- Table -->
    <div class="bv-card overflow-hidden">
      <div class="table-responsive">
        <table class="table table-hover align-middle mb-0">
          <thead class="bg-ivory border-bottom border-warm text-muted" style="font-size: 11px; letter-spacing: 0.04em;">
            <tr>
              <th scope="col" class="ps-4 py-3">MÃ PHIẾU</th>
              <th scope="col" class="py-3">SÁCH MƯỢN</th>
              <th scope="col" class="py-3">NGÀY TẠO</th>
              <th scope="col" class="py-3">HẠN TRẢ</th>
              <th scope="col" class="py-3 text-center">TRẠNG THÁI</th>
              <th scope="col" class="py-3 text-end">TIỀN PHẠT</th>
              <th scope="col" class="pe-4 py-3 text-end">GIA HẠN</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="isLoading">
              <td colspan="7" class="text-center py-5">
                <div class="spinner-border text-navy" style="width: 2rem; height: 2rem;" role="status"></div>
                <p class="mt-2 text-muted fw-semibold mb-0 small">Đang tải lịch sử...</p>
              </td>
            </tr>
            <tr v-else-if="filteredHistory.length === 0">
              <td colspan="7" class="text-center py-5 text-muted">
                <i class="bi bi-journal-x display-6 d-block mb-2"></i>
                Không tìm thấy phiếu mượn phù hợp.
              </td>
            </tr>
            <tr v-else v-for="phieu in filteredHistory" :key="phieu._id">
              <td class="ps-4 py-3 font-mono fw-bold text-muted" style="font-size: 12px;">
                #{{ phieu._id ? phieu._id.slice(-6).toUpperCase() : 'N/A' }}
              </td>
              <td class="py-3">
                <div class="d-flex align-items-center gap-3">
                  <img :src="getImageUrl(phieu.maSach?.hinhAnh)" class="rounded-2 border border-warm flex-shrink-0" style="width: 38px; height: 54px; object-fit: cover;" @error="handleImageError">
                  <div class="min-w-0">
                    <div class="fw-bold text-navy text-truncate" style="max-width: 210px; font-size: 14px;" :title="phieu.maSach?.tenSach">
                      {{ phieu.maSach?.tenSach || 'Sách đã bị xóa' }}
                    </div>
                    <div class="text-muted" style="font-size: 11px;">
                      <i class="bi bi-pen me-1"></i>{{ phieu.maSach?.tacGia || 'N/A' }}
                    </div>
                  </div>
                </div>
              </td>
              <td class="py-3 text-secondary fw-semibold small">{{ formatDate(phieu.createdAt) }}</td>
              <td class="py-3 small">
                <div v-if="phieu.trangThai === 'CHO_DUYET'" class="text-muted fst-italic">Chờ thủ thư duyệt</div>
                <div v-else-if="phieu.trangThai === 'DA_HUY'" class="text-muted">-</div>
                <div v-else>
                  <div :class="[isOverdue(phieu.hanTra) && phieu.trangThai === 'DANG_MUON' ? 'text-danger fw-bold' : 'text-ink fw-semibold']">
                    {{ formatDate(phieu.hanTra) }}
                  </div>
                  <div v-if="phieu.trangThai === 'DA_TRA'" class="text-success fw-bold mt-1" style="font-size: 11px;">
                    Đã trả: {{ formatDate(phieu.ngayTraThucTe) }}
                  </div>
                </div>
              </td>
              <td class="py-3 text-center">
                <span class="badge rounded-pill px-3 py-1 fw-bold border" :class="getStatusBadgeClasses(phieu)" style="font-size: 11px;">
                  {{ getStatusText(phieu) }}
                </span>
              </td>
              <td class="py-3 text-end">
                <div v-if="phieu.tienPhat > 0">
                  <span class="fw-bold text-danger small">{{ formatCurrency(phieu.tienPhat) }}</span>
                  <div class="mt-1">
                    <span v-if="phieu.daThanhToanPhat" class="badge bg-success-subtle text-success border border-success-subtle" style="font-size: 10px;">Đã đóng</span>
                    <span v-else class="badge bg-danger-subtle text-danger border border-danger-subtle" style="font-size: 10px;">Chưa đóng</span>
                  </div>
                </div>
                <span v-else class="text-muted small">-</span>
              </td>
              <td class="pe-4 py-3 text-end">
                <template v-if="phieu.trangThai === 'DANG_MUON' && !isOverdue(phieu.hanTra)">
                  <button
                    v-if="phieu.trangThaiGiaHan === 'KHONG'"
                    class="btn btn-outline-navy btn-sm rounded-pill fw-bold"
                    style="font-size: 11px; padding: 5px 12px;"
                    @click="requestExtension(phieu._id)"
                  >
                    <i class="bi bi-calendar-plus me-1"></i> Xin gia hạn
                  </button>
                  <span v-else-if="phieu.trangThaiGiaHan === 'CHO_DUYET_GIA_HAN'" class="text-warning fw-bold small">
                    <i class="bi bi-hourglass-split"></i> Đang chờ...
                  </span>
                  <span v-else-if="phieu.trangThaiGiaHan === 'DA_GIA_HAN'" class="text-success fw-bold small">
                    <i class="bi bi-check2-circle"></i> Đã gia hạn
                  </span>
                  <span v-else-if="phieu.trangThaiGiaHan === 'TU_CHOI_GIA_HAN'" class="text-danger fw-bold small">
                    <i class="bi bi-x-circle"></i> Bị từ chối
                  </span>
                </template>
                <span v-else class="text-muted small">-</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import api from '../../services/api';
import notify from '../../utils/notify';
import { getImageUrl, handleImageError, formatCurrency, formatDate, isOverdue } from '../../utils/formatters';

const history = ref([]);
const isLoading = ref(true);
const selectedFilter = ref('ALL');

const fetchHistory = async () => {
  isLoading.value = true;
  try {
    const res = await api.get('/borrows');
    history.value = res.data?.success ? res.data.data || [] : Array.isArray(res.data) ? res.data : [];
  } catch (e) {
    history.value = [];
  } finally {
    isLoading.value = false;
  }
};

const stats = computed(() => ({
  total: history.value.length,
  waiting: history.value.filter((p) => p.trangThai === 'CHO_DUYET').length,
  active: history.value.filter((p) => p.trangThai === 'DANG_MUON' && !isOverdue(p.hanTra)).length,
  overdue: history.value.filter((p) => p.trangThai === 'DANG_MUON' && isOverdue(p.hanTra)).length,
  returned: history.value.filter((p) => p.trangThai === 'DA_TRA').length,
}));

const filterTabs = computed(() => [
  { key: 'ALL', label: 'Tất cả', icon: 'bi-journals', count: stats.value.total },
  { key: 'CHO_DUYET', label: 'Chờ duyệt', icon: 'bi-hourglass-split', count: stats.value.waiting },
  { key: 'DANG_MUON', label: 'Đang mượn', icon: 'bi-book-half', count: stats.value.active },
  { key: 'QUA_HAN', label: 'Trễ hạn', icon: 'bi-exclamation-triangle', count: stats.value.overdue },
  { key: 'DA_TRA', label: 'Đã trả', icon: 'bi-check2-circle', count: stats.value.returned },
]);

const filteredHistory = computed(() => {
  if (selectedFilter.value === 'ALL') return history.value;
  if (selectedFilter.value === 'CHO_DUYET') return history.value.filter((p) => p.trangThai === 'CHO_DUYET');
  if (selectedFilter.value === 'DANG_MUON') return history.value.filter((p) => p.trangThai === 'DANG_MUON' && !isOverdue(p.hanTra));
  if (selectedFilter.value === 'DA_TRA') return history.value.filter((p) => p.trangThai === 'DA_TRA');
  if (selectedFilter.value === 'QUA_HAN') return history.value.filter((p) => p.trangThai === 'DANG_MUON' && isOverdue(p.hanTra));
  return history.value;
});

const getStatusText = (p) => {
  if (p.trangThai === 'DANG_MUON' && isOverdue(p.hanTra)) return 'Quá hạn';
  const m = { CHO_DUYET: 'Chờ duyệt', DANG_MUON: 'Đang mượn', DA_TRA: 'Đã trả', DA_HUY: 'Đã hủy' };
  return m[p.trangThai] || p.trangThai;
};

const getStatusBadgeClasses = (p) => {
  if (p.trangThai === 'DANG_MUON' && isOverdue(p.hanTra)) return 'bg-danger-subtle text-danger border-danger-subtle';
  const m = {
    CHO_DUYET: 'bg-warning-subtle text-warning border-warning-subtle',
    DANG_MUON: 'bg-navy-soft text-navy border-warm',
    DA_TRA: 'bg-success-subtle text-success border-success-subtle',
    DA_HUY: 'bg-light text-secondary border-warm',
  };
  return m[p.trangThai] || 'bg-light text-secondary border-warm';
};

const requestExtension = async (id) => {
  const confirmed = await notify.confirm({
    title: 'Xin gia hạn sách?',
    text: 'Yêu cầu gia hạn sẽ được chuyển đến thủ thư để xét duyệt.',
    confirmText: 'Gửi yêu cầu',
    cancelText: 'Quay lại',
  });
  if (confirmed) {
    try {
      await api.put(`/borrows/${id}/extend-request`);
      notify.toastSuccess('Đã gửi yêu cầu gia hạn!');
      fetchHistory();
    } catch (e) {
      notify.toastError(e.response?.data?.message || 'Không thể gửi yêu cầu gia hạn.');
    }
  }
};

onMounted(fetchHistory);
</script>
