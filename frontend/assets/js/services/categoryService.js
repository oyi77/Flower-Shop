// Category Service - SOLID: Single Responsibility
// KISS: Simple category operations

(function() {
  'use strict';
  
  // Prevent redeclaration
  if (typeof window.CategoryService !== 'undefined') {
    return;
  }

class CategoryService {
  constructor(apiClient) {
    this.api = apiClient;
  }

  async getAll() {
    const result = await this.api.get('/categories');
    return result.data || result;
  }

  async getById(id) {
    const result = await this.api.get(`/categories/${id}`);
    return result.data || result;
  }

  async create(categoryData) {
    const result = await this.api.post('/categories', categoryData);
    return result.data || result;
  }

  async update(id, categoryData) {
    const result = await this.api.put(`/categories/${id}`, categoryData);
    return result.data || result;
  }

  async delete(id) {
    const result = await this.api.delete(`/categories/${id}`);
    return result.data || result;
  }
}

  // Export class
  window.CategoryService = CategoryService;

// Initialize service - apiClient should be available since scripts load sequentially
var categoryService;
  function initCategoryService() {
    if (typeof apiClient !== 'undefined' && !categoryService) {
      categoryService = new CategoryService(apiClient);
      console.log('✅ CategoryService initialized');
    } else if (typeof apiClient === 'undefined') {
      setTimeout(initCategoryService, 50);
    }
  }
  initCategoryService();
})();

