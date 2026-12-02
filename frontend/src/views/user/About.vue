<template>
  <div class="about-page py-2 text-start">
    <!-- Editorial Banner -->
    <section class="bv-card p-4 p-lg-5 mb-5 bg-navy text-white border-0 overflow-hidden position-relative">
      <div class="row align-items-center g-4">
        <div class="col-lg-8">
          <span class="badge bg-amber text-white rounded-pill px-3 py-1.5 mb-3 fw-bold" style="font-size: 11px;">
            VỀ HỆ THỐNG BOOKVAULT
          </span>
          <h1 class="display-5 font-serif fw-bold mb-3">
            Số Hóa Quy Trình Thư Viện Hiện Đại
          </h1>
          <p class="text-white-50 mb-0" style="font-size: 15px; line-height: 1.75; max-width: 640px;">
            BookVault được xây dựng nhằm kết nối bạn đọc với kho tài liệu học thuật và văn học một cách minh bạch, chủ động và tối ưu hóa nghiệp vụ cho đội ngũ thủ thư.
          </p>
        </div>
        <div class="col-lg-4">
          <div class="p-4 rounded-4 bg-white bg-opacity-10 border border-white border-opacity-10">
            <div class="d-flex justify-content-between py-2 border-bottom border-white border-opacity-10 small">
              <span class="text-white-50">Kiến trúc</span>
              <span class="fw-bold">MEVN Stack</span>
            </div>
            <div class="d-flex justify-content-between py-2 border-bottom border-white border-opacity-10 small">
              <span class="text-white-50">Xác thực</span>
              <span class="fw-bold">JWT & Bcrypt</span>
            </div>
            <div class="d-flex justify-content-between pt-2 small">
              <span class="text-white-50">Đánh giá độc giả</span>
              <span class="fw-bold text-warning">Điểm Uy Tín</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Mission & Vision Split -->
    <section class="row g-4 mb-5">
      <div class="col-md-6">
        <div class="bv-card p-4 p-lg-5 h-100">
          <div class="d-flex align-items-center gap-3 mb-3">
            <div class="rounded-3 bg-amber-soft text-amber d-flex align-items-center justify-content-center" style="width: 46px; height: 46px;">
              <i class="bi bi-compass-fill fs-4"></i>
            </div>
            <h4 class="font-serif fw-bold text-navy mb-0">Sứ Mệnh</h4>
          </div>
          <p class="text-muted mb-0" style="line-height: 1.8; font-size: 15px;">
            Đơn giản hóa việc tiếp cận nguồn tri thức thông qua công cụ tra cứu tức thời, đặt giữ sách trực tuyến và quản lý minh bạch toàn bộ vòng đời phiếu mượn.
          </p>
        </div>
      </div>
      <div class="col-md-6">
        <div class="bv-card p-4 p-lg-5 h-100">
          <div class="d-flex align-items-center gap-3 mb-3">
            <div class="rounded-3 bg-navy-soft text-navy d-flex align-items-center justify-content-center" style="width: 46px; height: 46px;">
              <i class="bi bi-eye-fill fs-4"></i>
            </div>
            <h4 class="font-serif fw-bold text-navy mb-0">Tầm Nhìn</h4>
          </div>
          <p class="text-muted mb-0" style="line-height: 1.8; font-size: 15px;">
            Xây dựng môi trường thư viện số đáng tin cậy, kết hợp cơ chế Điểm uy tín tự động để hình thành văn hóa đọc và sử dụng tài liệu có trách nhiệm.
          </p>
        </div>
      </div>
    </section>

    <!-- Core Values -->
    <section class="bv-card p-4 p-lg-5 mb-5">
      <div class="mb-4 pb-2 border-bottom border-warm">
        <span class="text-amber fw-bold text-uppercase" style="font-size: 11px; letter-spacing: 0.1em;">Nguyên tắc vận hành</span>
        <h3 class="font-serif fw-bold text-navy mb-0 mt-1">Giá Trị Cốt Lõi</h3>
      </div>
      <div class="row g-4">
        <div class="col-md-4">
          <h6 class="fw-bold text-navy d-flex align-items-center gap-2 mb-2">
            <i class="bi bi-journal-bookmark-fill text-amber"></i> Dữ Liệu Tập Trung
          </h6>
          <p class="text-muted small mb-0">
            Đồng bộ tồn kho sách, thông tin nhà xuất bản và lịch sử giao dịch theo thời gian thực.
          </p>
        </div>
        <div class="col-md-4">
          <h6 class="fw-bold text-navy d-flex align-items-center gap-2 mb-2">
            <i class="bi bi-lightning-charge-fill text-amber"></i> Tự Động Hóa Nghiệp Vụ
          </h6>
          <p class="text-muted small mb-0">
            Tự động tính hạn trả, kiểm tra điều kiện mượn, xét duyệt gia hạn và tính phí trễ hạn.
          </p>
        </div>
        <div class="col-md-4">
          <h6 class="fw-bold text-navy d-flex align-items-center gap-2 mb-2">
            <i class="bi bi-shield-check text-amber"></i> Minh Bạch & Công Bằng
          </h6>
          <p class="text-muted small mb-0">
            Thang điểm uy tín phản ánh chính xác lịch sử hoàn trả tài liệu của từng độc giả.
          </p>
        </div>
      </div>
    </section>

    <!-- CTA -->
    <section class="text-center py-4">
      <h4 class="font-serif fw-bold text-navy mb-3">Sẵn sàng khám phá kho sách của chúng tôi?</h4>
      <router-link to="/books" class="btn btn-navy rounded-pill px-5 py-2.5 fw-bold d-inline-flex align-items-center gap-2">
        <i class="bi bi-journals"></i> Mở Tủ Sách Ngay
      </router-link>
    </section>
  </div>
</template>
