<template>
  <footer class="bv-footer text-white pt-5 pb-4 mt-auto">
    <div class="container px-3 px-lg-4" style="max-width: 1240px;">
      <div class="row g-4 pb-4 border-bottom border-white border-opacity-10 text-start">
        <!-- Col 1: Brand -->
        <div class="col-12 col-md-5">
          <div class="d-flex align-items-center gap-2 mb-3">
            <div class="rounded-3 d-flex align-items-center justify-content-center" style="width: 36px; height: 36px; background-color: #C86D3B;">
              <i class="bi bi-journal-richtext text-white fs-5"></i>
            </div>
            <span class="font-serif fw-bold fs-5 text-white">BookVault</span>
          </div>
          <p class="small text-white-50 mb-0" style="max-width: 360px; line-height: 1.7;">
            Hệ thống thư viện số hiện đại hỗ trợ tra cứu đầu sách, đặt mượn trực tuyến, theo dõi hạn trả và gia hạn nhanh chóng.
          </p>
        </div>

        <!-- Col 2: Links -->
        <div class="col-6 col-md-3">
          <h6 class="fw-bold text-uppercase mb-3" style="font-size: 11px; letter-spacing: 0.1em; color: #F59E0B;">Khám Phá</h6>
          <ul class="list-unstyled d-flex flex-column gap-2 small mb-0">
            <li><router-link to="/books" class="text-white-50 footer-link">Danh mục tủ sách</router-link></li>
            <li><router-link to="/about" class="text-white-50 footer-link">Giới thiệu thư viện</router-link></li>
            <li><router-link to="/contact" class="text-white-50 footer-link">Liên hệ hỗ trợ</router-link></li>
          </ul>
        </div>

        <!-- Col 3: Info -->
        <div class="col-6 col-md-4">
          <h6 class="fw-bold text-uppercase mb-3" style="font-size: 11px; letter-spacing: 0.1em; color: #F59E0B;">Thông Tin Phục Vụ</h6>
          <ul class="list-unstyled d-flex flex-column gap-2 small text-white-50 mb-0">
            <li><i class="bi bi-geo-alt me-2 text-warning"></i>Khu II, Đường 3/2, Ninh Kiều, Cần Thơ</li>
            <li><i class="bi bi-clock me-2 text-warning"></i>Thứ 2 – Thứ 7: 07:30 – 17:30</li>
            <li><i class="bi bi-envelope me-2 text-warning"></i>hotro@bookvault.edu.vn</li>
          </ul>
        </div>
      </div>

      <div class="pt-3 d-flex flex-column flex-sm-row justify-content-between align-items-center gap-2 small text-white-50">
        <span>&copy; 2026 BookVault Library System. All rights reserved.</span>
        <span>Nền tảng Quản lý Mượn Trả Sách Trực Tuyến</span>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.bv-footer {
  background-color: #14253D !important;
  border-top: 3px solid #C86D3B;
}
.footer-link {
  transition: color 0.2s ease;
}
.footer-link:hover {
  color: #ffffff !important;
}
</style>
