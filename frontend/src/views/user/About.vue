<template>
  <div class="about-page position-relative overflow-hidden">
    <!-- Bg blobs -->
    <div class="position-absolute rounded-circle" style="width:220px;height:220px;background:rgba(200,109,59,0.07);filter:blur(70px);right:8%;top:15%;pointer-events:none;z-index:0;"></div>
    <div class="position-absolute rounded-circle" style="width:300px;height:300px;background:rgba(30,58,95,0.06);filter:blur(90px);left:5%;bottom:10%;pointer-events:none;z-index:0;"></div>

    <div class="container py-4 position-relative" style="z-index:1;">
      <!-- Title -->
      <div class="text-center mb-5">
        <h1 class="display-5 fw-black font-serif text-navy mb-2">
          Về <span class="text-amber">BookVault</span>
        </h1>
        <p class="text-muted mx-auto" style="max-width:500px;font-size:15px;">
          Thư viện số tiên phong, nơi mọi tri thức đều có thể chạm tới.
        </p>
        <div class="mx-auto mt-3 rounded-pill bg-amber" style="width:60px;height:4px;"></div>
      </div>

      <!-- Mission & Vision -->
      <div class="row g-4 mb-5">
        <div class="col-md-6">
          <div class="about-card h-100 p-5 rounded-4 shadow-sm bg-white hover-lift position-relative overflow-hidden">
            <div class="card-blob bg-amber-subtle"></div>
            <div class="d-flex align-items-center mb-4 position-relative z-1">
              <div class="icon-box rounded-3 me-3 bg-amber text-white shadow-sm">
                <i class="bi bi-compass-fill fs-3"></i>
              </div>
              <h3 class="fw-bold mb-0 text-navy font-serif">Sứ Mệnh</h3>
            </div>
            <p class="text-muted lh-lg mb-0 position-relative z-1" style="text-align:justify;font-size:15px;">
              BookVault được thành lập với mục tiêu mang tri thức đến gần hơn với mọi người. Chúng tôi tin rằng mỗi cuốn sách là một cánh cửa mở ra thế giới mới, và việc tiếp cận những cánh cửa này cần phải dễ dàng, thuận tiện cho tất cả độc giả.
            </p>
          </div>
        </div>
        <div class="col-md-6">
          <div class="about-card h-100 p-5 rounded-4 shadow-sm bg-white hover-lift position-relative overflow-hidden">
            <div class="card-blob bg-navy-subtle"></div>
            <div class="d-flex align-items-center mb-4 position-relative z-1">
              <div class="icon-box rounded-3 me-3 bg-navy text-white shadow-sm">
                <i class="bi bi-eye-fill fs-3"></i>
              </div>
              <h3 class="fw-bold mb-0 text-navy font-serif">Tầm Nhìn</h3>
            </div>
            <p class="text-muted lh-lg mb-0 position-relative z-1" style="text-align:justify;font-size:15px;">
              Trở thành nền tảng thư viện số hàng đầu Việt Nam — kiến tạo hệ sinh thái học tập hiện đại, kết nối cộng đồng yêu sách, nuôi dưỡng tinh thần tự học và sáng tạo suốt đời.
            </p>
          </div>
        </div>
      </div>

      <!-- Core Values -->
      <div class="mb-5">
        <div class="text-center mb-5">
          <h2 class="fw-bold font-serif text-navy">Giá Trị Cốt Lõi</h2>
          <div class="mx-auto mt-2 rounded-pill bg-amber" style="width:50px;height:3px;"></div>
        </div>
        <div class="row g-4">
          <div class="col-lg-4">
            <div class="value-card h-100 p-4 rounded-4 bg-white border border-warm shadow-sm text-center hover-lift">
              <div class="icon-lg rounded-circle bg-amber-subtle text-amber mx-auto mb-4">
                <i class="bi bi-journal-bookmark-fill fs-2"></i>
              </div>
              <h4 class="fw-bold text-navy mb-2">Đa Dạng & Chất Lượng</h4>
              <p class="text-muted small mb-0">Bộ sưu tập sách phong phú, từ sách kỹ năng đến văn học, khoa học và nghệ thuật.</p>
            </div>
          </div>
          <div class="col-lg-4">
            <div class="value-card h-100 p-4 rounded-4 bg-white border border-warm shadow-sm text-center hover-lift">
              <div class="icon-lg rounded-circle bg-navy-subtle text-navy mx-auto mb-4">
                <i class="bi bi-lightning-charge-fill fs-2"></i>
              </div>
              <h4 class="fw-bold text-navy mb-2">Tối Ưu & Nhanh Chóng</h4>
              <p class="text-muted small mb-0">Hệ thống mượn — trả — gia hạn được thiết kế tối giản, xử lý nhanh và trực quan.</p>
            </div>
          </div>
          <div class="col-lg-4">
            <div class="value-card h-100 p-4 rounded-4 bg-white border border-warm shadow-sm text-center hover-lift">
              <div class="icon-lg rounded-circle mx-auto mb-4" style="background:rgba(22,163,74,.1);color:#16a34a;">
                <i class="bi bi-people-fill fs-2"></i>
              </div>
              <h4 class="fw-bold text-navy mb-2">Văn Minh & Kết Nối</h4>
              <p class="text-muted small mb-0">Xây dựng cộng đồng độc giả văn minh, chia sẻ tri thức và phát triển cùng nhau.</p>
            </div>
          </div>
        </div>
      </div>

      <!-- CTA Commitment -->
      <div class="cta-card p-5 rounded-4 shadow-sm text-center position-relative overflow-hidden hover-lift">
        <div class="position-absolute top-0 start-0 w-100 rounded-top" style="height:4px;background:#C86D3B;"></div>
        <div class="position-relative z-1 mx-auto" style="max-width:650px;">
          <i class="bi bi-patch-check-fill text-amber display-5 mb-3 d-block"></i>
          <h3 class="fw-bold font-serif text-navy mb-3">Cam Kết Của BookVault</h3>
          <p class="text-muted lh-lg mb-4" style="font-size:15px;">
            Chúng tôi cam kết không ngừng đổi mới công nghệ, nâng cao chất lượng dịch vụ và cập nhật tài nguyên tri thức phong phú nhất để đồng hành cùng bạn trên hành trình chinh phục tri thức.
          </p>
          <router-link to="/books" class="btn btn-navy rounded-pill px-5 py-3 fw-bold shadow-sm d-inline-flex align-items-center gap-2">
            <i class="bi bi-journals"></i> Khám Phá Tủ Sách Ngay
          </router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.text-navy { color: #1E3A5F !important; }
.text-amber { color: #C86D3B !important; }
.bg-amber { background-color: #C86D3B !important; }
.bg-navy { background-color: #1E3A5F !important; }
.bg-amber-subtle { background-color: rgba(200,109,59,0.1) !important; }
.bg-navy-subtle { background-color: rgba(30,58,95,0.1) !important; }
.border-warm { border-color: #E8E3D9 !important; }
.font-serif { font-family: 'Lora', Georgia, serif !important; }
.btn-navy { background-color: #1E3A5F; border: none; color: #fff; transition: all .2s; }
.btn-navy:hover { background-color: #142844; color: #fff; }
.fw-black { font-weight: 900; }

.icon-box { width: 54px; height: 54px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.icon-lg { width: 76px; height: 76px; display: flex; align-items: center; justify-content: center; }

.about-card, .value-card, .cta-card {
  border: 1px solid #E8E3D9;
  transition: all .3s cubic-bezier(.16,1,.3,1);
}
.about-card:hover, .value-card:hover, .cta-card:hover {
  transform: translateY(-6px);
  box-shadow: 0 20px 40px rgba(0,0,0,.07) !important;
  border-color: rgba(200,109,59,.2) !important;
}
.card-blob {
  position: absolute; width: 160px; height: 160px;
  border-radius: 50%; filter: blur(50px);
  top: -80px; right: -80px; z-index: 0; pointer-events: none;
}
.cta-card { background-color: #fff; }
.hover-lift { transition: all .3s cubic-bezier(.16,1,.3,1); }
</style>
