// Product Service - SOLID: Single Responsibility
// KISS: Simple product operations

(function() {
  'use strict';
  
  // Prevent redeclaration
  if (typeof window.ProductService !== 'undefined') {
    return;
  }

class ProductService {
  constructor(apiClient) {
    this.api = apiClient;
  }

  async getAll(params = {}) {
    // Build query string if params provided
    const queryString = Object.keys(params).length > 0
      ? '?' + new URLSearchParams(params).toString()
      : '';
    const endpoint = `/products${queryString}`;
    console.log('🌐 ProductService.getAll() calling:', endpoint);
    console.log('🌐 API Client baseURL:', this.api?.baseURL);
    try {
      const result = await this.api.get(endpoint);
      console.log('✅ ProductService.getAll() response:', result);
      
      // Handle different response formats:
      // 1. Direct array: [...]
      // 2. { data: [...] }
      // 3. { items: [...], pagination: {...} }
      // 4. { status: 'success', data: [...] }
      if (Array.isArray(result)) {
        return result;
      } else if (result && Array.isArray(result.data)) {
        return result.data;
      } else if (result && Array.isArray(result.items)) {
        return result.items;
      } else if (result && result.status === 'success' && Array.isArray(result.data)) {
        return result.data;
      }
      
      // Fallback: return result as-is (might be an object with items)
      return result;
    } catch (error) {
      console.error('❌ ProductService.getAll() error:', error);
      
      // If 404 or API not available, return empty array and let caller use fallback
      if (error.status === 404 || error.status === 0) {
        console.warn('⚠️ API endpoint not found (404) or network error, returning empty array');
        return [];
      }
      
      throw error;
    }
  }

  async getById(id) {
    const result = await this.api.get(`/products/${id}`);
    return result.data || result;
  }

  async getFeatured() {
    const result = await this.api.get('/products/featured');
    return result.data || result;
  }

  async create(productData) {
    return await this.api.post('/products', productData);
  }

  async update(id, productData) {
    return await this.api.put(`/products/${id}`, productData);
  }

  async delete(id) {
    return await this.api.delete(`/products/${id}`);
  }

  async addRelatedProduct(productId, relatedProductId) {
    return await this.api.post(`/products/${productId}/related`, {
      relatedProductId,
    });
  }

  async removeRelatedProduct(productId, relatedId) {
    return await this.api.delete(`/products/${productId}/related/${relatedId}`);
  }
}

  // Export class
  window.ProductService = ProductService;

// Initialize service - apiClient should be available since scripts load sequentially
var productService;
  function initProductService() {
    if (typeof apiClient !== 'undefined' && !productService) {
      productService = new ProductService(apiClient);
      // Expose globally for easy access
      window.productService = productService;
      console.log('✅ ProductService initialized');
    } else if (typeof apiClient === 'undefined') {
      setTimeout(initProductService, 50);
    }
  }
  initProductService();
})();

