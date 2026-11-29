<template>
  <div class="contact-page position-relative overflow-hidden py-3">
    <div class="container position-relative z-1">
      <!-- Title -->
      <div class="text-center mb-5">
        <h1 class="display-5 fw-black font-serif text-navy mb-2">
          Liên Hệ <span class="text-amber">BookVault</span>
        </h1>
        <p class="text-muted mx-auto" style="max-width:450px;font-size:15px;">Chúng tôi luôn sẵn sàng lắng nghe và hỗ trợ bạn.</p>
        <div class="mx-auto mt-3 rounded-pill bg-amber" style="width:50px;height:3px;"></div>
      </div>

      <!-- Contact Form -->
      <div class="row mb-5 justify-content-center">
        <div class="col-lg-8 col-xl-7">
          <div class="form-card p-4 p-md-5 rounded-4 shadow-sm bg-white border border-warm">
            <h3 class="fw-bold mb-4 text-navy font-serif">Gửi Lời Nhắn</h3>
            <form @submit.prevent="submitForm">
              <div class="row g-3">
                <div class="col-md-6">
                  <div class="form-floating">
                    <input type="text" class="form-control contact-input" id="nameInput" v-model="form.name" placeholder="Họ và Tên" required>
                    <label for="nameInput"><i class="bi bi-person me-2 text-amber"></i>Họ và Tên</label>
                  </div>
                </div>
                <div class="col-md-6">
                  <div class="form-floating">
                    <input type="email" class="form-control contact-input" id="emailInput" v-model="form.email" placeholder="Email" required>
                    <label for="emailInput"><i class="bi bi-envelope me-2 text-amber"></i>Email</label>
                  </div>
                </div>
                <div class="col-12">
                  <div class="form-floating">
                    <input type="text" class="form-control contact-input" id="subjectInput" v-model="form.subject" placeholder="Tiêu Đề" required>
                    <label for="subjectInput"><i class="bi bi-chat-square-text me-2 text-amber"></i>Tiêu Đề</label>
                  </div>
                </div>
                <div class="col-12">
                  <div class="form-floating">
                    <textarea class="form-control contact-input" id="msgInput" v-model="form.message" placeholder="Nội dung" style="height:120px;" required></textarea>
                    <label for="msgInput"><i class="bi bi-pencil me-2 text-amber"></i>Nội Dung Lời Nhắn...</label>
                  </div>
                </div>
                <div class="col-12 mt-2">
                  <button type="submit" class="btn btn-navy btn-lg w-100 fw-bold rounded-pill py-3 d-flex align-items-center justify-content-center gap-2">
                    <i class="bi bi-send-fill"></i> Gửi Tin Nhắn
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>

      <!-- Contact Info Cards -->
      <div class="row g-3 justify-content-center">
        <div class="col-md-4">
          <div class="contact-info-card d-flex align-items-center p-3 rounded-4 bg-white border border-warm shadow-sm hover-lift h-100">
            <div class="contact-icon-box bg-amber text-white rounded-3 me-3 shadow-sm">
              <i class="bi bi-geo-alt-fill fs-3"></i>
            </div>
            <div>
              <h6 class="fw-bold mb-1 text-navy">Địa Chỉ</h6>
              <span class="text-muted small">27 Nguyễn Thị Minh Khai, P. Đa Kao, Q.1, TP.HCM</span>
            </div>
          </div>
        </div>
        <div class="col-md-4">
          <div class="contact-info-card d-flex align-items-center p-3 rounded-4 bg-white border border-warm shadow-sm hover-lift h-100">
            <div class="contact-icon-box bg-amber text-white rounded-3 me-3 shadow-sm">
              <i class="bi bi-envelope-fill fs-3"></i>
            </div>
            <div>
              <h6 class="fw-bold mb-1 text-navy">Email</h6>
              <span class="text-muted small">support@bookvault.vn</span>
            </div>
          </div>
        </div>
        <div class="col-md-4">
          <div class="contact-info-card d-flex align-items-center p-3 rounded-4 bg-white border border-warm shadow-sm hover-lift h-100">
            <div class="contact-icon-box bg-amber text-white rounded-3 me-3 shadow-sm">
              <i class="bi bi-telephone-fill fs-3"></i>
            </div>
            <div>
              <h6 class="fw-bold mb-1 text-navy">Điện Thoại</h6>
              <span class="text-muted small">+84 (28) 3827 9900</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import Swal from 'sweetalert2';

const form = ref({ name: '', email: '', subject: '', message: '' });

const submitForm = () => {
    Swal.fire({
        icon: 'success',
        title: 'Đã gửi thành công!',
        text: 'Cảm ơn bạn đã liên hệ. Chúng tôi sẽ phản hồi trong vòng 24 giờ.',
        confirmButtonColor: '#1E3A5F',
        background: '#fff'
    });
    form.value = { name: '', email: '', subject: '', message: '' };
};
</script>

<style scoped>
.text-navy { color: #1E3A5F !important; }
.text-amber { color: #C86D3B !important; }
.bg-amber { background-color: #C86D3B !important; }
.font-serif { font-family: 'Lora', Georgia, serif !important; }
.border-warm { border-color: #E8E3D9 !important; }
.btn-navy { background-color: #1E3A5F; border: none; color: #fff; transition: all .2s; }
.btn-navy:hover { background-color: #142844; color: #fff; }
.fw-black { font-weight: 900; }

.contact-icon-box { width: 50px; height: 50px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.form-card { border: 1px solid #E8E3D9; }
.contact-info-card { transition: all .3s ease; border: 1px solid #E8E3D9 !important; }
.contact-info-card:hover { transform: translateY(-5px); box-shadow: 0 15px 30px rgba(0,0,0,.06) !important; border-color: rgba(200,109,59,.2) !important; }

.contact-input { background-color: #FAF8F4; border: 1px solid #E8E3D9; border-radius: .75rem; transition: all .3s ease; }
.contact-input:focus { background-color: #fff; border-color: #1E3A5F; box-shadow: 0 0 0 .25rem rgba(30,58,95,.12) !important; }
.form-floating > input.contact-input.form-control { height: 3rem; padding-top: 1.15rem; padding-bottom: .25rem; }
.form-floating label { color: #6c757d; padding-left: 1.25rem; }
.form-floating > .form-control { padding-left: 1.25rem; }
.hover-lift { transition: all .3s ease; }
.hover-lift:hover { transform: translateY(-5px); }
</style>
