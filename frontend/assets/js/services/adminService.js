// Admin Service - SOLID: Single Responsibility
// KISS: Simple admin operations

(function() {
  'use strict';
  
  // Prevent redeclaration
  if (typeof window.AdminService !== 'undefined') {
    return;
  }

class AdminService {
  constructor(apiClient) {
    this.api = apiClient;
  }

  async getDashboardStats() {
    const result = await this.api.get('/admin/dashboard/stats');
    return result.data || result;
  }

  async getAllUsers(filters = {}) {
    const result = await this.api.post('/admin/users', filters);
    return result.data || result;
  }

  async getUserById(userId) {
    const result = await this.api.get(`/admin/users/${userId}`);
    return result.data || result;
  }

  async updateUserRole(userId, role) {
    const result = await this.api.put(`/admin/users/${userId}/role`, { role });
    return result.data || result;
  }

  async deleteUser(userId) {
    const result = await this.api.delete(`/admin/users/${userId}`);
    return result.data || result;
  }

  async createAdmin(userData) {
    const result = await this.api.post('/admin/create-admin', userData);
    return result.data || result;
  }
}

  // Export class
  window.AdminService = AdminService;

// Initialize service - apiClient should be available since scripts load sequentially
var adminService;
  function initAdminService() {
    if (typeof apiClient !== 'undefined' && !adminService) {
      adminService = new AdminService(apiClient);
      console.log('✅ AdminService initialized');
    } else if (typeof apiClient === 'undefined') {
      setTimeout(initAdminService, 50);
    }
  }
  initAdminService();
})();

