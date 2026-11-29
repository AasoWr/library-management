<template>
  <div class="d-flex flex-column gap-4">
    
    <!-- Top Filter Header Toolbar -->
    <div class="card border-0 shadow-xs rounded-3 bg-white">
      <div class="card-body p-3.5 d-flex flex-wrap align-items-center justify-content-between gap-3">
        
        <div class="d-flex align-items-center gap-2">
          <div class="rounded-2 p-2 bg-slate-100 text-teal-700 d-flex align-items-center justify-content-center" style="width: 36px; height: 36px; background-color: #f1f5f9; color: #0d9488;">
            <i class="bi bi-funnel-fill fs-5"></i>
          </div>
          <div>
            <h6 class="fw-bold mb-0 text-slate-800">Bộ Lọc Thời Gian</h6>
          </div>
        </div>

        <div class="d-flex flex-wrap align-items-center gap-2">
          <div class="input-group input-group-sm" style="max-width: 170px;">
            <span class="input-group-text bg-slate-50 text-slate-500 border-slate-200">Từ</span>
            <input type="date" class="form-control bg-white border-slate-200 text-slate-800 fw-medium" v-model="filter.fromDate">
          </div>

          <span class="text-slate-400 fw-bold">-</span>

          <div class="input-group input-group-sm" style="max-width: 170px;">
            <span class="input-group-text bg-slate-50 text-slate-500 border-slate-200">Đến</span>
            <input type="date" class="form-control bg-white border-slate-200 text-slate-800 fw-medium" v-model="filter.toDate">
          </div>

          <button class="btn btn-teal btn-sm px-3 fw-bold d-inline-flex align-items-center gap-1.5 shadow-xs text-white" @click="fetchStats" :disabled="isLoading" style="background-color: #0d9488; border-color: #0d9488;">
            <span v-if="isLoading" class="spinner-border spinner-border-sm"></span>
            <i v-else class="bi bi-search"></i>
            <span>Áp dụng</span>
          </button>

          <button class="btn btn-light btn-sm text-slate-600 border border-slate-200 fw-medium" @click="resetFilter" title="Xóa bộ lọc về 90 ngày gần đây">
            <i class="bi bi-arrow-counterclockwise me-1"></i> Mặc định
          </button>
        </div>

      </div>
    </div>

    <!-- Stat Cards Row -->
    <div class="row g-3" v-if="!isLoading">
      
      <!-- Total Readers -->
      <div class="col-12 col-sm-6 col-xl-3">
        <div class="card border-0 shadow-xs rounded-3 bg-white h-100 position-relative overflow-hidden">
          <div class="card-body p-4 d-flex align-items-center justify-content-between">
            <div>
              <span class="text-slate-500 fw-semibold text-uppercase tracking-wider" style="font-size: 11px;">Tổng Độc Giả</span>
              <h3 class="fw-bold mb-1 text-slate-900 mt-1">{{ stats.tongDocGia }}</h3>
              <div class="d-flex align-items-center gap-1 text-emerald-600 small fw-medium" style="font-size: 12px; color: #059669;">
                <i class="bi bi-check-circle-fill"></i> Thành viên hệ thống
              </div>
            </div>
            <div class="rounded-3 bg-teal-50 text-teal p-3 d-flex align-items-center justify-content-center" style="width: 52px; height: 52px; background-color: #f0fdf4; color: #0d9488;">
              <i class="bi bi-people-fill fs-3"></i>
            </div>
          </div>
        </div>
      </div>

      <!-- Books in Stock -->
      <div class="col-12 col-sm-6 col-xl-3">
        <div class="card border-0 shadow-xs rounded-3 bg-white h-100 position-relative overflow-hidden">
          <div class="card-body p-4 d-flex align-items-center justify-content-between">
            <div>
              <span class="text-slate-500 fw-semibold text-uppercase tracking-wider" style="font-size: 11px;">Sách Trong Kho</span>
              <h3 class="fw-bold mb-1 text-slate-900 mt-1">{{ stats.tongSach }}</h3>
              <div class="d-flex align-items-center gap-1 text-sky-600 small fw-medium" style="font-size: 12px; color: #0284c7;">
                <i class="bi bi-journal-check"></i> Số lượng sách sẵn sàng
              </div>
            </div>
            <div class="rounded-3 bg-sky-50 text-sky-600 p-3 d-flex align-items-center justify-content-center" style="width: 52px; height: 52px; background-color: #f0f9ff; color: #0284c7;">
              <i class="bi bi-book-fill fs-3"></i>
            </div>
          </div>
        </div>
      </div>

      <!-- Borrows -->
      <div class="col-12 col-sm-6 col-xl-3">
        <div class="card border-0 shadow-xs rounded-3 bg-white h-100 position-relative overflow-hidden">
          <div class="card-body p-4 d-flex align-items-center justify-content-between">
            <div>
              <span class="text-slate-500 fw-semibold text-uppercase tracking-wider" style="font-size: 11px;">Lượt Mượn (Kỳ Này)</span>
              <h3 class="fw-bold mb-1 text-slate-900 mt-1">{{ stats.soLuotMuon }}</h3>
              <div class="d-flex align-items-center gap-1 text-amber-600 small fw-medium" style="font-size: 12px; color: #d97706;">
                <i class="bi bi-arrow-repeat"></i> Phiếu lưu hành
              </div>
            </div>
            <div class="rounded-3 bg-amber-50 text-amber-600 p-3 d-flex align-items-center justify-content-center" style="width: 52px; height: 52px; background-color: #fffbeb; color: #d97706;">
              <i class="bi bi-bookmark-star-fill fs-3"></i>
            </div>
          </div>
        </div>
      </div>

      <!-- Fine Revenue -->
      <div class="col-12 col-sm-6 col-xl-3">
        <div class="card border-0 shadow-xs rounded-3 bg-slate-900 text-white h-100 position-relative overflow-hidden">
          <div class="card-body p-4 d-flex align-items-center justify-content-between">
            <div>
              <span class="text-slate-400 fw-semibold text-uppercase tracking-wider" style="font-size: 11px;">Doanh Thu Phạt Trễ</span>
              <h3 class="fw-bold mb-1 text-white mt-1">{{ formatCurrency(stats.tongDoanhThu) }}</h3>
              <div class="d-flex align-items-center gap-1 text-teal-400 small fw-medium" style="font-size: 12px; color: #2dd4bf;">
                <i class="bi bi-shield-check"></i> Tiền phạt trễ hạn
              </div>
            </div>
            <div class="rounded-3 bg-slate-800 text-teal-400 p-3 d-flex align-items-center justify-content-center border border-slate-700" style="width: 52px; height: 52px; color: #2dd4bf;">
              <i class="bi bi-cash-stack fs-3"></i>
            </div>
          </div>
        </div>
      </div>

    </div>

    <!-- Charts & Tables Row -->
    <div class="row g-4" v-if="!isLoading">
      
      <!-- Borrow Trend Chart -->
      <div class="col-12 col-xl-7">
        <div class="card border-0 shadow-xs rounded-3 bg-white h-100">
          <div class="card-header bg-white border-bottom py-3 px-4 d-flex align-items-center justify-content-between">
            <div class="d-flex align-items-center gap-2">
              <i class="bi bi-bar-chart-line-fill text-teal fs-5" style="color: #0d9488;"></i>
              <h6 class="fw-bold mb-0 text-slate-800">Biểu Đồ Lượt Mượn Theo Ngày</h6>
            </div>
          </div>
          <div class="card-body p-4">
            <Bar v-if="chartData.labels?.length > 0" :data="chartData" :options="chartOptions" style="max-height: 280px;" />
            <div v-else class="text-center text-slate-400 py-5 my-3 border border-dashed rounded-3 bg-slate-50">
              <i class="bi bi-calendar-x fs-1 d-block mb-2 text-slate-300"></i>
              Không có dữ liệu mượn sách phát sinh trong khoảng thời gian này.
            </div>
          </div>
        </div>
      </div>

      <!-- Top 5 Hot Books Table -->
      <div class="col-12 col-xl-5">
        <div class="card border-0 shadow-xs rounded-3 bg-white h-100">
          <div class="card-header bg-white border-bottom py-3 px-4 d-flex align-items-center justify-content-between">
            <div class="d-flex align-items-center gap-2">
              <i class="bi bi-trophy-fill text-amber-500 fs-5" style="color: #f59e0b;"></i>
              <h6 class="fw-bold mb-0 text-slate-800">Top 5 Sách Đón Đọc Nhiều Nhất</h6>
            </div>
            <router-link to="/admin/books" class="small fw-semibold text-teal text-decoration-none" style="color: #0d9488;">
              Xem kho <i class="bi bi-arrow-right"></i>
            </router-link>
          </div>

          <div class="card-body p-0">
            <div class="table-responsive">
              <table class="table table-hover align-middle mb-0">
                <thead class="bg-slate-50 text-slate-500 border-bottom" style="font-size: 11px;">
                  <tr>
                    <th scope="col" class="ps-4 py-2.5">XẾP HẠNG</th>
                    <th scope="col" class="py-2.5">TÊN SÁCH</th>
                    <th scope="col" class="text-end pe-4 py-2.5">LƯỢT MƯỢN</th>
                  </tr>
                </thead>
                <tbody class="divide-y text-slate-700">
                  <tr v-for="(sach, index) in stats.topSach" :key="sach._id">
                    <td class="ps-4 py-3">
                      <span 
                        class="badge rounded-circle d-inline-flex align-items-center justify-content-center fw-bold"
                        :class="getRankBadgeClass(index)"
                        style="width: 28px; height: 28px;">
                        {{ index + 1 }}
                      </span>
                    </td>
                    <td class="py-3">
                      <div class="fw-bold text-slate-800 text-truncate" style="max-width: 220px;">
                        {{ sach.tenSach }}
                      </div>
                      <span class="text-slate-400 small">Tác giả: {{ sach.tacGia || 'N/A' }}</span>
                    </td>
                    <td class="text-end pe-4 py-3">
                      <span class="badge bg-slate-100 text-slate-800 border px-3 py-1.5 fw-bold font-mono">
                        {{ sach.luotMuon }} lượt
                      </span>
                    </td>
                  </tr>

                  <tr v-if="!stats.topSach || stats.topSach.length === 0">
                    <td colspan="3" class="text-center text-slate-400 py-5">
                      Chưa có dữ liệu thống kê top sách.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

    </div>

    <!-- Loading Overlay -->
    <div v-if="isLoading" class="card border-0 shadow-xs p-5 text-center my-4 bg-white rounded-3">
      <div class="spinner-border text-teal mx-auto mb-3" style="width: 2.5rem; height: 2.5rem; color: #0d9488;" role="status"></div>
      <h6 class="fw-semibold text-slate-700 m-0">Đang tổng hợp dữ liệu thống kê...</h6>
    </div>

  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import api from '../../services/api';

import { Bar } from 'vue-chartjs';
import { Chart as ChartJS, Title, Tooltip, Legend, BarElement, CategoryScale, LinearScale } from 'chart.js';
ChartJS.register(Title, Tooltip, Legend, BarElement, CategoryScale, LinearScale);

const stats = ref({ tongDocGia: 0, tongSach: 0, soLuotMuon: 0, tongDoanhThu: 0, topSach: [], chartData: [] });
const isLoading = ref(true);

const formatLocalDate = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const today = new Date();
const lastMonth = new Date();
lastMonth.setDate(today.getDate() - 90);

const filter = ref({
  fromDate: formatLocalDate(lastMonth),
  toDate: formatLocalDate(today)
});

const chartData = ref({ labels: [], datasets: [] });
const chartOptions = ref({
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { display: false } },
  scales: { 
    y: { 
      beginAtZero: true, 
      ticks: { stepSize: 1, color: '#64748b' },
      grid: { color: '#f1f5f9' }
    },
    x: {
      ticks: { color: '#64748b' },
      grid: { display: false }
    }
  }
});

const formatCurrency = (val) => {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val || 0);
};

const getRankBadgeClass = (index) => {
  if (index === 0) return 'bg-amber-500 text-white'; // Gold
  if (index === 1) return 'bg-slate-400 text-white'; // Silver
  if (index === 2) return 'bg-amber-700 text-white'; // Bronze
  return 'bg-slate-100 text-black border';
};

const resetFilter = () => {
  const now = new Date();
  const past = new Date();
  past.setDate(now.getDate() - 90);
  filter.value = {
    fromDate: formatLocalDate(past),
    toDate: formatLocalDate(now)
  };
  fetchStats();
};

const fetchStats = async () => {
  isLoading.value = true;
  try {
    let query = '';
    if (filter.value.fromDate && filter.value.toDate) {
      query = `?fromDate=${filter.value.fromDate}&toDate=${filter.value.toDate}`;
    }

    const response = await api.get(`/stats${query}`);
    const responseData = response.data?.success ? response.data.data : (response.data?.data || response.data);

    stats.value = {
      tongDocGia: responseData?.tongDocGia || 0,
      tongSach: responseData?.tongSach || 0,
      soLuotMuon: responseData?.soLuotMuon || 0,
      tongDoanhThu: responseData?.tongDoanhThu || 0,
      topSach: responseData?.topSach || [],
      chartData: responseData?.chartData || []
    };

    if (stats.value.chartData && stats.value.chartData.length > 0) {
      const startDateStr = filter.value.fromDate || stats.value.chartData[0]._id;
      const endDateStr = filter.value.toDate || formatLocalDate(new Date());
      
      const [sy, sm, sd] = startDateStr.split('-').map(Number);
      const [ey, em, ed] = endDateStr.split('-').map(Number);
      const startDate = new Date(sy, sm - 1, sd);
      const endDate = new Date(ey, em - 1, ed);
      
      const allDates = [];
      const dataMap = {};
      
      stats.value.chartData.forEach(item => {
        dataMap[item._id] = item.count;
      });

      if (startDate <= endDate) {
        for (let d = new Date(startDate); d <= endDate && allDates.length < 366; d.setDate(d.getDate() + 1)) {
          allDates.push(formatLocalDate(d));
        }
      }
      
      chartData.value = {
        labels: allDates,
        datasets: [{
          label: 'Số lượt mượn',
          backgroundColor: '#0d9488',
          borderRadius: 4,
          data: allDates.map(date => dataMap[date] || 0)
        }]
      };
    } else {
      chartData.value = { labels: [], datasets: [] };
    }
  } catch (error) {
    console.error("Lỗi lấy thống kê:", error);
    stats.value = { tongDocGia: 0, tongSach: 0, soLuotMuon: 0, tongDoanhThu: 0, topSach: [], chartData: [] };
  } finally {
    isLoading.value = false;
  }
};

onMounted(() => {
  fetchStats();
});
</script>

<style scoped>
.bg-slate-50 { background-color: #f8fafc; }
.bg-slate-100 { background-color: #f1f5f9; }
.bg-slate-800 { background-color: #1e293b; }
.bg-slate-900 { background-color: #0f172a; }

.bg-teal-50 { background-color: #f0fdf4; }
.bg-sky-50 { background-color: #f0f9ff; }
.bg-amber-50 { background-color: #fffbeb; }

.bg-amber-500 { background-color: #f59e0b !important; }
.bg-amber-700 { background-color: #b45309 !important; }
.bg-slate-400 { background-color: #94a3b8 !important; }

.border-slate-200 { border-color: #e2e8f0 !important; }
.border-slate-700 { border-color: #334155 !important; }

.text-slate-800 { color: #1e293b !important; }
.text-slate-900 { color: #0f172a !important; }

.shadow-xs { box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05); }
.font-mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
</style>
