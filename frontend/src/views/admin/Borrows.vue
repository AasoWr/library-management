<template>
  <div class="d-flex flex-column gap-4 text-start">
    <!-- Header -->
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-3">
      <div>
        <h4 class="font-serif fw-bold text-navy mb-1 d-flex align-items-center gap-2">
          <i class="bi bi-card-checklist text-amber"></i>
          <span>Quản Lý Mượn Trả Sách</span>
        </h4>
        <p class="text-muted small mb-0">Theo dõi tiến độ duyệt mượn, gia hạn, thu hồi và tính phí phạt trễ hạn</p>
      </div>

      <button class="btn btn-outline-warm btn-sm fw-semibold" @click="fetchBorrows">
        <i class="bi bi-arrow-clockwise me-1"></i> Làm mới
      </button>
    </div>

    <!-- Category Tabs -->
    <div class="bv-card p-2">
      <ul class="nav nav-pills gap-1">
        <li class="nav-item">
          <button
            class="nav-link border-0 fw-semibold px-3 py-2 rounded-3 small"
            :class="currentTab === '' ? 'bg-navy text-white' : 'text-muted'"
            @click="changeTab('')"
          >
            Tất cả ({{ borrows.length }})
          </button>
        </li>
        <li class="nav-item">
          <button
            class="nav-link border-0 fw-semibold px-3 py-2 rounded-3 small"
            :class="currentTab === 'CHO_DUYET' ? 'bg-navy text-white' : 'text-muted'"
            @click="changeTab('CHO_DUYET')"
          >
            Chờ duyệt
            <span v-if="countPending > 0" class="badge rounded-pill bg-amber text-white ms-1 px-2">
              {{ countPending }}
            </span>
          </button>
        </li>
        <li class="nav-item">
          <button
            class="nav-link border-0 fw-semibold px-3 py-2 rounded-3 small"
            :class="currentTab === 'DANG_MUON' ? 'bg-navy text-white' : 'text-muted'"
            @click="changeTab('DANG_MUON')"
          >
            Đang mượn
          </button>
        </li>
        <li class="nav-item">
          <button
            class="nav-link border-0 fw-semibold px-3 py-2 rounded-3 small"
            :class="currentTab === 'DA_TRA' ? 'bg-navy text-white' : 'text-muted'"
            @click="changeTab('DA_TRA')"
          >
            Đã trả
          </button>
        </li>
        <li class="nav-item">
          <button
            class="nav-link border-0 fw-semibold px-3 py-2 rounded-3 small"
            :class="currentTab === 'DA_HUY' ? 'bg-navy text-white' : 'text-muted'"
            @click="changeTab('DA_HUY')"
          >
            Đã hủy
          </button>
        </li>
      </ul>
    </div>

    <!-- Borrows Table -->
    <div class="bv-card overflow-hidden">
      <div class="table-responsive">
        <table class="table table-hover align-middle mb-0">
          <thead class="bg-ivory text-muted border-bottom border-warm" style="font-size: 11px;">
            <tr>
              <th scope="col" class="ps-4 py-3">MÃ PHIẾU</th>
              <th scope="col" class="py-3">ĐỘC GIẢ</th>
              <th scope="col" class="py-3">SÁCH MƯỢN</th>
              <th scope="col" class="py-3">HẠN TRẢ & NGÀY TRẢ</th>
              <th scope="col" class="text-center py-3">TRẠNG THÁI / PHẠT</th>
              <th scope="col" class="text-end pe-4 py-3">XỬ LÝ THAO TÁC</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="isLoading">
              <td colspan="6" class="text-center py-5">
                <div class="spinner-border text-navy mx-auto mb-2" style="width: 2rem; height: 2rem;"></div>
                <div class="text-muted small fw-medium">Đang nạp danh sách phiếu mượn...</div>
              </td>
            </tr>
            <tr v-else-if="filteredBorrows.length === 0">
              <td colspan="6" class="text-center py-5 text-muted">
                <i class="bi bi-clipboard-x fs-1 d-block mb-2"></i>
                Không có phiếu mượn nào nằm trong danh mục này.
              </td>
            </tr>
            <tr v-else v-for="phieu in filteredBorrows" :key="phieu._id">
              <td class="ps-4 py-3 font-mono text-muted fw-bold" style="font-size: 12px;">
                #{{ phieu._id ? phieu._id.slice(-6).toUpperCase() : 'N/A' }}
              </td>

              <td class="py-3">
                <div class="fw-bold text-navy">{{ phieu.maDocGia?.hoLot }} {{ phieu.maDocGia?.ten }}</div>
                <div class="small text-muted font-mono d-flex align-items-center gap-1" style="font-size: 11px;">
                  <i class="bi bi-telephone-fill"></i>{{ phieu.maDocGia?.dienThoai || 'Chưa có SĐT' }}
                </div>
              </td>

              <td class="py-3">
                <div class="d-flex align-items-center gap-2">
                  <img :src="getImageUrl(phieu.maSach?.hinhAnh)" class="rounded border border-warm bg-ivory flex-shrink-0" style="width: 32px; height: 46px; object-fit: cover;" @error="handleImageError">
                  <span class="fw-semibold text-ink text-truncate" style="max-width: 200px;">
                    {{ phieu.maSach?.tenSach || 'Sách đã bị xóa' }}
                  </span>
                </div>
              </td>

              <td class="py-3">
                <div v-if="phieu.trangThai === 'CHO_DUYET'" class="text-muted fst-italic small">Chưa duyệt</div>
                <div v-else-if="phieu.trangThai === 'DA_HUY'" class="text-muted small">-</div>
                <div v-else>
                  <div class="fw-bold font-mono small" :class="isOverdue(phieu.hanTra) && phieu.trangThai === 'DANG_MUON' ? 'text-danger' : 'text-navy'">
                    <i class="bi bi-calendar-event me-1 text-muted"></i>{{ formatDate(phieu.hanTra) }}
                  </div>
                  <div v-if="phieu.trangThai === 'DA_TRA'" class="small text-success font-mono mt-1">
                    <i class="bi bi-check-all me-1"></i>Đã trả: {{ formatDate(phieu.ngayTraThucTe) }}
                  </div>
                </div>
              </td>

              <td class="text-center py-3">
                <span class="badge border px-3 py-1.5 fw-bold rounded-pill" :class="getStatusBadgeClass(phieu)">
                  {{ getStatusText(phieu) }}
                </span>

                <div v-if="phieu.tienPhat > 0" class="mt-1">
                  <span
                    class="badge border px-2 py-1 font-mono fw-bold"
                    :class="phieu.daThanhToanPhat ? 'bg-success-subtle text-success border-success-subtle' : 'bg-danger-subtle text-danger border-danger-subtle'"
                  >
                    Phạt: {{ formatCurrency(phieu.tienPhat) }}
                    <i v-if="phieu.daThanhToanPhat" class="bi bi-check-circle-fill ms-1"></i>
                  </span>
                </div>

                <div v-if="phieu.trangThaiGiaHan === 'CHO_DUYET_GIA_HAN'" class="mt-1">
                  <span class="badge bg-amber-soft text-amber border border-warm">
                    <i class="bi bi-bell-fill me-1"></i>Xin gia hạn
                  </span>
                </div>
              </td>

              <td class="text-end pe-4 py-3">
                <template v-if="phieu.trangThai === 'CHO_DUYET'">
                  <div class="d-inline-flex gap-1">
                    <button class="btn btn-sm btn-navy fw-bold px-3" @click="handleAction(phieu._id, 'approve', 'Duyệt mượn sách này?')">
                      <i class="bi bi-check-lg me-1"></i> Duyệt
                    </button>
                    <button class="btn btn-sm btn-outline-warm text-danger px-2.5" @click="handleAction(phieu._id, 'reject', 'Từ chối yêu cầu này?')">
                      Từ chối
                    </button>
                  </div>
                </template>

                <template v-if="phieu.trangThai === 'DANG_MUON'">
                  <div v-if="phieu.trangThaiGiaHan === 'CHO_DUYET_GIA_HAN'" class="mb-1 d-inline-flex gap-1 me-1">
                    <button class="btn btn-sm btn-amber fw-bold px-2.5" @click="handleAction(phieu._id, 'extend-approve', 'Duyệt cho phép gia hạn sách này?')">
                      <i class="bi bi-check-lg"></i> Duyệt GH
                    </button>
                    <button class="btn btn-sm btn-outline-warm text-danger px-2.5" @click="handleAction(phieu._id, 'extend-reject', 'Từ chối gia hạn sách này?')">
                      Từ chối GH
                    </button>
                  </div>

                  <button class="btn btn-sm btn-navy fw-bold px-3" @click="handleAction(phieu._id, 'return', 'Xác nhận độc giả đã trả sách?')">
                    <i class="bi bi-box-arrow-in-down me-1"></i> Nhận Trả Sách
                  </button>
                </template>

                <template v-if="phieu.trangThai === 'DA_TRA' && phieu.tienPhat > 0 && !phieu.daThanhToanPhat">
                  <button class="btn btn-sm btn-danger fw-bold px-3" @click="handleAction(phieu._id, 'pay-fine', `Xác nhận thu ${formatCurrency(phieu.tienPhat)} tiền phạt?`)">
                    <i class="bi bi-cash-coin me-1"></i> Thu Tiền Phạt
                  </button>
                </template>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import api from '../../services/api';
import notify from '../../utils/notify';
import { getImageUrl, handleImageError, formatCurrency, formatDate, isOverdue } from '../../utils/formatters';

const borrows = ref([]);
const isLoading = ref(true);
const currentTab = ref('');

const fetchBorrows = async () => {
  isLoading.value = true;
  try {
    const res = await api.get('/borrows');
    borrows.value = res.data?.success ? res.data.data || [] : Array.isArray(res.data) ? res.data : [];
  } catch (error) {
    borrows.value = [];
  } finally {
    isLoading.value = false;
  }
};

const countPending = computed(() => (Array.isArray(borrows.value) ? borrows.value.filter((p) => p.trangThai === 'CHO_DUYET').length : 0));

const filteredBorrows = computed(() => {
  if (!Array.isArray(borrows.value)) return [];
  if (currentTab.value === '') return borrows.value;
  return borrows.value.filter((p) => p.trangThai === currentTab.value);
});

const changeTab = (tab) => {
  currentTab.value = tab;
};

const getStatusText = (phieu) => {
  if (phieu.trangThai === 'DANG_MUON' && isOverdue(phieu.hanTra)) return 'Quá hạn';
  const map = { CHO_DUYET: 'Chờ duyệt', DANG_MUON: 'Đang mượn', DA_TRA: 'Đã trả', DA_HUY: 'Đã hủy' };
  return map[phieu.trangThai] || phieu.trangThai;
};

const getStatusBadgeClass = (phieu) => {
  if (phieu.trangThai === 'DANG_MUON' && isOverdue(phieu.hanTra)) {
    return 'bg-danger-subtle text-danger border-danger-subtle';
  }
  const map = {
    CHO_DUYET: 'bg-warning-subtle text-warning border-warning-subtle',
    DANG_MUON: 'bg-navy-soft text-navy border-warm',
    DA_TRA: 'bg-success-subtle text-success border-success-subtle',
    DA_HUY: 'bg-light text-secondary border-warm',
  };
  return map[phieu.trangThai] || 'bg-light text-secondary border-warm';
};

const handleAction = async (id, action, confirmMessage) => {
  const confirmed = await notify.confirm({
    title: 'Xác nhận xử lý phiếu mượn',
    text: confirmMessage,
    confirmText: 'Đồng ý xử lý',
    cancelText: 'Hủy bỏ',
  });

  if (confirmed) {
    try {
      const response = await api.put(`/borrows/${id}/${action}`);
      notify.toastSuccess(response.data?.message || 'Thao tác xử lý phiếu mượn thành công!');
      fetchBorrows();
    } catch (error) {
      notify.toastError(error.response?.data?.message || 'Không thể thực hiện thao tác.');
    }
  }
};

onMounted(fetchBorrows);
</script>
