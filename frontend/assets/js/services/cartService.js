// Cart Service - SOLID: Single Responsibility
// KISS: Simple cart operations

(function() {
  'use strict';
  
  // Prevent redeclaration
  if (typeof window.CartService !== 'undefined') {
    return;
  }

class CartService {
  constructor(apiClient) {
    this.api = apiClient;
  }

  async getCart() {
    const result = await this.api.get('/cart');
    return result.data || result;
  }

  async addToCart(productId, quantity) {
    const result = await this.api.post('/cart', {
      product_id: productId,
      quantity,
    });
    return result.data || result;
  }

  async updateCartItem(cartItemId, quantity) {
    const result = await this.api.put(`/cart/update/${cartItemId}`, {
      quantity,
    });
    return result.data || result;
  }

  async removeFromCart(cartItemId) {
    const result = await this.api.delete(`/cart/remove/${cartItemId}`);
    return result.data || result;
  }

  async clearCart() {
    const result = await this.api.delete('/cart/clear');
    return result.data || result;
  }
}

  // Export class
  window.CartService = CartService;

// Initialize service - apiClient should be available since scripts load sequentially
var cartService;
  function initCartService() {
    // Get apiClient from window or global scope
    const client = window.apiClient || apiClient;
    
    if (typeof client !== 'undefined' && !cartService) {
      cartService = new CartService(client);
      // Expose globally for easy access
      window.cartService = cartService;
      console.log('✅ CartService initialized');
    } else if (typeof client === 'undefined') {
      setTimeout(initCartService, 50);
    }
  }
  initCartService();
})();

