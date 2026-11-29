<template>
  <div class="d-flex flex-column gap-4">
    
    <!-- Header Toolbar -->
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-3">
      <div>
        <h4 class="fw-bold text-slate-800 mb-1 d-flex align-items-center gap-2">
          <i class="bi bi-card-checklist text-teal" style="color: #0d9488;"></i>
          <span>Quản Lý Mượn Trả Sách</span>
        </h4>
        <p class="text-slate-400 small mb-0">Theo dõi tiến độ duyệt mượn, gia hạn, thu hồi và tính phí phạt trễ hạn</p>
      </div>

      <div class="d-flex align-items-center gap-2">
        <button class="btn btn-white border border-slate-200 text-slate-700 btn-sm fw-semibold shadow-xs" @click="fetchBorrows">
          <i class="bi bi-arrow-clockwise me-1"></i> Làm mới
        </button>
      </div>
    </div>

    <!-- Category Tabs -->
    <div class="card border-0 shadow-xs rounded-3 bg-white p-2">
      <ul class="nav nav-pills gap-1">
        <li class="nav-item">
          <button 
            class="nav-link border-0 fw-semibold px-3.5 py-2 rounded-2 small text-slate-600"
            :class="{ 'active-tab': currentTab === '' }"
            @click="changeTab('')">
            Tất cả ({{ borrows.length }})
          </button>
        </li>
        <li class="nav-item">
          <button 
            class="nav-link border-0 fw-semibold px-3.5 py-2 rounded-2 small position-relative text-slate-600"
            :class="{ 'active-tab': currentTab === 'CHO_DUYET' }"
            @click="changeTab('CHO_DUYET')">
            Chờ duyệt
            <span v-if="countPending > 0" class="badge rounded-pill bg-red-600 text-white ms-1.5 px-2 py-0.5" style="background-color: #dc2626;">
              {{ countPending }}
            </span>
          </button>
        </li>
        <li class="nav-item">
          <button 
            class="nav-link border-0 fw-semibold px-3.5 py-2 rounded-2 small text-slate-600"
            :class="{ 'active-tab': currentTab === 'DANG_MUON' }"
            @click="changeTab('DANG_MUON')">
            Đang mượn
          </button>
        </li>
        <li class="nav-item">
          <button 
            class="nav-link border-0 fw-semibold px-3.5 py-2 rounded-2 small text-slate-600"
            :class="{ 'active-tab': currentTab === 'DA_TRA' }"
            @click="changeTab('DA_TRA')">
            Đã trả
          </button>
        </li>
        <li class="nav-item">
          <button 
            class="nav-link border-0 fw-semibold px-3.5 py-2 rounded-2 small text-slate-600"
            :class="{ 'active-tab': currentTab === 'DA_HUY' }"
            @click="changeTab('DA_HUY')">
            Đã hủy
          </button>
        </li>
      </ul>
    </div>

    <!-- Borrows Table Card -->
    <div class="card border-0 shadow-xs rounded-3 bg-white overflow-hidden">
      <div class="table-responsive">
        <table class="table table-hover align-middle mb-0">
          <thead class="bg-slate-50 text-slate-500 border-bottom" style="font-size: 11px;">
            <tr>
              <th scope="col" class="ps-4 py-3">MÃ PHIẾU</th>
              <th scope="col" class="py-3">ĐỘC GIẢ</th>
              <th scope="col" class="py-3">SÁCH MƯỢN</th>
              <th scope="col" class="py-3">HẠN TRẢ & NGÀY TRẢ</th>
              <th scope="col" class="text-center py-3">TRẠNG THÁI / PHẠT</th>
              <th scope="col" class="text-end pe-4 py-3">XỬ LÝ THAO TÁC</th>
            </tr>
          </thead>
          <tbody class="divide-y text-slate-700">
            <tr v-if="isLoading">
              <td colspan="6" class="text-center py-5">
                <div class="spinner-border text-teal mx-auto mb-2" style="width: 2rem; height: 2rem; color: #0d9488;"></div>
                <div class="text-slate-400 small fw-medium">Đang nạp danh sách phiếu mượn...</div>
              </td>
            </tr>

            <tr v-else-if="filteredBorrows.length === 0">
              <td colspan="6" class="text-center py-5 text-slate-400">
                <i class="bi bi-clipboard-x fs-1 d-block mb-2 text-slate-300"></i>
                Không có phiếu mượn nào nằm trong danh mục này.
              </td>
            </tr>

            <tr v-else v-for="phieu in filteredBorrows" :key="phieu._id">
              <!-- Code -->
              <td class="ps-4 py-3 font-mono text-slate-500 fw-bold" style="font-size: 12px;">
                #{{ phieu._id ? phieu._id.slice(-6).toUpperCase() : 'N/A' }}
              </td>

              <!-- Reader -->
              <td class="py-3">
                <div class="fw-bold text-slate-800">{{ phieu.maDocGia?.hoLot }} {{ phieu.maDocGia?.ten }}</div>
                <div class="small text-slate-400 font-mono d-flex align-items-center gap-1" style="font-size: 11px;">
                  <i class="bi bi-telephone-fill"></i>{{ phieu.maDocGia?.dienThoai || 'Chưa có SĐT' }}
                </div>
              </td>

              <!-- Book -->
              <td class="py-3">
                <div class="d-flex align-items-center gap-2.5">
                  <img :src="getImageUrl(phieu.maSach?.hinhAnh)" class="rounded border bg-slate-50 flex-shrink-0"
                    style="width: 32px; height: 46px; object-fit: cover;" @error="handleImageError">
                  <span class="fw-semibold text-slate-800 text-truncate" style="max-width: 200px;">
                    {{ phieu.maSach?.tenSach || 'Sách đã bị xóa' }}
                  </span>
                </div>
              </td>

              <!-- Due Date -->
              <td class="py-3">
                <div v-if="phieu.trangThai === 'CHO_DUYET'" class="text-slate-400 fst-italic small">Chưa duyệt</div>
                <div v-else-if="phieu.trangThai === 'DA_HUY'" class="text-slate-400 fst-italic small">-</div>
                <div v-else>
                  <div class="fw-bold font-mono"
                    :class="isOverdue(phieu.hanTra) && phieu.trangThai === 'DANG_MUON' ? 'text-red-600' : 'text-slate-800'"
                    :style="{ color: isOverdue(phieu.hanTra) && phieu.trangThai === 'DANG_MUON' ? '#dc2626' : '#1e293b' }">
                    <i class="bi bi-calendar-event me-1 text-slate-400"></i>{{ formatDate(phieu.hanTra) }}
                  </div>
                  <div v-if="phieu.trangThai === 'DA_TRA'" class="small text-emerald-700 font-mono mt-0.5" style="color: #047857;">
                    <i class="bi bi-check-all me-1"></i>Đã trả: {{ formatDate(phieu.ngayTraThucTe) }}
                  </div>
                </div>
              </td>

              <!-- Status -->
              <td class="text-center py-3">
                <span class="badge border px-3 py-1.5 fw-bold" :class="getStatusBadgeClass(phieu)" :style="getStatusBadgeStyle(phieu)">
                  {{ getStatusText(phieu) }}
                </span>

                <div v-if="phieu.tienPhat > 0" class="mt-1">
                  <span class="badge border px-2.5 py-1 font-mono fw-bold"
                    :style="phieu.daThanhToanPhat ? 'background-color: #ecfdf5; color: #047857; border-color: #a7f3d0;' : 'background-color: #fef2f2; color: #dc2626; border-color: #fecaca;'">
                    Phạt: {{ formatCurrency(phieu.tienPhat) }}
                    <i v-if="phieu.daThanhToanPhat" class="bi bi-check-circle-fill ms-1"></i>
                  </span>
                </div>

                <div v-if="phieu.trangThaiGiaHan === 'CHO_DUYET_GIA_HAN'" class="mt-1.5">
                  <span class="badge bg-amber-100 text-amber-800 border border-amber-300 shadow-2xs" style="background-color: #fef3c7; color: #92400e; border-color: #fcd34d;">
                    <i class="bi bi-bell-fill me-1"></i>Xin gia hạn!
                  </span>
                </div>
              </td>

              <!-- Action buttons -->
              <td class="text-end pe-4 py-3">
                
                <template v-if="phieu.trangThai === 'CHO_DUYET'">
                  <div class="d-inline-flex gap-1">
                    <button class="btn btn-sm btn-teal fw-bold text-white shadow-2xs px-3" style="background-color: #0d9488; border-color: #0d9488;"
                      @click="handleAction(phieu._id, 'approve', 'Duyệt mượn sách này?')">
                      <i class="bi bi-check-lg me-1"></i> Duyệt
                    </button>
                    <button class="btn btn-sm btn-white text-red-600 border border-slate-200 shadow-2xs hover-bg-red-50 px-2.5" style="color: #dc2626;"
                      @click="handleAction(phieu._id, 'reject', 'Từ chối yêu cầu này?')">
                      Từ chối
                    </button>
                  </div>
                </template>

                <template v-if="phieu.trangThai === 'DANG_MUON'">
                  <div v-if="phieu.trangThaiGiaHan === 'CHO_DUYET_GIA_HAN'" class="mb-2 d-inline-flex gap-1">
                    <button class="btn btn-sm btn-emerald-700 text-white fw-bold shadow-2xs px-2.5" style="background-color: #047857;"
                      @click="handleAction(phieu._id, 'extend-approve', 'Duyệt cho phép gia hạn sách này?')">
                      <i class="bi bi-check-lg"></i> Duyệt GH
                    </button>
                    <button class="btn btn-sm btn-white text-red-600 border border-slate-200 shadow-2xs px-2.5" style="color: #dc2626;"
                      @click="handleAction(phieu._id, 'extend-reject', 'Từ chối gia hạn sách này?')">
                      Từ chối GH
                    </button>
                  </div>

                  <button class="btn btn-sm btn-teal fw-bold text-white shadow-2xs px-3 ms-1" style="background-color: #0d9488; border-color: #0d9488;"
                    @click="handleAction(phieu._id, 'return', 'Xác nhận độc giả đã trả sách?')">
                    <i class="bi bi-box-arrow-in-down me-1"></i> Nhận Trả Sách
                  </button>
                </template>

                <template v-if="phieu.trangThai === 'DA_TRA' && phieu.tienPhat > 0 && !phieu.daThanhToanPhat">
                  <button class="btn btn-sm btn-red fw-bold text-white shadow-2xs px-3" style="background-color: #dc2626; border-color: #dc2626;"
                    @click="handleAction(phieu._id, 'pay-fine', `Xác nhận thu ${formatCurrency(phieu.tienPhat)} tiền phạt?`)">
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
import { useNotificationStore } from '../../store/notification.store';

const notifStore = useNotificationStore();
const borrows = ref([]);
const isLoading = ref(true);
const currentTab = ref('');

const fetchBorrows = async () => {
  isLoading.value = true;
  try {
    const res = await api.get('/borrows');
    if (res.data && res.data.success) {
      borrows.value = res.data.data || [];
    } else {
      borrows.value = Array.isArray(res.data) ? res.data : [];
    }
  } catch (error) {
    console.error(error);
    borrows.value = [];
  } finally {
    isLoading.value = false;
  }
};

const countPending = computed(() => {
  if (!Array.isArray(borrows.value)) return 0;
  return borrows.value.filter(p => p.trangThai === 'CHO_DUYET').length;
});

const filteredBorrows = computed(() => {
  if (!Array.isArray(borrows.value)) return [];
  if (currentTab.value === '') return borrows.value;
  return borrows.value.filter(p => p.trangThai === currentTab.value);
});

const changeTab = (tab) => {
  currentTab.value = tab;
};

const formatCurrency = (val) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val || 0);

const formatDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
};

const isOverdue = (hanTraString) => {
  if (!hanTraString) return false;
  const hanTra = new Date(hanTraString);
  const today = new Date();
  hanTra.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);
  return hanTra < today;
};

const getStatusText = (phieu) => {
  if (phieu.trangThai === 'DANG_MUON' && isOverdue(phieu.hanTra)) return 'Quá hạn';
  switch (phieu.trangThai) {
    case 'CHO_DUYET': return 'Chờ duyệt';
    case 'DANG_MUON': return 'Đang mượn';
    case 'DA_TRA': return 'Đã trả';
    case 'DA_HUY': return 'Đã hủy';
    default: return phieu.trangThai;
  }
};

const getStatusBadgeClass = (phieu) => {
  if (phieu.trangThai === 'DANG_MUON' && isOverdue(phieu.hanTra)) return '';
  return '';
};

const getStatusBadgeStyle = (phieu) => {
  if (phieu.trangThai === 'DANG_MUON' && isOverdue(phieu.hanTra)) {
    return 'background-color: #fef2f2; color: #dc2626; border-color: #fecaca;';
  }
  switch (phieu.trangThai) {
    case 'CHO_DUYET':
      return 'background-color: #fffbeb; color: #d97706; border-color: #fde68a;';
    case 'DANG_MUON':
      return 'background-color: #f0fdf4; color: #0d9488; border-color: #bbf7d0;';
    case 'DA_TRA':
      return 'background-color: #ecfdf5; color: #047857; border-color: #a7f3d0;';
    case 'DA_HUY':
      return 'background-color: #f1f5f9; color: #64748b; border-color: #cbd5e1;';
    default:
      return 'background-color: #f1f5f9; color: #334155; border-color: #e2e8f0;';
  }
};

const defaultImage = 'data:image/svg+xml;charset=UTF-8,%3Csvg%20width%3D%2250%22%20height%3D%2270%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2050%2070%22%20preserveAspectRatio%3D%22none%22%3E%3Crect%20width%3D%2250%22%20height%3D%2270%22%20fill%3D%22%23eeeeee%22%2F%3E%3Ctext%20text-anchor%3D%22middle%22%20x%3D%2225%22%20y%3D%2238%22%20style%3D%22fill%3A%23aaaaaa%3Bfont-weight%3Abold%3Bfont-size%3A10px%3Bfont-family%3AArial%2CHelvetica%2Csans-serif%22%3ENo%20Cover%3C%2Ftext%3E%3C%2Fsvg%3E';

const getImageUrl = (path) => {
  if (!path) return defaultImage;
  if (path.startsWith('http') || path.startsWith('data:')) return path;
  const baseUrl = 'http://localhost:3000';
  return path.startsWith('/') ? `${baseUrl}${path}` : `${baseUrl}/${path}`;
};

const handleImageError = (e) => {
  e.target.src = defaultImage;
  e.target.onerror = null;
};

const handleAction = async (id, action, confirmMessage) => {
  const confirmed = await notify.confirm({
    title: 'Xác nhận xử lý phiếu mượn',
    text: confirmMessage,
    confirmText: 'Đồng ý xử lý',
    cancelText: 'Hủy bỏ'
  });

  if (confirmed) {
    try {
      const response = await api.put(`/borrows/${id}/${action}`);
      const successMessage = response.data?.message || 'Thao tác xử lý phiếu mượn thành công!';
      
      notify.toastSuccess(successMessage, 'Thành công');
      
      // Log notification
      const actionLabels = {
        approve: 'Duyệt mượn sách',
        reject: 'Từ chối yêu cầu mượn',
        return: 'Xác nhận trả sách',
        'extend-approve': 'Duyệt gia hạn sách',
        'extend-reject': 'Từ chối gia hạn sách',
        'pay-fine': 'Thu tiền phạt'
      };
      notifStore.addNotification({
        title: actionLabels[action] || 'Xử lý phiếu mượn',
        message: successMessage,
        type: 'borrow',
        icon: 'bi-check2-circle text-teal'
      });

      fetchBorrows();
    } catch (error) {
      console.error("Lỗi khi thao tác:", error);
      notify.toastError(error.response?.data?.message || 'Không thể thực hiện thao tác.');
    }
  }
};

onMounted(() => {
  fetchBorrows();
});
</script>

<style scoped>
.bg-slate-50 { background-color: #f8fafc; }
.bg-slate-100 { background-color: #f1f5f9; }
.bg-slate-900 { background-color: #0f172a; }

.border-slate-200 { border-color: #e2e8f0 !important; }

.text-slate-700 { color: #334155 !important; }
.text-slate-800 { color: #1e293b !important; }

.shadow-xs { box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05); }
.shadow-2xs { box-shadow: 0 1px 1px 0 rgba(0, 0, 0, 0.03); }

.font-mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }

.nav-link.active-tab {
  background-color: #0d9488 !important;
  color: #ffffff !important;
  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.1);
}

.hover-bg-red-50:hover { background-color: #fef2f2 !important; }
</style>
