<template>
  <div class="d-flex flex-column gap-4">
    
    <!-- Header Toolbar -->
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-3">
      <div>
        <h4 class="fw-bold text-slate-800 mb-1 d-flex align-items-center gap-2">
          <i class="bi bi-people-fill text-teal" style="color: #0d9488;"></i>
          <span>Quản Lý Độc Giả Thư Viện</span>
        </h4>
        <p class="text-slate-400 small mb-0">Danh sách tài khoản bạn đọc, điểm uy tín và trạng thái hoạt động</p>
      </div>

      <div class="d-flex align-items-center gap-2">
        <span class="badge bg-white border border-slate-200 text-slate-700 px-3 py-2 rounded-3 shadow-xs font-mono fw-semibold">
          Tổng số: {{ filteredReaders.length }} độc giả
        </span>
      </div>
    </div>

    <!-- Search Toolbar Card -->
    <div class="card border-0 shadow-xs rounded-3 bg-white">
      <div class="card-body p-3">
        <div class="input-group">
          <span class="input-group-text bg-slate-50 border-slate-200 text-slate-400">
            <i class="bi bi-search"></i>
          </span>
          <input type="text" class="form-control border-slate-200 bg-white text-slate-800" v-model="searchQuery" placeholder="Tìm kiếm theo họ tên hoặc số điện thoại độc giả...">
          <button v-if="searchQuery" class="btn btn-light border border-slate-200 text-slate-500" @click="searchQuery = ''">
            <i class="bi bi-x-lg"></i>
          </button>
        </div>
      </div>
    </div>

    <!-- Readers Table Card -->
    <div class="card border-0 shadow-xs rounded-3 bg-white overflow-hidden">
      <div class="table-responsive">
        <table class="table table-hover align-middle mb-0">
          <thead class="bg-slate-50 text-slate-500 border-bottom" style="font-size: 11px;">
            <tr>
              <th scope="col" class="ps-4 py-3">HỌ & TÊN ĐỘC GIẢ</th>
              <th scope="col" class="py-3">SỐ ĐIỆN THOẠI</th>
              <th scope="col" class="py-3">GIỚI TÍNH</th>
              <th scope="col" class="text-center py-3">ĐIỂM UY TÍN</th>
              <th scope="col" class="text-center py-3">TRẠNG THÁI</th>
              <th scope="col" class="text-end pe-4 py-3">THAO TÁC</th>
            </tr>
          </thead>
          <tbody class="divide-y text-slate-700">
            <tr v-if="isLoading">
              <td colspan="6" class="text-center py-5">
                <div class="spinner-border text-teal mx-auto mb-2" style="width: 2rem; height: 2rem; color: #0d9488;"></div>
                <div class="text-slate-400 small fw-medium">Đang nạp danh sách độc giả...</div>
              </td>
            </tr>

            <tr v-else-if="filteredReaders.length === 0">
              <td colspan="6" class="text-center py-5 text-slate-400">
                <i class="bi bi-person-x fs-1 d-block mb-2 text-slate-300"></i>
                Không tìm thấy độc giả nào phù hợp.
              </td>
            </tr>

            <tr v-else v-for="reader in filteredReaders" :key="reader._id">
              <td class="ps-4 py-3">
                <div class="d-flex align-items-center gap-2.5">
                  <div class="rounded-circle bg-slate-100 text-slate-700 fw-bold d-flex align-items-center justify-content-center flex-shrink-0" style="width: 36px; height: 36px;">
                    {{ (reader.ten || 'A').charAt(0).toUpperCase() }}
                  </div>
                  <div>
                    <h6 class="mb-0 fw-bold text-slate-800">{{ reader.hoLot }} {{ reader.ten }}</h6>
                    <span class="text-slate-400 small" style="font-size: 11px;">{{ reader.diaChi || 'Chưa có địa chỉ' }}</span>
                  </div>
                </div>
              </td>

              <td class="py-3 font-mono text-slate-700 fw-medium">
                {{ reader.dienThoai || 'N/A' }}
              </td>

              <td class="py-3 text-slate-600">
                {{ reader.phai || 'Khác' }}
              </td>

              <td class="text-center py-3">
                <span 
                  class="badge border px-3 py-1.5 fw-bold font-mono"
                  :class="reader.diemUyTin >= 50 ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-red-50 text-red-700 border-red-200'"
                  :style="{ 
                    backgroundColor: reader.diemUyTin >= 50 ? '#ecfdf5' : '#fef2f2',
                    color: reader.diemUyTin >= 50 ? '#047857' : '#b91c1c',
                    borderColor: reader.diemUyTin >= 50 ? '#a7f3d0' : '#fecaca'
                  }">
                  <i class="bi bi-star-fill me-1"></i>{{ reader.diemUyTin }} điểm
                </span>
              </td>

              <td class="text-center py-3">
                <span 
                  class="badge border px-3 py-1.5 fw-semibold"
                  :class="reader.trangThai ? 'bg-teal-50 text-teal-800 border-teal-200' : 'bg-slate-100 text-slate-600 border-slate-300'"
                  :style="{
                    backgroundColor: reader.trangThai ? '#f0fdf4' : '#f1f5f9',
                    color: reader.trangThai ? '#0d9488' : '#475569',
                    borderColor: reader.trangThai ? '#bbf7d0' : '#cbd5e1'
                  }">
                  {{ reader.trangThai ? 'Hoạt động' : 'Đã bị khóa' }}
                </span>
              </td>

              <td class="text-end pe-4 py-3">
                <div class="d-inline-flex align-items-center gap-1">
                  <button class="btn btn-sm btn-white text-teal border border-slate-200 shadow-2xs hover-bg-teal-50 px-2.5 py-1.5" @click="openEditModal(reader)" title="Sửa thông tin độc giả" style="color: #0d9488;">
                    <i class="bi bi-pencil-square"></i>
                  </button>

                  <button 
                    class="btn btn-sm btn-white border border-slate-200 shadow-2xs px-2.5 py-1.5"
                    :class="reader.trangThai ? 'text-amber-600 hover-bg-amber-50' : 'text-emerald-600 hover-bg-emerald-50'"
                    :style="{ color: reader.trangThai ? '#d97706' : '#059669' }"
                    @click="toggleStatus(reader)"
                    :title="reader.trangThai ? 'Khóa tài khoản' : 'Mở khóa tài khoản'">
                    <i class="bi" :class="reader.trangThai ? 'bi-lock-fill' : 'bi-unlock-fill'"></i>
                  </button>

                  <button class="btn btn-sm btn-white text-red-600 border border-slate-200 shadow-2xs hover-bg-red-50 px-2.5 py-1.5" @click="deleteReader(reader._id)" title="Xóa độc giả" style="color: #dc2626;">
                    <i class="bi bi-trash3"></i>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Edit Reader Modal -->
    <div class="modal fade" id="editReaderModal" tabindex="-1" aria-hidden="true">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content border-0 rounded-3 shadow-lg">
          
          <div class="modal-header bg-slate-900 text-white border-bottom-0 py-3 px-4">
            <div class="d-flex align-items-center gap-2">
              <i class="bi bi-person-vcard text-teal-400 fs-5" style="color: #2dd4bf;"></i>
              <h5 class="modal-title fw-bold text-white fs-6">Sửa Thông Tin Độc Giả</h5>
            </div>
            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>

          <div class="modal-body p-4 text-start">
            <form @submit.prevent="updateReader" id="editReaderForm" class="row g-3">
              <div class="col-md-6">
                <label class="form-label text-slate-700 fw-semibold small mb-1">Họ lót <span class="text-danger">*</span></label>
                <input type="text" class="form-control bg-slate-50 border-slate-200" v-model="editForm.hoLot" required>
              </div>

              <div class="col-md-6">
                <label class="form-label text-slate-700 fw-semibold small mb-1">Tên <span class="text-danger">*</span></label>
                <input type="text" class="form-control bg-slate-50 border-slate-200" v-model="editForm.ten" required>
              </div>

              <div class="col-md-6">
                <label class="form-label text-slate-700 fw-semibold small mb-1">Số điện thoại</label>
                <input type="text" class="form-control bg-slate-50 border-slate-200" v-model="editForm.dienThoai">
              </div>

              <div class="col-md-6">
                <label class="form-label text-slate-700 fw-semibold small mb-1">Giới tính</label>
                <select class="form-select bg-slate-50 border-slate-200" v-model="editForm.phai">
                  <option value="Nam">Nam</option>
                  <option value="Nữ">Nữ</option>
                  <option value="Khác">Khác</option>
                </select>
              </div>

              <div class="col-12">
                <label class="form-label text-slate-700 fw-semibold small mb-1">Địa chỉ liên hệ</label>
                <input type="text" class="form-control bg-slate-50 border-slate-200" v-model="editForm.diaChi" placeholder="Nhập địa chỉ độc giả">
              </div>
            </form>
          </div>

          <div class="modal-footer bg-slate-50 border-top-0 py-3 px-4">
            <button type="button" class="btn btn-light border text-slate-600 fw-semibold" data-bs-dismiss="modal">Hủy bỏ</button>
            <button type="submit" form="editReaderForm" class="btn btn-teal fw-bold px-4 text-white shadow-xs" :disabled="isSaving" style="background-color: #0d9488; border-color: #0d9488;">
              <span v-if="isSaving" class="spinner-border spinner-border-sm me-2"></span> Lưu Thay Đổi
            </button>
          </div>

        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import api from '../../services/api';
import notify from '../../utils/notify';
import { useNotificationStore } from '../../store/notification.store';
import { Modal } from 'bootstrap';

const notifStore = useNotificationStore();

const readers = ref([]);
const searchQuery = ref('');
const isLoading = ref(true);

const editForm = ref({});
const isSaving = ref(false);
let editModalInstance = null;

const filteredReaders = computed(() => {
    if (!Array.isArray(readers.value)) return [];
    if (!searchQuery.value) return readers.value;

    const q = searchQuery.value.toLowerCase();
    return readers.value.filter(r => {
        const phone = r.dienThoai || '';
        const fullName = (r.hoLot || '') + ' ' + (r.ten || '');
        return phone.toLowerCase().includes(q) || fullName.toLowerCase().includes(q);
    });
});

const fetchReaders = async () => {
    isLoading.value = true;
    try {
        const res = await api.get('/readers');
        if (res.data && res.data.success) {
            readers.value = res.data.data || [];
        } else {
            readers.value = Array.isArray(res.data) ? res.data : [];
        }
    } catch (error) {
        console.error("Lỗi fetchReaders:", error);
        readers.value = [];
    } finally {
        isLoading.value = false;
    }
};

const openEditModal = (reader) => {
    editForm.value = { ...reader };

    const modalElement = document.getElementById('editReaderModal');
    if (modalElement) {
        editModalInstance = Modal.getInstance(modalElement) || new Modal(modalElement);
        editModalInstance.show();
    }
};

const updateReader = async () => {
    isSaving.value = true;
    try {
        const { _id, diemUyTin, trangThai, createdAt, updatedAt, __v, ...updatePayload } = editForm.value;

        await api.put(`/readers/${_id}`, updatePayload);
        notify.toastSuccess(`Đã cập nhật thông tin độc giả ${editForm.value.ten}!`);
        
        notifStore.addNotification({
            title: 'Cập nhật độc giả',
            message: `Hồ sơ độc giả ${editForm.value.hoLot} ${editForm.value.ten} đã được chỉnh sửa.`,
            type: 'system',
            icon: 'bi-person-check-fill text-teal'
        });

        if (editModalInstance) editModalInstance.hide();
        fetchReaders();
    } catch (error) {
        console.error("Lỗi cập nhật độc giả:", error);
        const errorMsg = error.response?.data?.message || 'Không thể cập nhật thông tin';
        notify.toastError(errorMsg);
    } finally {
        isSaving.value = false;
    }
};

const toggleStatus = async (reader) => {
    const actionText = reader.trangThai ? 'khóa' : 'mở khóa';
    const confirmed = await notify.confirm({
        title: `Xác nhận ${actionText} tài khoản?`,
        text: `Bạn sắp ${actionText} tài khoản của độc giả ${reader.hoLot} ${reader.ten}.`,
        confirmText: `Đồng ý ${actionText}`,
        cancelText: 'Hủy bỏ',
        confirmButtonColor: reader.trangThai ? '#ef4444' : '#0d9488'
    });

    if (confirmed) {
        try {
            await api.patch(`/readers/${reader._id}/status`, { trangThai: !reader.trangThai });
            notify.toastSuccess(`Đã ${actionText} tài khoản thành công.`);
            fetchReaders();
        } catch (error) {
            console.error(error);
            notify.toastError(error.response?.data?.message || `Thao tác ${actionText} không thành công.`);
        }
    }
};

const deleteReader = async (id) => {
    const confirmed = await notify.confirm({
        title: 'Xóa hồ sơ độc giả?',
        text: 'Hành động này sẽ xóa dữ liệu độc giả khỏi danh sách.',
        confirmText: 'Xóa vĩnh viễn',
        cancelText: 'Hủy bỏ',
        confirmButtonColor: '#ef4444'
    });

    if (confirmed) {
        try {
            await api.delete(`/readers/${id}`);
            notify.toastSuccess('Đã xóa độc giả khỏi hệ thống.');
            fetchReaders();
        } catch (error) {
            console.error(error);
            notify.toastError(error.response?.data?.message || 'Không thể xóa độc giả.');
        }
    }
};

onMounted(() => {
    fetchReaders();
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

.hover-bg-teal-50:hover { background-color: #f0fdf4 !important; }
.hover-bg-red-50:hover { background-color: #fef2f2 !important; }
.hover-bg-amber-50:hover { background-color: #fffbeb !important; }
.hover-bg-emerald-50:hover { background-color: #ecfdf5 !important; }
</style>
