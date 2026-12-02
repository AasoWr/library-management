<template>
  <div class="d-flex flex-column gap-4 text-start">
    <!-- Header -->
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-3">
      <div>
        <h4 class="font-serif fw-bold text-navy mb-1 d-flex align-items-center gap-2">
          <i class="bi bi-people-fill text-amber"></i>
          <span>Quản Lý Độc Giả Thư Viện</span>
        </h4>
        <p class="text-muted small mb-0">Danh sách tài khoản bạn đọc, điểm uy tín và trạng thái hoạt động</p>
      </div>

      <span class="badge bg-white border border-warm text-navy px-3 py-2 rounded-3 shadow-xs font-mono fw-semibold">
        Tổng số: {{ filteredReaders.length }} độc giả
      </span>
    </div>

    <!-- Search -->
    <div class="bv-card p-3">
      <div class="input-group">
        <span class="input-group-text bg-ivory border-warm text-muted">
          <i class="bi bi-search"></i>
        </span>
        <input type="text" class="form-control bv-input" v-model="searchQuery" placeholder="Tìm kiếm theo họ tên hoặc số điện thoại độc giả...">
        <button v-if="searchQuery" class="btn btn-outline-warm" @click="searchQuery = ''">
          <i class="bi bi-x-lg"></i>
        </button>
      </div>
    </div>

    <!-- Table -->
    <div class="bv-card overflow-hidden">
      <div class="table-responsive">
        <table class="table table-hover align-middle mb-0">
          <thead class="bg-ivory text-muted border-bottom border-warm" style="font-size: 11px;">
            <tr>
              <th scope="col" class="ps-4 py-3">HỌ & TÊN ĐỘC GIẢ</th>
              <th scope="col" class="py-3">SỐ ĐIỆN THOẠI</th>
              <th scope="col" class="py-3">GIỚI TÍNH</th>
              <th scope="col" class="text-center py-3">ĐIỂM UY TÍN</th>
              <th scope="col" class="text-center py-3">TRẠNG THÁI</th>
              <th scope="col" class="text-end pe-4 py-3">THAO TÁC</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="isLoading">
              <td colspan="6" class="text-center py-5">
                <div class="spinner-border text-navy mx-auto mb-2" style="width: 2rem; height: 2rem;"></div>
                <div class="text-muted small fw-medium">Đang nạp danh sách độc giả...</div>
              </td>
            </tr>
            <tr v-else-if="filteredReaders.length === 0">
              <td colspan="6" class="text-center py-5 text-muted">
                <i class="bi bi-person-x fs-1 d-block mb-2"></i>
                Không tìm thấy độc giả nào phù hợp.
              </td>
            </tr>
            <tr v-else v-for="reader in filteredReaders" :key="reader._id">
              <td class="ps-4 py-3">
                <div class="d-flex align-items-center gap-2">
                  <div class="rounded-circle bg-navy text-white fw-bold d-flex align-items-center justify-content-center flex-shrink-0" style="width: 36px; height: 36px;">
                    {{ (reader.ten || 'A').charAt(0).toUpperCase() }}
                  </div>
                  <div>
                    <h6 class="mb-0 fw-bold text-navy">{{ reader.hoLot }} {{ reader.ten }}</h6>
                    <span class="text-muted small" style="font-size: 11px;">{{ reader.diaChi || 'Chưa có địa chỉ' }}</span>
                  </div>
                </div>
              </td>

              <td class="py-3 font-mono text-ink fw-medium">{{ reader.dienThoai || 'N/A' }}</td>
              <td class="py-3 text-secondary">{{ reader.phai || 'Khác' }}</td>

              <td class="text-center py-3">
                <span
                  class="badge border px-3 py-1.5 fw-bold font-mono rounded-pill"
                  :class="reader.diemUyTin >= 50 ? 'bg-success-subtle text-success border-success-subtle' : 'bg-danger-subtle text-danger border-danger-subtle'"
                >
                  <i class="bi bi-star-fill text-warning me-1"></i>{{ reader.diemUyTin }} điểm
                </span>
              </td>

              <td class="text-center py-3">
                <span
                  class="badge border px-3 py-1.5 fw-semibold rounded-pill"
                  :class="reader.trangThai ? 'bg-navy-soft text-navy border-warm' : 'bg-light text-muted border-warm'"
                >
                  {{ reader.trangThai ? 'Hoạt động' : 'Đã bị khóa' }}
                </span>
              </td>

              <td class="text-end pe-4 py-3">
                <div class="d-inline-flex align-items-center gap-1">
                  <button class="btn btn-sm btn-outline-warm text-navy px-2.5 py-1.5" @click="openEditModal(reader)" title="Sửa thông tin độc giả">
                    <i class="bi bi-pencil-square"></i>
                  </button>
                  <button
                    class="btn btn-sm btn-outline-warm px-2.5 py-1.5"
                    :class="reader.trangThai ? 'text-warning' : 'text-success'"
                    @click="toggleStatus(reader)"
                    :title="reader.trangThai ? 'Khóa tài khoản' : 'Mở khóa tài khoản'"
                  >
                    <i class="bi" :class="reader.trangThai ? 'bi-lock-fill' : 'bi-unlock-fill'"></i>
                  </button>
                  <button class="btn btn-sm btn-outline-warm text-danger px-2.5 py-1.5" @click="deleteReader(reader._id)" title="Xóa độc giả">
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
        <div class="modal-content border-0 rounded-4 shadow-lg overflow-hidden">
          <div class="modal-header bg-navy text-white border-bottom-0 py-3 px-4">
            <div class="d-flex align-items-center gap-2">
              <i class="bi bi-person-vcard text-warning fs-5"></i>
              <h5 class="modal-title font-serif fw-bold text-white fs-6">Sửa Thông Tin Độc Giả</h5>
            </div>
            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>

          <div class="modal-body p-4 text-start bg-white">
            <form @submit.prevent="updateReader" id="editReaderForm" class="row g-3">
              <div class="col-md-6">
                <label class="form-label text-navy fw-semibold small mb-1">Họ lót <span class="text-danger">*</span></label>
                <input type="text" class="form-control bv-input" v-model="editForm.hoLot" required>
              </div>
              <div class="col-md-6">
                <label class="form-label text-navy fw-semibold small mb-1">Tên <span class="text-danger">*</span></label>
                <input type="text" class="form-control bv-input" v-model="editForm.ten" required>
              </div>
              <div class="col-md-6">
                <label class="form-label text-navy fw-semibold small mb-1">Số điện thoại</label>
                <input type="text" class="form-control bv-input" v-model="editForm.dienThoai">
              </div>
              <div class="col-md-6">
                <label class="form-label text-navy fw-semibold small mb-1">Giới tính</label>
                <select class="form-select bv-input" v-model="editForm.phai">
                  <option value="Nam">Nam</option>
                  <option value="Nữ">Nữ</option>
                  <option value="Khác">Khác</option>
                </select>
              </div>
              <div class="col-12">
                <label class="form-label text-navy fw-semibold small mb-1">Địa chỉ liên hệ</label>
                <input type="text" class="form-control bv-input" v-model="editForm.diaChi" placeholder="Nhập địa chỉ độc giả">
              </div>
            </form>
          </div>

          <div class="modal-footer bg-ivory border-top border-warm py-3 px-4">
            <button type="button" class="btn btn-outline-warm fw-semibold" data-bs-dismiss="modal">Hủy bỏ</button>
            <button type="submit" form="editReaderForm" class="btn btn-navy fw-bold px-4 shadow-xs" :disabled="isSaving">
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
import { Modal } from 'bootstrap';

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
  return readers.value.filter((r) => {
    const phone = r.dienThoai || '';
    const fullName = `${r.hoLot || ''} ${r.ten || ''}`;
    return phone.toLowerCase().includes(q) || fullName.toLowerCase().includes(q);
  });
});

const fetchReaders = async () => {
  isLoading.value = true;
  try {
    const res = await api.get('/readers');
    readers.value = res.data?.success ? res.data.data || [] : Array.isArray(res.data) ? res.data : [];
  } catch (error) {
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
    if (editModalInstance) editModalInstance.hide();
    fetchReaders();
  } catch (error) {
    notify.toastError(error.response?.data?.message || 'Không thể cập nhật thông tin');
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
  });

  if (confirmed) {
    try {
      await api.patch(`/readers/${reader._id}/status`, { trangThai: !reader.trangThai });
      notify.toastSuccess(`Đã ${actionText} tài khoản thành công.`);
      fetchReaders();
    } catch (error) {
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
  });

  if (confirmed) {
    try {
      await api.delete(`/readers/${id}`);
      notify.toastSuccess('Đã xóa độc giả khỏi hệ thống.');
      fetchReaders();
    } catch (error) {
      notify.toastError(error.response?.data?.message || 'Không thể xóa độc giả.');
    }
  }
};

onMounted(fetchReaders);
</script>
