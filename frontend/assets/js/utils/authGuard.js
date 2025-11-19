/**
 * Authentication Guard Utility
 * Checks authentication and handles redirects/modals consistently
 */

(function() {
  'use strict';

  // Prevent redeclaration
  if (typeof window.AuthGuard !== 'undefined') {
    return;
  }

  class AuthGuard {
    /**
     * Check if user is authenticated
     * @returns {boolean}
     */
    isAuthenticated() {
      // Check token
      const token = Storage?.get ? Storage.get('token') : localStorage.getItem('token');
      if (!token) {
        return false;
      }

      // Check user data
      const user = Storage?.get ? Storage.get('user') : JSON.parse(localStorage.getItem('user') || 'null');
      if (!user) {
        return false;
      }

      return true;
    }

    /**
     * Check if user is admin
     * @returns {boolean}
     */
    isAdmin() {
      if (!this.isAuthenticated()) {
        return false;
      }

      const user = Storage?.get ? Storage.get('user') : JSON.parse(localStorage.getItem('user') || 'null');
      const userRole = Storage?.get ? Storage.get('userRole') : localStorage.getItem('userRole');
      
      return (user?.role === 'admin' || userRole === 'admin');
    }

    /**
     * Require authentication - blocks page if not authenticated
     * @param {string} returnPath - Path to return to after login
     * @param {boolean} showToast - Whether to show toast notification
     * @returns {boolean} - Returns true if authenticated, false if blocked
     */
    requireAuth(returnPath = null, showToast = true) {
      if (this.isAuthenticated()) {
        return true;
      }

      // Show toast notification
      if (showToast && window.toast) {
        window.toast.warning('Silakan login terlebih dahulu untuk mengakses halaman ini.');
      }

      // Store return path
      if (returnPath) {
        sessionStorage.setItem('returnPath', returnPath);
      } else {
        sessionStorage.setItem('returnPath', window.location.pathname + window.location.search);
      }

      // Try to open login modal
      this.openLoginModal();

      // Block page access
      return false;
    }

    /**
     * Require admin access - blocks page if not admin
     * @param {boolean} showToast - Whether to show toast notification
     * @returns {boolean} - Returns true if admin, false if blocked
     */
    requireAdmin(showToast = true) {
      if (!this.isAuthenticated()) {
        this.requireAuth(null, showToast);
        return false;
      }

      if (!this.isAdmin()) {
        if (showToast && window.toast) {
          window.toast.error('Akses ditolak. Hanya admin yang dapat mengakses halaman ini.');
        }
        this.openLoginModal();
        return false;
      }

      return true;
    }

    /**
     * Open login modal with multiple fallback strategies
     */
    openLoginModal() {
      // Strategy 1: Use modalComponent
      if (window.modalComponent && window.modalComponent.initialized && typeof window.modalComponent.open === 'function') {
        console.log('🔒 Opening login modal via modalComponent');
        window.modalComponent.open('login');
        return;
      }

      // Strategy 2: Use router redirectToLogin
      if (window.router && typeof window.router.redirectToLogin === 'function') {
        console.log('🔒 Opening login modal via router');
        const returnPath = sessionStorage.getItem('returnPath') || window.location.pathname + window.location.search;
        window.router.redirectToLogin(returnPath);
        return;
      }

      // Strategy 3: Use pageLoader
      if (window.pageLoader && typeof window.pageLoader.openLoginModal === 'function') {
        console.log('🔒 Opening login modal via pageLoader');
        window.pageLoader.openLoginModal();
        return;
      }

      // Strategy 4: Direct DOM manipulation
      const loginModal = document.getElementById('loginModal');
      if (loginModal) {
        console.log('🔒 Opening login modal via DOM');
        loginModal.classList.add('show');
        loginModal.style.display = 'flex';
        return;
      }

      // Strategy 5: Redirect to home and show modal
      console.log('🔒 Redirecting to home to show login modal');
      const returnPath = sessionStorage.getItem('returnPath') || window.location.pathname + window.location.search;
      sessionStorage.setItem('returnPath', returnPath);
      window.location.href = '/index.html?openLogin=true';
    }

    /**
     * Handle API error - checks if it's an auth error and handles it
     * @param {Error} error - API error
     * @param {string} returnPath - Path to return to after login
     * @returns {boolean} - Returns true if handled, false otherwise
     */
    handleAuthError(error, returnPath = null) {
      // Check if it's an authentication/authorization error
      if (error.status === 401 || error.status === 403) {
        // Clear invalid token/user data
        if (Storage?.remove) {
          Storage.remove('token');
          Storage.remove('user');
          Storage.remove('userRole');
          Storage.remove('isLoggedIn');
        } else {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          localStorage.removeItem('userRole');
          localStorage.removeItem('isLoggedIn');
        }

        // Show toast
        if (window.toast) {
          const message = error.status === 401 
            ? 'Sesi Anda telah berakhir. Silakan login kembali.'
            : 'Akses ditolak. Silakan login dengan akun yang sesuai.';
          window.toast.warning(message);
        }

        // Store return path
        if (returnPath) {
          sessionStorage.setItem('returnPath', returnPath);
        } else {
          sessionStorage.setItem('returnPath', window.location.pathname + window.location.search);
        }

        // Open login modal
        this.openLoginModal();

        return true; // Error handled
      }

      return false; // Not an auth error
    }
  }

  // Initialize singleton
  window.AuthGuard = AuthGuard;
  window.authGuard = new AuthGuard();
})();

