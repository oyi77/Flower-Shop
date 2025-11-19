// Order Service - SOLID: Single Responsibility
// KISS: Simple order operations

(function() {
  'use strict';
  
  // Prevent redeclaration
  if (typeof window.OrderService !== 'undefined') {
    return;
  }

class OrderService {
  constructor(apiClient) {
    this.api = apiClient;
  }

  async createOrder(orderData) {
    const result = await this.api.post('/orders', orderData);
    return result.data || result;
  }

  async getUserOrders() {
    const result = await this.api.get('/orders/my-orders');
    return result.data || result;
  }

  async getOrder(orderId) {
    const result = await this.api.get(`/orders/${orderId}`);
    return result.data || result;
  }

  async cancelOrder(orderId) {
    const result = await this.api.post(`/orders/${orderId}/cancel`);
    return result.data || result;
  }

  async getAllOrders() {
    const result = await this.api.get('/orders/admin');
    return result.data || result;
  }

  async updateOrderStatus(orderId, status) {
    const result = await this.api.put(`/orders/${orderId}/status`, { status });
    return result.data || result;
  }
}

  // Export class
  window.OrderService = OrderService;

// Initialize service - apiClient should be available since scripts load sequentially
var orderService;
  function initOrderService() {
    if (typeof apiClient !== 'undefined' && !orderService) {
      orderService = new OrderService(apiClient);
      console.log('✅ OrderService initialized');
    } else if (typeof apiClient === 'undefined') {
      setTimeout(initOrderService, 50);
    }
  }
  initOrderService();
})();

