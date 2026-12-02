<template>
  <div class="d-flex flex-column gap-4 text-start">
    <!-- Filter Header -->
    <div class="bv-card p-3 p-md-4">
      <div class="d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div class="d-flex align-items-center gap-2">
          <div class="rounded-3 bg-navy-soft text-navy d-flex align-items-center justify-content-center" style="width: 38px; height: 38px;">
            <i class="bi bi-funnel-fill fs-5"></i>
          </div>
          <div>
            <h6 class="font-serif fw-bold mb-0 text-navy">Bộ Lọc Thống Kê</h6>
            <span class="text-muted" style="font-size: 11px;">Theo dõi lưu thông sách theo khoảng thời gian</span>
          </div>
        </div>

        <div class="d-flex flex-wrap align-items-center gap-2">
          <div class="input-group input-group-sm" style="max-width: 175px;">
            <span class="input-group-text bg-ivory text-muted border-warm">Từ</span>
            <input type="date" class="form-control bv-input fw-medium" v-model="filter.fromDate">
          </div>

          <span class="text-muted fw-bold">-</span>

          <div class="input-group input-group-sm" style="max-width: 175px;">
            <span class="input-group-text bg-ivory text-muted border-warm">Đến</span>
            <input type="date" class="form-control bv-input fw-medium" v-model="filter.toDate">
          </div>

          <button class="btn btn-navy btn-sm px-3 fw-bold d-inline-flex align-items-center gap-1" @click="fetchStats" :disabled="isLoading">
            <span v-if="isLoading" class="spinner-border spinner-border-sm"></span>
            <i v-else class="bi bi-search"></i>
            <span>Áp dụng</span>
          </button>

          <button class="btn btn-outline-warm btn-sm fw-medium" @click="resetFilter" title="Đặt lại 90 ngày gần nhất">
            <i class="bi bi-arrow-counterclockwise me-1"></i> Mặc định
          </button>
        </div>
      </div>
    </div>

    <!-- Stat Cards -->
    <div class="row g-3" v-if="!isLoading">
      <div class="col-12 col-sm-6 col-xl-3">
        <div class="bv-card p-4 h-100 d-flex align-items-center justify-content-between">
          <div>
            <span class="text-muted fw-bold text-uppercase" style="font-size: 11px; letter-spacing: 0.05em;">Tổng Độc Giả</span>
            <h3 class="fw-bold mb-1 text-navy mt-1">{{ stats.tongDocGia }}</h3>
            <div class="small fw-semibold text-success" style="font-size: 12px;">
              <i class="bi bi-check-circle-fill me-1"></i>Đang hoạt động
            </div>
          </div>
          <div class="rounded-3 bg-navy-soft text-navy d-flex align-items-center justify-content-center" style="width: 52px; height: 52px;">
            <i class="bi bi-people-fill fs-3"></i>
          </div>
        </div>
      </div>

      <div class="col-12 col-sm-6 col-xl-3">
        <div class="bv-card p-4 h-100 d-flex align-items-center justify-content-between">
          <div>
            <span class="text-muted fw-bold text-uppercase" style="font-size: 11px; letter-spacing: 0.05em;">Sách Trong Kho</span>
            <h3 class="fw-bold mb-1 text-navy mt-1">{{ stats.tongSach }}</h3>
            <div class="small fw-semibold text-navy" style="font-size: 12px;">
              <i class="bi bi-journal-check me-1"></i>Tổng bản sách
            </div>
          </div>
          <div class="rounded-3 bg-amber-soft text-amber d-flex align-items-center justify-content-center" style="width: 52px; height: 52px;">
            <i class="bi bi-book-fill fs-3"></i>
          </div>
        </div>
      </div>

      <div class="col-12 col-sm-6 col-xl-3">
        <div class="bv-card p-4 h-100 d-flex align-items-center justify-content-between">
          <div>
            <span class="text-muted fw-bold text-uppercase" style="font-size: 11px; letter-spacing: 0.05em;">Lượt Mượn (Kỳ Này)</span>
            <h3 class="fw-bold mb-1 text-navy mt-1">{{ stats.soLuotMuon }}</h3>
            <div class="small fw-semibold text-amber" style="font-size: 12px;">
              <i class="bi bi-arrow-repeat me-1"></i>Phiếu lưu hành
            </div>
          </div>
          <div class="rounded-3 bg-amber-soft text-amber d-flex align-items-center justify-content-center" style="width: 52px; height: 52px;">
            <i class="bi bi-bookmark-star-fill fs-3"></i>
          </div>
        </div>
      </div>

      <div class="col-12 col-sm-6 col-xl-3">
        <div class="bv-card p-4 h-100 bg-navy text-white border-0 d-flex align-items-center justify-content-between">
          <div>
            <span class="text-white-50 fw-bold text-uppercase" style="font-size: 11px; letter-spacing: 0.05em;">Doanh Thu Phạt Trễ</span>
            <h3 class="fw-bold mb-1 text-white mt-1">{{ formatCurrency(stats.tongDoanhThu) }}</h3>
            <div class="small fw-medium" style="font-size: 12px; color: #FCD34D;">
              <i class="bi bi-shield-check me-1"></i>Đã thu hồi
            </div>
          </div>
          <div class="rounded-3 bg-white bg-opacity-10 text-warning d-flex align-items-center justify-content-center" style="width: 52px; height: 52px;">
            <i class="bi bi-cash-stack fs-3"></i>
          </div>
        </div>
      </div>
    </div>

    <!-- Charts & Top Books -->
    <div class="row g-4" v-if="!isLoading">
      <div class="col-12 col-xl-7">
        <div class="bv-card h-100 overflow-hidden">
          <div class="bg-white border-bottom border-warm py-3 px-4 d-flex align-items-center gap-2">
            <i class="bi bi-bar-chart-line-fill text-amber fs-5"></i>
            <h6 class="font-serif fw-bold mb-0 text-navy">Biểu Đồ Lượt Mượn Theo Ngày</h6>
          </div>
          <div class="p-4">
            <Bar v-if="chartData.labels?.length > 0" :data="chartData" :options="chartOptions" style="max-height: 280px;" />
            <div v-else class="text-center text-muted py-5 my-3 border border-warm rounded-3 bg-ivory">
              <i class="bi bi-calendar-x fs-1 d-block mb-2"></i>
              Không có dữ liệu mượn sách trong khoảng thời gian này.
            </div>
          </div>
        </div>
      </div>

      <div class="col-12 col-xl-5">
        <div class="bv-card h-100 overflow-hidden">
          <div class="bg-white border-bottom border-warm py-3 px-4 d-flex align-items-center justify-content-between">
            <div class="d-flex align-items-center gap-2">
              <i class="bi bi-trophy-fill text-amber fs-5"></i>
              <h6 class="font-serif fw-bold mb-0 text-navy">Top 5 Sách Mượn Nhiều Nhất</h6>
            </div>
            <router-link to="/admin/books" class="small fw-bold text-amber">
              Xem kho <i class="bi bi-arrow-right"></i>
            </router-link>
          </div>

          <div class="table-responsive">
            <table class="table table-hover align-middle mb-0">
              <thead class="bg-ivory text-muted border-bottom border-warm" style="font-size: 11px;">
                <tr>
                  <th scope="col" class="ps-4 py-2.5">HẠNG</th>
                  <th scope="col" class="py-2.5">TÊN SÁCH</th>
                  <th scope="col" class="text-end pe-4 py-2.5">LƯỢT MƯỢN</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(sach, index) in stats.topSach" :key="sach._id">
                  <td class="ps-4 py-3">
                    <span
                      class="badge rounded-circle d-inline-flex align-items-center justify-content-center fw-bold"
                      :class="getRankBadgeClass(index)"
                      style="width: 28px; height: 28px;"
                    >
                      {{ index + 1 }}
                    </span>
                  </td>
                  <td class="py-3">
                    <div class="fw-bold text-navy text-truncate" style="max-width: 220px;">{{ sach.tenSach }}</div>
                    <span class="text-muted small">Tác giả: {{ sach.tacGia || 'N/A' }}</span>
                  </td>
                  <td class="text-end pe-4 py-3">
                    <span class="badge bg-ivory text-navy border border-warm px-3 py-1.5 fw-bold font-mono">
                      {{ sach.luotMuon }} lượt
                    </span>
                  </td>
                </tr>
                <tr v-if="!stats.topSach || stats.topSach.length === 0">
                  <td colspan="3" class="text-center text-muted py-5">Chưa có dữ liệu thống kê top sách.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="isLoading" class="bv-card p-5 text-center my-2">
      <div class="spinner-border text-navy mx-auto mb-3" style="width: 2.5rem; height: 2.5rem;" role="status"></div>
      <h6 class="fw-semibold text-navy m-0">Đang tổng hợp dữ liệu thống kê...</h6>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import api from '../../services/api';
import { formatCurrency } from '../../utils/formatters';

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
const lastQuarter = new Date();
lastQuarter.setDate(today.getDate() - 90);

const filter = ref({
  fromDate: formatLocalDate(lastQuarter),
  toDate: formatLocalDate(today),
});

const chartData = ref({ labels: [], datasets: [] });
const chartOptions = ref({
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { display: false } },
  scales: {
    y: { beginAtZero: true, ticks: { stepSize: 1, color: '#64748B' }, grid: { color: '#F3EFE6' } },
    x: { ticks: { color: '#64748B' }, grid: { display: false } },
  },
});

const getRankBadgeClass = (index) => {
  if (index === 0) return 'bg-amber text-white';
  if (index === 1) return 'bg-navy text-white';
  if (index === 2) return 'bg-secondary text-white';
  return 'bg-ivory text-navy border border-warm';
};

const resetFilter = () => {
  const now = new Date();
  const past = new Date();
  past.setDate(now.getDate() - 90);
  filter.value = { fromDate: formatLocalDate(past), toDate: formatLocalDate(now) };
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
    const responseData = response.data?.success ? response.data.data : response.data?.data || response.data;

    stats.value = {
      tongDocGia: responseData?.tongDocGia || 0,
      tongSach: responseData?.tongSach || 0,
      soLuotMuon: responseData?.soLuotMuon || 0,
      tongDoanhThu: responseData?.tongDoanhThu || 0,
      topSach: responseData?.topSach || [],
      chartData: responseData?.chartData || [],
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
      stats.value.chartData.forEach((item) => {
        dataMap[item._id] = item.count;
      });

      if (startDate <= endDate) {
        for (let d = new Date(startDate); d <= endDate && allDates.length < 366; d.setDate(d.getDate() + 1)) {
          allDates.push(formatLocalDate(d));
        }
      }

      chartData.value = {
        labels: allDates,
        datasets: [
          {
            label: 'Số lượt mượn',
            backgroundColor: '#1E3A5F',
            hoverBackgroundColor: '#C86D3B',
            borderRadius: 4,
            data: allDates.map((date) => dataMap[date] || 0),
          },
        ],
      };
    } else {
      chartData.value = { labels: [], datasets: [] };
    }
  } catch (error) {
    stats.value = { tongDocGia: 0, tongSach: 0, soLuotMuon: 0, tongDoanhThu: 0, topSach: [], chartData: [] };
  } finally {
    isLoading.value = false;
  }
};

onMounted(fetchStats);
</script>
