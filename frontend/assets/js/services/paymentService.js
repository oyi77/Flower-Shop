// Payment Service - SOLID: Single Responsibility
// KISS: Simple payment operations

(function() {
  'use strict';
  
  // Prevent redeclaration
  if (typeof window.PaymentService !== 'undefined') {
    return;
  }

class PaymentService {
  constructor(apiClient) {
    this.api = apiClient;
  }

  async initiatePayment(orderId) {
    const result = await this.api.post(`/payments/orders/${orderId}/pay`);
    return result.data || result;
  }

  async getPaymentStatus(orderId) {
    const result = await this.api.get(`/payments/orders/${orderId}/payment-status`);
    return result.data || result;
  }
}

  // Export class
  window.PaymentService = PaymentService;

// Initialize service - apiClient should be available since scripts load sequentially
var paymentService;
  function initPaymentService() {
    if (typeof apiClient !== 'undefined' && !paymentService) {
      paymentService = new PaymentService(apiClient);
      console.log('✅ PaymentService initialized');
    } else if (typeof apiClient === 'undefined') {
      setTimeout(initPaymentService, 50);
    }
  }
  initPaymentService();
})();

