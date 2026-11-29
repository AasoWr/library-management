import Swal from 'sweetalert2';

// Modern SweetAlert2 Custom Notification Helper
const Toast = Swal.mixin({
  toast: true,
  position: 'top-end',
  showConfirmButton: false,
  timer: 2500,
  timerProgressBar: false,
  customClass: {
    popup: 'custom-toast-popup border rounded-3 shadow-sm',
    title: 'custom-toast-title fw-bold text-slate-800 mb-0',
  },
  didOpen: (popup) => {
    popup.style.cssText += `
        padding: 8px 14px 8px 10px !important;
        min-width: 0 !important;
        width: auto !important;
        max-width: 320px !important;
        border-radius: 10px !important;
        box-shadow: 0 4px 20px rgba(0,0,0,0.08) !important;
        gap: 6px !important;
    `;
    const iconEl = popup.querySelector('.swal2-icon');
    if (iconEl) {
      iconEl.style.cssText += `
            width: 20px !important; height: 20px !important;
            min-width: 20px !important;
            margin: 0 !important;
            font-size: 10px !important;
            border-width: 2px !important;
        `;
    }
    const titleEl = popup.querySelector('.swal2-title');
    if (titleEl) {
      titleEl.style.cssText += `
            font-size: 13px !important;
            font-weight: 600 !important;
            color: #374151 !important;
            margin: 0 !important;
            padding: 0 !important;
            line-height: 1.3 !important;
        `;
    }
    popup.addEventListener('mouseenter', Swal.stopTimer);
    popup.addEventListener('mouseleave', Swal.resumeTimer);
  }
});

export const notify = {
  // 1. Toast Notification Methods
  toastSuccess(message, title = '') {
    return Toast.fire({
      icon: 'success',
      title: title || message,
      text: title ? message : '',
      iconColor: '#0d9488'
    });
  },

  toastError(message, title = '') {
    return Toast.fire({
      icon: 'error',
      title: title || message,
      text: title ? message : '',
      iconColor: '#ef4444'
    });
  },

  toastInfo(message, title = 'Thông báo') {
    return Toast.fire({
      icon: 'info',
      title: title,
      text: message,
      iconColor: '#3b82f6'
    });
  },

  toastWarning(message, title = 'Lưu ý') {
    return Toast.fire({
      icon: 'warning',
      title: title,
      text: message,
      iconColor: '#f59e0b'
    });
  },

  // 2. Custom Confirmation Modal
  async confirm({
    title = 'Xác nhận hành động?',
    text = 'Bạn có chắc chắn muốn thực hiện thao tác này không?',
    confirmText = 'Xác nhận',
    cancelText = 'Hủy bỏ',
    icon = null,
    confirmButtonColor = '#0d9488'
  } = {}) {
    const result = await Swal.fire({
      title,
      html: `<div class="text-slate-600 fs-6 mt-2">${text}</div>`,
      icon,
      showCancelButton: true,
      confirmButtonText: confirmText,
      cancelButtonText: cancelText,
      confirmButtonColor,
      cancelButtonColor: '#64748b',
      reverseButtons: true,
      customClass: {
        popup: 'custom-alert-popup p-4 rounded-4 shadow-xl border border-slate-100',
        title: 'custom-alert-title fw-bold text-slate-900 fs-5 mt-2',
        confirmButton: 'btn btn-teal rounded-pill px-4 py-2 fw-semibold shadow-sm mx-1',
        cancelButton: 'btn btn-slate rounded-pill px-4 py-2 fw-semibold shadow-xs mx-1'
      },
      buttonsStyling: false
    });
    return result.isConfirmed;
  },

  // 3. Special Modal: Book Borrow Requested
  async borrowSuccess(bookTitle, hanTraStr) {
    return Swal.fire({
      title: 'Gửi Yêu Cầu Mượn Thành Công!',
      html: `
        <div class="text-start mt-2" style="font-size: 14px; color: #475569; line-height: 1.7;">
          <p class="mb-2">Yêu cầu mượn sách <strong>${bookTitle || ''}</strong> đã được ghi nhận và đang chờ xét duyệt.</p>
          ${hanTraStr ? `<p class="mb-0 text-teal fw-semibold">Thời hạn mượn: ${hanTraStr}</p>` : ''}
        </div>
      `,
      confirmButtonText: 'Đã Hiểu',
      customClass: {
        popup: 'custom-alert-popup p-4 rounded-4 shadow-xl',
        title: 'fw-bold fs-5 text-dark mb-1',
        confirmButton: 'btn btn-teal rounded-pill px-4 py-2 fw-bold shadow-sm'
      },
      buttonsStyling: false
    });
  },

  // 4. Special Modal: Max borrow limit popup notice
  async maxLimitNotice(message = 'Bạn đã đạt số lượng sách tối đa được phép mượn!', title = 'Đạt Hạn Mức Mượn Sách Tối Đa') {
    return Swal.fire({
      icon: 'warning',
      title: `<div class="text-slate-800 fw-bold fs-5 mt-1">${title}</div>`,
      html: `
        <div class="p-3 bg-amber-50 rounded-3 text-start mt-2 border border-amber-200">
          <div class="d-flex align-items-center gap-2 mb-2">
            <i class="bi bi-exclamation-triangle-fill text-warning fs-5"></i>
            <span class="fw-bold text-amber-900" style="font-size: 14px;">Quy định Thư viện</span>
          </div>
          <div class="small text-slate-700 leading-relaxed">${message}</div>
          <div class="text-slate-500 mt-2 border-top border-amber-200/60 pt-2" style="font-size: 11px;">
            <i class="bi bi-lock-fill me-1 text-amber-600"></i>
            Nút tăng số lượng đã được tự động khóa để đảm bảo tuân thủ giới hạn.
          </div>
        </div>
      `,
      confirmButtonText: 'Đã Hiểu & Xác Nhận',
      customClass: {
        popup: 'custom-alert-popup p-4 rounded-4 shadow-xl border border-slate-100',
        confirmButton: 'btn btn-teal rounded-pill px-4 py-2 fw-bold shadow-sm'
      },
      buttonsStyling: false
    });
  },

  // 5. Special Modal: Fine alert
  async fineNotice(amount, reason = 'Quá hạn trả sách') {
    return Swal.fire({
      icon: 'warning',
      title: '<div class="text-warning-dark fw-bold">Thông Báo Phạt Vốn</div>',
      html: `
        <div class="p-3 bg-amber-50 rounded-3 text-start mt-2 border border-amber-200">
          <div class="d-flex align-items-center justify-content-between mb-2">
            <span class="text-slate-700 font-medium">Lý do:</span>
            <span class="badge bg-amber-100 text-amber-800 fw-bold px-2 py-1">${reason}</span>
          </div>
          <div class="d-flex align-items-center justify-content-between">
            <span class="text-slate-700 font-medium">Số tiền phạt:</span>
            <span class="fs-5 fw-extrabold text-danger">${Number(amount).toLocaleString('vi-VN')} đ</span>
          </div>
        </div>
      `,
      confirmButtonText: 'Thanh Toán Ngay',
      showCancelButton: true,
      cancelButtonText: 'Để Sau',
      customClass: {
        popup: 'custom-alert-popup p-4 rounded-4 shadow-xl',
        confirmButton: 'btn btn-warning text-dark fw-bold rounded-pill px-4 py-2 shadow-sm',
        cancelButton: 'btn btn-light border rounded-pill px-4 py-2'
      },
      buttonsStyling: false
    });
  }
};

export default notify;
