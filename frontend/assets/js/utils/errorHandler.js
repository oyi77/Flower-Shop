// Error Handler Utility - KISS: Simple error handling

// Prevent redeclaration if already loaded
if (typeof ErrorHandler === 'undefined') {
  var ErrorHandler = {
  handle(error, defaultMessage = 'Terjadi kesalahan') {
    let message = defaultMessage;

    if (error instanceof ApiError) {
      switch (error.status) {
        case 401:
          message = 'Sesi Anda telah berakhir. Silakan login kembali.';
          if (typeof authService !== 'undefined') {
            authService.clearSession();
          }
          break;
        case 403:
          message = 'Anda tidak memiliki izin untuk melakukan aksi ini.';
          break;
        case 404:
          message = 'Data tidak ditemukan.';
          break;
        case 409:
          message = error.message || 'Data sudah ada.';
          break;
        case 422:
          message = error.message || 'Data tidak valid.';
          break;
        case 500:
          message = 'Terjadi kesalahan pada server.';
          break;
        default:
          message = error.message || defaultMessage;
      }
    } else if (error.message) {
      message = error.message;
    }

    return message;
  },

  showAlert(message) {
    // Use toast notification if available
    if (window.toast && typeof window.toast.info === 'function') {
      window.toast.info(message);
    } else if (window.transitionManager && typeof window.transitionManager.showError === 'function') {
      window.transitionManager.showError(message);
    } else {
      console.warn('⚠️', message);
    }
  },

  showError(error, defaultMessage) {
    const message = this.handle(error, defaultMessage);
    // Use toast error notification if available
    if (window.toast && typeof window.toast.error === 'function') {
      window.toast.error(message);
    } else {
      this.showAlert(message);
    }
  }
};
}

