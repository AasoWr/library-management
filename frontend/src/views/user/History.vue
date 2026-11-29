<template>
  <div class="pt-2 text-start">
    <!-- Header -->
    <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2 mb-4">
      <h3 class="fw-bold text-navy mb-1 d-flex align-items-center gap-2 font-serif">
        <i class="bi bi-clock-history text-amber"></i> Lịch Sử Mượn Trả Sách
      </h3>
    </div>

    <!-- Quick Stats -->
    <div class="row g-3 mb-4 flex-nowrap overflow-x-auto pb-2">
      <div class="col-10 col-sm-6 col-md-4 col-lg flex-shrink-0 flex-lg-shrink-1">
        <div class="stat-card p-3 d-flex align-items-center gap-3" :class="{'active-all': selectedFilter === 'ALL'}" @click="selectedFilter = 'ALL'">
          <div class="icon-box bg-light text-secondary"><i class="bi bi-journals"></i></div>
          <div><span class="stat-label">Tất cả đơn</span><h4 class="stat-value mb-0">{{ stats.total }}</h4></div>
        </div>
      </div>
      <div class="col-10 col-sm-6 col-md-4 col-lg flex-shrink-0 flex-lg-shrink-1">
        <div class="stat-card p-3 d-flex align-items-center gap-3" :class="{'active-warning': selectedFilter === 'CHO_DUYET'}" @click="selectedFilter = 'CHO_DUYET'">
          <div class="icon-box bg-warning-subtle text-warning"><i class="bi bi-hourglass-split"></i></div>
          <div><span class="stat-label text-warning">Chờ duyệt</span><h4 class="stat-value mb-0">{{ stats.waiting }}</h4></div>
        </div>
      </div>
      <div class="col-10 col-sm-6 col-md-4 col-lg flex-shrink-0 flex-lg-shrink-1">
        <div class="stat-card p-3 d-flex align-items-center gap-3" :class="{'active-navy': selectedFilter === 'DANG_MUON'}" @click="selectedFilter = 'DANG_MUON'">
          <div class="icon-box bg-navy-subtle text-navy"><i class="bi bi-book-half"></i></div>
          <div><span class="stat-label text-navy">Đang mượn</span><h4 class="stat-value mb-0">{{ stats.active - stats.overdue }}</h4></div>
        </div>
      </div>
      <div class="col-10 col-sm-6 col-md-4 col-lg flex-shrink-0 flex-lg-shrink-1">
        <div class="stat-card p-3 d-flex align-items-center gap-3" :class="{'active-danger': selectedFilter === 'QUA_HAN'}" @click="selectedFilter = 'QUA_HAN'">
          <div class="icon-box bg-danger-subtle text-danger"><i class="bi bi-exclamation-triangle-fill"></i></div>
          <div><span class="stat-label text-danger">Trễ hạn</span><h4 class="stat-value mb-0">{{ stats.overdue }}</h4></div>
        </div>
      </div>
      <div class="col-10 col-sm-6 col-md-4 col-lg flex-shrink-0 flex-lg-shrink-1">
        <div class="stat-card p-3 d-flex align-items-center gap-3" :class="{'active-success': selectedFilter === 'DA_TRA'}" @click="selectedFilter = 'DA_TRA'">
          <div class="icon-box bg-success-subtle text-success"><i class="bi bi-check2-circle"></i></div>
          <div><span class="stat-label text-success">Đã trả</span><h4 class="stat-value mb-0">{{ history.filter(p => p.trangThai === 'DA_TRA').length }}</h4></div>
        </div>
      </div>
    </div>

    <!-- Table -->
    <div class="history-card p-4">
      <div class="table-responsive">
        <table class="table table-hover align-middle custom-table mb-0">
          <thead>
            <tr>
              <th scope="col" class="border-0 text-muted uppercase-label px-3">Mã Phiếu</th>
              <th scope="col" class="border-0 text-muted uppercase-label px-3">Sách mượn</th>
              <th scope="col" class="border-0 text-muted uppercase-label px-3">Ngày mượn</th>
              <th scope="col" class="border-0 text-muted uppercase-label px-3">Hạn trả</th>
              <th scope="col" class="border-0 text-muted uppercase-label px-3 text-center">Trạng thái</th>
              <th scope="col" class="border-0 text-muted uppercase-label px-3 text-end">Tiền phạt</th>
              <th scope="col" class="border-0 text-muted uppercase-label px-3 text-end">Gia hạn</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="isLoading">
              <td colspan="7" class="text-center py-5">
                <div class="spinner-border text-navy" style="width:2rem;height:2rem;color:#1E3A5F!important;" role="status"></div>
                <p class="mt-2 text-muted fw-semibold mb-0" style="font-size:13px;">Đang tải lịch sử...</p>
              </td>
            </tr>
            <tr v-else-if="!filteredHistory || filteredHistory.length === 0">
              <td colspan="7" class="text-center py-5 text-muted">
                <i class="bi bi-journal-x display-6 d-block mb-3"></i>Không tìm thấy đơn mượn phù hợp.
              </td>
            </tr>
            <tr v-else v-for="phieu in filteredHistory" :key="phieu._id">
              <td class="px-3 font-monospace fw-bold text-muted" style="font-size:12px;">#{{ phieu._id ? phieu._id.slice(-6).toUpperCase() : 'N/A' }}</td>
              <td class="px-3">
                <div class="d-flex align-items-center gap-3">
                  <img :src="getImageUrl(phieu.maSach?.hinhAnh)" class="book-cover rounded-3 border border-warm" @error="handleImageError">
                  <div class="min-w-0">
                    <div class="fw-bold text-dark text-truncate" style="max-width:200px;font-size:14px;" :title="phieu.maSach?.tenSach">{{ phieu.maSach?.tenSach || 'Sách đã bị xóa' }}</div>
                    <div class="text-muted mt-1" style="font-size:11px;"><i class="bi bi-pen text-secondary me-1"></i>{{ phieu.maSach?.tacGia || 'N/A' }}</div>
                  </div>
                </div>
              </td>
              <td class="px-3 text-secondary fw-semibold" style="font-size:13px;">{{ formatDate(phieu.createdAt) }}</td>
              <td class="px-3">
                <div v-if="phieu.trangThai === 'CHO_DUYET'" class="text-muted" style="font-size:13px;">Chờ thủ thư duyệt</div>
                <div v-else-if="phieu.trangThai === 'DA_HUY'" class="text-muted" style="font-size:13px;">-</div>
                <div v-else style="font-size:13px;">
                  <div :class="[isOverdue(phieu.hanTra) && phieu.trangThai === 'DANG_MUON' ? 'text-danger fw-bold' : 'text-dark fw-semibold']">{{ formatDate(phieu.hanTra) }}</div>
                  <div v-if="phieu.trangThai === 'DA_TRA'" class="text-success fw-bold mt-1" style="font-size:10px;">Đã trả: {{ formatDate(phieu.ngayTraThucTe) }}</div>
                </div>
              </td>
              <td class="px-3 text-center">
                <span class="badge rounded-pill px-3 py-1 fw-bold uppercase-label border" :class="getStatusBadgeClasses(phieu)">{{ getStatusText(phieu) }}</span>
              </td>
              <td class="px-3 text-end">
                <div v-if="phieu.tienPhat > 0">
                  <span class="fw-bold text-danger" style="font-size:14px;">{{ formatCurrency(phieu.tienPhat) }}</span>
                  <div class="mt-1">
                    <span v-if="phieu.daThanhToanPhat" class="badge bg-success-subtle text-success border border-success-subtle">Đã đóng</span>
                    <span v-else class="badge bg-danger-subtle text-danger border border-danger-subtle animate-pulse-custom">Chưa đóng</span>
                  </div>
                </div>
                <span v-else class="text-muted" style="font-size:13px;">-</span>
              </td>
              <td class="px-3 text-end">
                <template v-if="phieu.trangThai === 'DANG_MUON' && !isOverdue(phieu.hanTra)">
                  <button v-if="phieu.trangThaiGiaHan === 'KHONG'" class="btn btn-outline-navy btn-sm rounded-pill fw-bold" style="font-size:11px;padding:6px 14px;" @click="requestExtension(phieu._id)">
                    <i class="bi bi-calendar-plus me-1"></i> Xin gia hạn
                  </button>
                  <span v-else-if="phieu.trangThaiGiaHan === 'CHO_DUYET_GIA_HAN'" class="text-warning fw-bold" style="font-size:11px;"><i class="bi bi-hourglass-split"></i> Đang chờ...</span>
                  <span v-else-if="phieu.trangThaiGiaHan === 'DA_GIA_HAN'" class="text-success fw-bold" style="font-size:11px;"><i class="bi bi-check2-circle"></i> Đã gia hạn</span>
                  <span v-else-if="phieu.trangThaiGiaHan === 'TU_CHOI_GIA_HAN'" class="text-danger fw-bold" style="font-size:11px;"><i class="bi bi-x-circle"></i> Bị từ chối</span>
                </template>
                <span v-else class="text-muted" style="font-size:13px;">-</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import Swal from 'sweetalert2';
import { computed, onMounted, ref } from 'vue';
import api from '../../services/api';

const history = ref([]);
const isLoading = ref(true);
const selectedFilter = ref('ALL');

const fetchHistory = async () => {
    isLoading.value = true;
    try {
        const res = await api.get('/borrows');
        history.value = res.data?.success ? (res.data.data || []) : (Array.isArray(res.data) ? res.data : []);
    } catch (e) { history.value = []; } finally { isLoading.value = false; }
};

const formatCurrency = (val) => (!val ? '0 ₫' : new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val));
const formatDate = (d) => { if (!d) return ''; return new Date(d).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' }); };
const isOverdue = (s) => { if (!s) return false; const h = new Date(s); const t = new Date(); h.setHours(0,0,0,0); t.setHours(0,0,0,0); return h < t; };

const stats = computed(() => ({
    total: history.value.length,
    active: history.value.filter(p => p.trangThai === 'DANG_MUON').length,
    waiting: history.value.filter(p => p.trangThai === 'CHO_DUYET').length,
    overdue: history.value.filter(p => p.trangThai === 'DANG_MUON' && isOverdue(p.hanTra)).length
}));

const filteredHistory = computed(() => {
    if (selectedFilter.value === 'ALL') return history.value;
    if (selectedFilter.value === 'CHO_DUYET') return history.value.filter(p => p.trangThai === 'CHO_DUYET');
    if (selectedFilter.value === 'DANG_MUON') return history.value.filter(p => p.trangThai === 'DANG_MUON' && !isOverdue(p.hanTra));
    if (selectedFilter.value === 'DA_TRA') return history.value.filter(p => p.trangThai === 'DA_TRA');
    if (selectedFilter.value === 'QUA_HAN') return history.value.filter(p => p.trangThai === 'DANG_MUON' && isOverdue(p.hanTra));
    return history.value;
});

const getStatusText = (p) => {
    if (p.trangThai === 'DANG_MUON' && isOverdue(p.hanTra)) return 'Quá hạn';
    const m = { 'CHO_DUYET': 'Chờ duyệt', 'DANG_MUON': 'Đang mượn', 'DA_TRA': 'Đã trả', 'DA_HUY': 'Đã hủy' };
    return m[p.trangThai] || p.trangThai;
};

const getStatusBadgeClasses = (p) => {
    if (p.trangThai === 'DANG_MUON' && isOverdue(p.hanTra)) return 'bg-danger-subtle text-danger border-danger-subtle';
    const m = { 'CHO_DUYET': 'bg-warning-subtle text-warning border-warning-subtle', 'DANG_MUON': 'bg-navy-subtle text-navy border-navy-subtle', 'DA_TRA': 'bg-success-subtle text-success border-success-subtle', 'DA_HUY': 'bg-light text-secondary border-light-subtle' };
    return m[p.trangThai] || 'bg-light text-secondary border-light-subtle';
};

const defaultImage = 'data:image/svg+xml;charset=UTF-8,%3Csvg%20width%3D%2250%22%20height%3D%2270%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Crect%20width%3D%2250%22%20height%3D%2270%22%20fill%3D%22%23E8E3D9%22%2F%3E%3C%2Fsvg%3E';
const getImageUrl = (path) => {
    if (!path) return defaultImage;
    if (path.startsWith('http') || path.startsWith('data:')) return path;
    return (path.startsWith('/') ? 'http://localhost:3000' : 'http://localhost:3000/') + path;
};
const handleImageError = (e) => { e.target.src = defaultImage; e.target.onerror = null; };

const requestExtension = async (id) => {
    const result = await Swal.fire({
        title: 'Xin gia hạn sách?',
        html: '<div class="fs-6 mt-2 text-muted">Yêu cầu gia hạn sẽ được chuyển đến thủ thư để xét duyệt.</div>',
        showCancelButton: true,
        confirmButtonColor: '#1E3A5F',
        cancelButtonColor: '#64748b',
        cancelButtonText: 'Quay lại',
        confirmButtonText: 'Gửi yêu cầu',
        customClass: { popup: 'rounded-4 p-4 shadow-xl', title: 'fw-bold fs-5 text-dark' }
    });
    if (result.isConfirmed) {
        try {
            await api.put(`/borrows/${id}/extend-request`);
            await Swal.fire({ title: 'Đã gửi yêu cầu!', text: 'Vui lòng chờ thủ thư phê duyệt.', confirmButtonColor: '#1E3A5F', customClass: { popup: 'rounded-4 p-4', title: 'fw-bold fs-5 text-dark' } });
            fetchHistory();
        } catch (e) { console.error(e); }
    }
};

onMounted(fetchHistory);
</script>

<style scoped>
.text-navy { color: #1E3A5F !important; }
.text-amber { color: #C86D3B !important; }
.font-serif { font-family: 'Lora', Georgia, serif !important; }
.border-warm { border-color: #E8E3D9 !important; }
.bg-navy-subtle { background-color: rgba(30,58,95,0.1) !important; }
.bg-warning-subtle { background-color: rgba(245,158,11,0.1) !important; }
.bg-danger-subtle { background-color: rgba(239,68,68,0.1) !important; }
.bg-success-subtle { background-color: rgba(16,185,129,0.1) !important; }
.border-navy-subtle { border-color: rgba(30,58,95,0.2) !important; }

.btn-outline-navy { color: #1E3A5F; border-color: #1E3A5F; background: transparent; }
.btn-outline-navy:hover { background-color: #1E3A5F; color: #fff; }

.history-card { background: rgba(255,255,255,.7); border: 1px solid rgba(255,255,255,.6); backdrop-filter: blur(12px); border-radius: 24px; box-shadow: 0 10px 30px rgba(0,0,0,.04); }

.stat-card { background: rgba(255,255,255,.7); border: 1px solid rgba(255,255,255,.6); backdrop-filter: blur(12px); border-radius: 18px; box-shadow: 0 4px 15px rgba(0,0,0,.02); transition: all .25s; cursor: pointer; user-select: none; }
.stat-card:hover { transform: translateY(-2px); background: rgba(255,255,255,.95); }
.stat-card.active-all { background: #fff; border-color: #64748b; }
.stat-card.active-warning { background: #fff; border-color: #f59e0b; }
.stat-card.active-navy { background: #fff; border-color: #1E3A5F; }
.stat-card.active-danger { background: #fff; border-color: #ef4444; }
.stat-card.active-success { background: #fff; border-color: #10b981; }

.icon-box { width: 42px; height: 42px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 18px; flex-shrink: 0; }
.stat-label { font-size: 10px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: .5px; display: block; }
.stat-value { font-weight: 800; color: #1e293b; }
.uppercase-label { font-size: 10px; font-weight: 700; letter-spacing: .5px; text-transform: uppercase; }
.book-cover { width: 40px; height: 56px; object-fit: cover; flex-shrink: 0; }
.custom-table th { padding-top: 16px; padding-bottom: 16px; border-bottom: 2px solid #f1f5f9; }
.custom-table td { padding-top: 16px; padding-bottom: 16px; border-bottom: 1px solid #f1f5f9; }
@keyframes pulse-custom { 0%,100% { opacity: 1; } 50% { opacity: .5; } }
.animate-pulse-custom { animation: pulse-custom 2s infinite; }
</style>
