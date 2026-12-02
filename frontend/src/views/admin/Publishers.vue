<template>
  <div class="d-flex flex-column gap-4 text-start">
    <!-- Header -->
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-3">
      <div>
        <h4 class="font-serif fw-bold text-navy mb-1 d-flex align-items-center gap-2">
          <i class="bi bi-building text-amber"></i>
          <span>Danh Mục Nhà Xuất Bản</span>
        </h4>
        <p class="text-muted small mb-0">Quản lý các đơn vị đối tác liên kết phát hành sách</p>
      </div>

      <button class="btn btn-navy btn-sm fw-bold d-inline-flex align-items-center gap-2 px-3 py-2 rounded-3 shadow-xs" @click="openModal()">
        <i class="bi bi-plus-lg"></i>
        <span>Thêm NXB Mới</span>
      </button>
    </div>

    <!-- Search -->
    <div class="bv-card p-3">
      <div class="input-group">
        <span class="input-group-text bg-ivory border-warm text-muted">
          <i class="bi bi-search"></i>
        </span>
        <input type="text" class="form-control bv-input" v-model="searchQuery" placeholder="Nhập tên nhà xuất bản để tìm kiếm...">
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
              <th scope="col" class="ps-4 py-3" style="width: 70px;">STT</th>
              <th scope="col" class="py-3">TÊN NHÀ XUẤT BẢN</th>
              <th scope="col" class="py-3">ĐỊA CHỈ TRỤ SỞ</th>
              <th scope="col" class="text-end pe-4 py-3">THAO TÁC</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="isLoading">
              <td colspan="4" class="text-center py-5">
                <div class="spinner-border text-navy mx-auto mb-2" style="width: 2rem; height: 2rem;"></div>
                <div class="text-muted small fw-medium">Đang nạp danh sách nhà xuất bản...</div>
              </td>
            </tr>
            <tr v-else-if="filteredPublishers.length === 0">
              <td colspan="4" class="text-center py-5 text-muted">
                <i class="bi bi-building-exclamation fs-1 d-block mb-2"></i>
                Không tìm thấy nhà xuất bản nào phù hợp.
              </td>
            </tr>
            <tr v-else v-for="(nxb, index) in filteredPublishers" :key="nxb._id">
              <td class="ps-4 py-3 font-mono text-muted fw-semibold" style="font-size: 13px;">#{{ index + 1 }}</td>
              <td class="py-3">
                <div class="fw-bold text-navy d-flex align-items-center gap-2">
                  <div class="rounded-2 p-1.5 bg-amber-soft text-amber border border-warm d-inline-flex">
                    <i class="bi bi-building fs-6"></i>
                  </div>
                  <span>{{ nxb.tenNXB }}</span>
                </div>
              </td>
              <td class="py-3 text-secondary">
                <span v-if="nxb.diaChi" class="d-inline-flex align-items-center gap-1">
                  <i class="bi bi-geo-alt-fill text-amber" style="font-size: 13px;"></i>
                  {{ nxb.diaChi }}
                </span>
                <span v-else class="text-muted fst-italic">Chưa cập nhật địa chỉ</span>
              </td>
              <td class="text-end pe-4 py-3">
                <div class="d-inline-flex align-items-center gap-1">
                  <button class="btn btn-sm btn-outline-warm text-navy px-2.5 py-1.5" @click="openModal(nxb)" title="Sửa thông tin NXB">
                    <i class="bi bi-pencil-square"></i>
                  </button>
                  <button class="btn btn-sm btn-outline-warm text-danger px-2.5 py-1.5" @click="deletePublisher(nxb._id)" title="Xóa NXB">
                    <i class="bi bi-trash3"></i>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modal -->
    <div class="modal fade" id="nxbModal" tabindex="-1" aria-hidden="true">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content border-0 rounded-4 shadow-lg overflow-hidden">
          <div class="modal-header bg-navy text-white border-bottom-0 py-3 px-4">
            <div class="d-flex align-items-center gap-2">
              <i class="bi bi-building text-warning fs-5"></i>
              <h5 class="modal-title font-serif fw-bold text-white fs-6">
                {{ isEditing ? 'Chỉnh Sửa Nhà Xuất Bản' : 'Thêm Nhà Xuất Bản Mới' }}
              </h5>
            </div>
            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>

          <div class="modal-body p-4 text-start bg-white">
            <form @submit.prevent="savePublisher" id="nxbForm">
              <div class="mb-3">
                <label class="form-label text-navy fw-semibold small mb-1">Tên Nhà Xuất Bản <span class="text-danger">*</span></label>
                <input type="text" class="form-control bv-input" v-model="formData.tenNXB" required placeholder="Ví dụ: NXB Trẻ, NXB Kim Đồng...">
              </div>
              <div>
                <label class="form-label text-navy fw-semibold small mb-1">Địa chỉ trụ sở</label>
                <textarea class="form-control bv-input" v-model="formData.diaChi" rows="3" placeholder="Nhập địa chỉ trụ sở (không bắt buộc)"></textarea>
              </div>
            </form>
          </div>

          <div class="modal-footer bg-ivory border-top border-warm py-3 px-4">
            <button type="button" class="btn btn-outline-warm fw-semibold" data-bs-dismiss="modal">Hủy bỏ</button>
            <button type="submit" form="nxbForm" class="btn btn-navy fw-bold px-4 shadow-xs" :disabled="isSaving">
              <span v-if="isSaving" class="spinner-border spinner-border-sm me-2"></span>
              {{ isEditing ? 'Cập Nhật' : 'Thêm Mới' }}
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

const publishers = ref([]);
const searchQuery = ref('');
const isLoading = ref(true);
const isSaving = ref(false);

let modalInstance = null;
const isEditing = ref(false);
const currentId = ref(null);
const formData = ref({ tenNXB: '', diaChi: '' });

const filteredPublishers = computed(() => {
  if (!Array.isArray(publishers.value)) return [];
  if (!searchQuery.value) return publishers.value;
  return publishers.value.filter(
    (nxb) => nxb.tenNXB && nxb.tenNXB.toLowerCase().includes(searchQuery.value.toLowerCase())
  );
});

const fetchPublishers = async () => {
  isLoading.value = true;
  try {
    const res = await api.get('/publishers');
    publishers.value = res.data?.success ? res.data.data || [] : Array.isArray(res.data) ? res.data : [];
  } catch (error) {
    publishers.value = [];
  } finally {
    isLoading.value = false;
  }
};

const openModal = (nxb = null) => {
  if (nxb) {
    isEditing.value = true;
    currentId.value = nxb._id;
    formData.value = { tenNXB: nxb.tenNXB, diaChi: nxb.diaChi };
  } else {
    isEditing.value = false;
    currentId.value = null;
    formData.value = { tenNXB: '', diaChi: '' };
  }

  const modalElement = document.getElementById('nxbModal');
  if (!modalInstance && modalElement) modalInstance = new Modal(modalElement);
  if (modalInstance) modalInstance.show();
};

const savePublisher = async () => {
  isSaving.value = true;
  try {
    if (isEditing.value) {
      await api.put(`/publishers/${currentId.value}`, formData.value);
      notify.toastSuccess(`Đã cập nhật Nhà xuất bản: ${formData.value.tenNXB}`);
    } else {
      await api.post('/publishers', formData.value);
      notify.toastSuccess(`Đã thêm Nhà xuất bản mới: ${formData.value.tenNXB}`);
    }
    if (modalInstance) modalInstance.hide();
    fetchPublishers();
  } catch (error) {
    notify.toastError(error.response?.data?.message || 'Không thể lưu thông tin NXB.');
  } finally {
    isSaving.value = false;
  }
};

const deletePublisher = async (id) => {
  const confirmed = await notify.confirm({
    title: 'Xóa Nhà xuất bản?',
    text: 'Lưu ý: Các cuốn sách thuộc NXB này sẽ cần được cập nhật lại.',
    confirmText: 'Xóa NXB',
    cancelText: 'Hủy bỏ',
  });

  if (confirmed) {
    try {
      await api.delete(`/publishers/${id}`);
      notify.toastSuccess('Đã xóa Nhà xuất bản khỏi danh mục.');
      fetchPublishers();
    } catch (error) {
      notify.toastError(error.response?.data?.message || 'Không thể xóa NXB.');
    }
  }
};

onMounted(fetchPublishers);
</script>
