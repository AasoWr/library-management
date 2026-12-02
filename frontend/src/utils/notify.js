import Swal from 'sweetalert2';

const Toast = Swal.mixin({
  toast: true,
  position: 'top-end',
  showConfirmButton: false,
  timer: 2500,
  timerProgressBar: false,
  customClass: {
    popup: 'custom-toast-popup border rounded-3 shadow-sm',
    title: 'custom-toast-title fw-bold mb-0',
  },
  didOpen: (popup) => {
    popup.addEventListener('mouseenter', Swal.stopTimer);
    popup.addEventListener('mouseleave', Swal.resumeTimer);
  },
});

export const notify = {
  toastSuccess(message, title = '') {
    return Toast.fire({
      icon: 'success',
      title: title || message,
      text: title ? message : '',
      iconColor: '#1E3A5F',
    });
  },

  toastError(message, title = '') {
    return Toast.fire({
      icon: 'error',
      title: title || message,
      text: title ? message : '',
      iconColor: '#dc2626',
    });
  },

  toastInfo(message, title = 'Thông báo') {
    return Toast.fire({
      icon: 'info',
      title,
      text: message,
      iconColor: '#1E3A5F',
    });
  },

  toastWarning(message, title = 'Lưu ý') {
    return Toast.fire({
      icon: 'warning',
      title,
      text: message,
      iconColor: '#C86D3B',
    });
  },

  async confirm({
    title = 'Xác nhận hành động?',
    text = 'Bạn có chắc chắn muốn thực hiện thao tác này không?',
    confirmText = 'Xác nhận',
    cancelText = 'Hủy bỏ',
    icon = null,
    confirmButtonColor = '#1E3A5F',
  } = {}) {
    const result = await Swal.fire({
      title,
      html: `<div class="text-secondary fs-6 mt-2">${text}</div>`,
      icon,
      showCancelButton: true,
      confirmButtonText: confirmText,
      cancelButtonText: cancelText,
      confirmButtonColor,
      cancelButtonColor: '#64748b',
      reverseButtons: true,
      customClass: {
        popup: 'p-4 rounded-4 shadow-lg border border-warm',
        title: 'fw-bold text-navy fs-5 mt-2',
        confirmButton: 'btn btn-navy rounded-pill px-4 py-2 fw-semibold shadow-sm mx-1',
        cancelButton: 'btn btn-slate rounded-pill px-4 py-2 fw-semibold mx-1',
      },
      buttonsStyling: false,
    });
    return result.isConfirmed;
  },

  async borrowSuccess(bookTitle, hanTraStr) {
    return Swal.fire({
      title: 'Gửi Yêu Cầu Mượn Thành Công!',
      html: `
        <div class="text-start mt-2" style="font-size: 14px; color: #475569; line-height: 1.7;">
          <p class="mb-2">Yêu cầu mượn sách <strong>${bookTitle || ''}</strong> đã được ghi nhận và đang chờ xét duyệt.</p>
          ${hanTraStr ? `<p class="mb-0 text-amber fw-semibold">Thời hạn mượn: ${hanTraStr}</p>` : ''}
        </div>
      `,
      confirmButtonText: 'Đã Hiểu',
      customClass: {
        popup: 'p-4 rounded-4 shadow-lg',
        title: 'fw-bold fs-5 text-navy mb-1',
        confirmButton: 'btn btn-navy rounded-pill px-4 py-2 fw-bold shadow-sm',
      },
      buttonsStyling: false,
    });
  },
};

export default notify;
