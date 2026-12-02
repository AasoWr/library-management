<template>
  <div class="contact-page py-2 text-start">
    <div class="mb-4 pb-3 border-bottom border-warm">
      <span class="text-amber fw-bold text-uppercase" style="font-size: 11px; letter-spacing: 0.1em;">Kênh hỗ trợ độc giả</span>
      <h2 class="font-serif fw-bold text-navy mb-0 mt-1">Liên Hệ Thư Viện BookVault</h2>
    </div>

    <div class="row g-4 align-items-stretch">
      <!-- Left Contact Info Card -->
      <div class="col-lg-5">
        <div class="bv-card p-4 p-lg-5 bg-navy text-white border-0 h-100 d-flex flex-column justify-content-between">
          <div>
            <h4 class="font-serif fw-bold mb-3">Thông Tin Tiếp Nhận</h4>
            <p class="text-white-50 small mb-4" style="line-height: 1.7;">
              Mọi thắc mắc về thẻ thư viện, gia hạn mượn sách hoặc đóng phí phạt, vui lòng liên hệ trực tiếp hoặc gửi lời nhắn qua biểu mẫu.
            </p>

            <div class="d-flex flex-column gap-4">
              <div class="d-flex align-items-start gap-3">
                <div class="rounded-3 bg-amber text-white d-flex align-items-center justify-content-center flex-shrink-0" style="width: 42px; height: 42px;">
                  <i class="bi bi-geo-alt-fill fs-5"></i>
                </div>
                <div>
                  <div class="fw-bold small">Địa chỉ thư viện</div>
                  <div class="text-white-50 small">Khu II, Đường 3/2, Ninh Kiều, Cần Thơ</div>
                </div>
              </div>

              <div class="d-flex align-items-start gap-3">
                <div class="rounded-3 bg-amber text-white d-flex align-items-center justify-content-center flex-shrink-0" style="width: 42px; height: 42px;">
                  <i class="bi bi-envelope-fill fs-5"></i>
                </div>
                <div>
                  <div class="fw-bold small">Email hỗ trợ</div>
                  <div class="text-white-50 small">hotro@bookvault.edu.vn</div>
                </div>
              </div>

              <div class="d-flex align-items-start gap-3">
                <div class="rounded-3 bg-amber text-white d-flex align-items-center justify-content-center flex-shrink-0" style="width: 42px; height: 42px;">
                  <i class="bi bi-telephone-fill fs-5"></i>
                </div>
                <div>
                  <div class="fw-bold small">Điện thoại</div>
                  <div class="text-white-50 small">+84 (292) 3832 663</div>
                </div>
              </div>
            </div>
          </div>

          <div class="mt-4 pt-3 border-top border-white border-opacity-10 small text-white-50">
            <i class="bi bi-clock me-2 text-warning"></i>Giờ phục vụ: Thứ 2 – Thứ 7 (07:30 – 17:30)
          </div>
        </div>
      </div>

      <!-- Right Contact Form -->
      <div class="col-lg-7">
        <div class="bv-card p-4 p-lg-5 h-100">
          <h4 class="font-serif fw-bold text-navy mb-4">Gửi Lời Nhắn Phản Hồi</h4>
          <form @submit.prevent="submitForm" class="row g-3">
            <div class="col-md-6">
              <label class="form-label text-navy fw-semibold small">Họ và Tên <span class="text-danger">*</span></label>
              <input type="text" class="form-control bv-input rounded-3 py-2" v-model="form.name" placeholder="Nhập họ tên" required>
            </div>
            <div class="col-md-6">
              <label class="form-label text-navy fw-semibold small">Email <span class="text-danger">*</span></label>
              <input type="email" class="form-control bv-input rounded-3 py-2" v-model="form.email" placeholder="name@example.com" required>
            </div>
            <div class="col-12">
              <label class="form-label text-navy fw-semibold small">Tiêu Đề <span class="text-danger">*</span></label>
              <input type="text" class="form-control bv-input rounded-3 py-2" v-model="form.subject" placeholder="Chủ đề cần hỗ trợ" required>
            </div>
            <div class="col-12">
              <label class="form-label text-navy fw-semibold small">Nội Dung <span class="text-danger">*</span></label>
              <textarea class="form-control bv-input rounded-3" v-model="form.message" rows="5" placeholder="Nhập nội dung lời nhắn..." required></textarea>
            </div>
            <div class="col-12 mt-3 text-end">
              <button type="submit" class="btn btn-navy rounded-pill px-5 py-2.5 fw-bold d-inline-flex align-items-center gap-2">
                <i class="bi bi-send-fill"></i> Gửi Tin Nhắn
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import notify from '../../utils/notify';

const form = ref({ name: '', email: '', subject: '', message: '' });

const submitForm = () => {
  notify.toastSuccess('Cảm ơn bạn đã liên hệ. Thư viện sẽ phản hồi sớm nhất!');
  form.value = { name: '', email: '', subject: '', message: '' };
};
</script>
