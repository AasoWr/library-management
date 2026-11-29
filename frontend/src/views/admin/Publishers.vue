<template>
  <div class="d-flex flex-column gap-4">
    
    <!-- Header Toolbar -->
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-3">
      <div>
        <h4 class="fw-bold text-slate-800 mb-1 d-flex align-items-center gap-2">
          <i class="bi bi-building text-teal" style="color: #0d9488;"></i>
          <span>Danh Mục Nhà Xuất Bản</span>
        </h4>
        <p class="text-slate-400 small mb-0">Quản lý các đơn vị đối tác liên kết phát hành sách</p>
      </div>

      <button class="btn btn-teal btn-sm fw-bold d-inline-flex align-items-center gap-2 px-3.5 py-2 rounded-3 text-white shadow-xs" @click="openModal()" style="background-color: #0d9488; border-color: #0d9488;">
        <i class="bi bi-plus-lg fs-6"></i>
        <span>Thêm NXB Mới</span>
      </button>
    </div>

    <!-- Search Card -->
    <div class="card border-0 shadow-xs rounded-3 bg-white">
      <div class="card-body p-3">
        <div class="input-group">
          <span class="input-group-text bg-slate-50 border-slate-200 text-slate-400">
            <i class="bi bi-search"></i>
          </span>
          <input type="text" class="form-control border-slate-200 bg-white text-slate-800" v-model="searchQuery" placeholder="Nhập tên nhà xuất bản để tìm kiếm...">
          <button v-if="searchQuery" class="btn btn-light border border-slate-200 text-slate-500" @click="searchQuery = ''">
            <i class="bi bi-x-lg"></i>
          </button>
        </div>
      </div>
    </div>

    <!-- Publishers Table Card -->
    <div class="card border-0 shadow-xs rounded-3 bg-white overflow-hidden">
      <div class="table-responsive">
        <table class="table table-hover align-middle mb-0">
          <thead class="bg-slate-50 text-slate-500 border-bottom" style="font-size: 11px;">
            <tr>
              <th scope="col" class="ps-4 py-3" style="width: 70px;">STT</th>
              <th scope="col" class="py-3">TÊN NHÀ XUẤT BẢN</th>
              <th scope="col" class="py-3">ĐỊA CHỈ TRỤ SỞ</th>
              <th scope="col" class="text-end pe-4 py-3">THAO TÁC</th>
            </tr>
          </thead>
          <tbody class="divide-y text-slate-700">
            <tr v-if="isLoading">
              <td colspan="4" class="text-center py-5">
                <div class="spinner-border text-teal mx-auto mb-2" style="width: 2rem; height: 2rem; color: #0d9488;"></div>
                <div class="text-slate-400 small fw-medium">Đang nạp danh sách nhà xuất bản...</div>
              </td>
            </tr>

            <tr v-else-if="filteredPublishers.length === 0">
              <td colspan="4" class="text-center py-5 text-slate-400">
                <i class="bi bi-building-exclamation fs-1 d-block mb-2 text-slate-300"></i>
                Không tìm thấy nhà xuất bản nào phù hợp.
              </td>
            </tr>

            <tr v-else v-for="(nxb, index) in filteredPublishers" :key="nxb._id">
              <td class="ps-4 py-3 font-mono text-slate-400 fw-semibold" style="font-size: 13px;">
                #{{ index + 1 }}
              </td>

              <td class="py-3">
                <div class="fw-bold text-slate-800 d-flex align-items-center gap-2">
                  <div class="rounded-2 p-1.5 bg-teal-50 text-teal border border-teal-100 d-inline-flex" style="background-color: #f0fdf4; color: #0d9488; border-color: #dcfce7;">
                    <i class="bi bi-building fs-6"></i>
                  </div>
                  <span>{{ nxb.tenNXB }}</span>
                </div>
              </td>

              <td class="py-3 text-slate-600">
                <span v-if="nxb.diaChi" class="d-inline-flex align-items-center gap-1.5">
                  <i class="bi bi-geo-alt-fill text-slate-400" style="font-size: 13px;"></i>
                  {{ nxb.diaChi }}
                </span>
                <span v-else class="text-slate-400 fst-italic">Chưa cập nhật địa chỉ</span>
              </td>

              <td class="text-end pe-4 py-3">
                <div class="d-inline-flex align-items-center gap-1">
                  <button class="btn btn-sm btn-white text-teal border border-slate-200 shadow-2xs hover-bg-teal-50 px-2.5 py-1.5" @click="openModal(nxb)" title="Sửa thông tin NXB" style="color: #0d9488;">
                    <i class="bi bi-pencil-square"></i>
                  </button>
                  <button class="btn btn-sm btn-white text-red-600 border border-slate-200 shadow-2xs hover-bg-red-50 px-2.5 py-1.5" @click="deletePublisher(nxb._id)" title="Xóa NXB" style="color: #dc2626;">
                    <i class="bi bi-trash3"></i>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Publisher Edit / Create Modal -->
    <div class="modal fade" id="nxbModal" tabindex="-1" aria-hidden="true">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content border-0 rounded-3 shadow-lg">
          
          <div class="modal-header bg-slate-900 text-white border-bottom-0 py-3 px-4">
            <div class="d-flex align-items-center gap-2">
              <i class="bi bi-building text-teal-400 fs-5" style="color: #2dd4bf;"></i>
              <h5 class="modal-title fw-bold text-white fs-6">
                {{ isEditing ? 'Chỉnh Sửa Nhà Xuất Bản' : 'Thêm Nhà Xuất Bản Mới' }}
              </h5>
            </div>
            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>

          <div class="modal-body p-4 text-start">
            <form @submit.prevent="savePublisher" id="nxbForm">
              <div class="mb-3">
                <label class="form-label text-slate-700 fw-semibold small mb-1">Tên Nhà Xuất Bản <span class="text-danger">*</span></label>
                <input type="text" class="form-control bg-slate-50 border-slate-200" v-model="formData.tenNXB" required placeholder="Ví dụ: NXB Trẻ, NXB Kim Đồng...">
              </div>
              <div>
                <label class="form-label text-slate-700 fw-semibold small mb-1">Địa chỉ trụ sở</label>
                <textarea class="form-control bg-slate-50 border-slate-200" v-model="formData.diaChi" rows="3" placeholder="Nhập địa chỉ trụ sở (không bắt buộc)"></textarea>
              </div>
            </form>
          </div>

          <div class="modal-footer bg-slate-50 border-top-0 py-3 px-4">
            <button type="button" class="btn btn-light border text-slate-600 fw-semibold" data-bs-dismiss="modal">Hủy bỏ</button>
            <button type="submit" form="nxbForm" class="btn btn-teal fw-bold px-4 text-white shadow-xs" :disabled="isSaving" style="background-color: #0d9488; border-color: #0d9488;">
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
import { useNotificationStore } from '../../store/notification.store';
import { Modal } from 'bootstrap';

const notifStore = useNotificationStore();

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
    
    return publishers.value.filter(nxb => 
        nxb.tenNXB && nxb.tenNXB.toLowerCase().includes(searchQuery.value.toLowerCase())
    );
});

const fetchPublishers = async () => {
    isLoading.value = true;
    try {
        const res = await api.get('/publishers');
        if (res.data && res.data.success) {
            publishers.value = res.data.data || [];
        } else {
            publishers.value = Array.isArray(res.data) ? res.data : [];
        }
    } catch (error) { 
        console.error("Lỗi fetchPublishers:", error);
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
            notifStore.addNotification({
                title: 'Thêm Nhà xuất bản',
                message: `Đã bổ sung NXB "${formData.value.tenNXB}" vào hệ thống.`,
                type: 'system',
                icon: 'bi-building text-teal'
            });
        }
        if (modalInstance) modalInstance.hide();
        fetchPublishers();
    } catch (error) {
        console.error("Lỗi savePublisher:", error);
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
        confirmButtonColor: '#ef4444'
    });

    if (confirmed) {
        try {
            await api.delete(`/publishers/${id}`);
            notify.toastSuccess('Đã xóa Nhà xuất bản khỏi danh mục.');
            fetchPublishers();
        } catch (error) { 
            console.error(error);
            notify.toastError(error.response?.data?.message || 'Không thể xóa NXB.');
        }
    }
};

onMounted(() => {
    fetchPublishers();
});
</script>

<style scoped>
.bg-slate-50 { background-color: #f8fafc; }
.bg-slate-900 { background-color: #0f172a; }

.border-slate-200 { border-color: #e2e8f0 !important; }

.text-slate-700 { color: #334155 !important; }
.text-slate-800 { color: #1e293b !important; }

.shadow-xs { box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05); }
.shadow-2xs { box-shadow: 0 1px 1px 0 rgba(0, 0, 0, 0.03); }

.font-mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }

.hover-bg-teal-50:hover { background-color: #f0fdf4 !important; }
.hover-bg-red-50:hover { background-color: #fef2f2 !important; }
</style>
