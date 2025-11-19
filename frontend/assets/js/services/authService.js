// Authentication Service - SOLID: Single Responsibility
// KISS: Simple auth operations

(function() {
  'use strict';
  
  // Prevent redeclaration
  if (typeof window.AuthService !== 'undefined') {
    return;
  }

  class AuthService {
    constructor(apiClient) {
      this.api = apiClient;
    }

    async register(userData) {
      const response = await this.api.post('/auth/register', {
        nama: `${userData.firstName} ${userData.lastName}`,
        email: userData.email,
        password: userData.password,
      });
      return response;
    }

    async login(email, password) {
      const response = await this.api.post('/auth/login', {
        email,
        password,
      });
      
      if (response.data && response.data.token) {
        Storage.set('token', response.data.token);
        Storage.set('user', response.data.user);
        Storage.set('isLoggedIn', true);
        Storage.set('userRole', response.data.user.role || 'customer');
      }
      
      return response;
    }

    async adminLogin(email, password) {
      const response = await this.api.post('/auth/admin-login', {
        email,
        password,
      });
      
      if (response.data && response.data.token) {
        Storage.set('token', response.data.token);
        Storage.set('user', response.data.user);
        Storage.set('isLoggedIn', true);
        Storage.set('userRole', 'admin');
      }
      
      return response;
    }

    async logout() {
      try {
        await this.api.post('/auth/logout');
      } catch (error) {
        console.error('Logout error:', error);
      } finally {
        this.clearSession();
      }
    }

    clearSession() {
      Storage.remove('token');
      Storage.remove('user');
      Storage.remove('isLoggedIn');
      Storage.remove('userRole');
    }

    isAuthenticated() {
      return Storage.get('isLoggedIn') === true && Storage.get('token') !== null;
    }

    getCurrentUser() {
      return Storage.get('user');
    }

    getToken() {
      return Storage.get('token');
    }

    isAdmin() {
      return Storage.get('userRole') === 'admin';
    }
  }

  // Export class
  window.AuthService = AuthService;
  
  // Also assign to global scope for compatibility
  if (typeof globalThis !== 'undefined') {
    globalThis.AuthService = AuthService;
  }
  
  // Initialize service - apiClient should be available since scripts load sequentially
  var authService;
    function initAuthService() {
      // Get apiClient from window or global scope
      const client = window.apiClient || apiClient;
      
      if (typeof client !== 'undefined' && !authService) {
      authService = new AuthService(client);
        window.authService = authService; // Make globally accessible
        console.log('✅ AuthService initialized');
      } else if (typeof client === 'undefined') {
        setTimeout(initAuthService, 50);
      }
    }
    initAuthService();
  })();

