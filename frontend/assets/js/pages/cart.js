// Cart Page - Fully Integrated with Backend API
(function() {
  'use strict';

  function initCartPage() {
    // Check authentication FIRST - block page if not authenticated
    if (!window.authGuard || !window.authGuard.requireAuth('/cart.html', true)) {
      // Page blocked - show message and wait for login modal
      const cartItems = document.querySelector(".cart-items");
      const totalEl = document.getElementById("cartTotal");
      if (cartItems) {
        cartItems.innerHTML = '<p style="grid-column: 1 / -1; text-align: center; padding: 40px;">Silakan login untuk melihat keranjang Anda.</p>';
      }
      if (totalEl) totalEl.textContent = "Rp. 0";
      
      // Wait a bit for modal to load, then try to open it
      setTimeout(() => {
        if (window.authGuard) {
          window.authGuard.openLoginModal();
        }
      }, 500);
      return; // Block page execution
    }

    const cartItems = document.querySelector(".cart-items");
    const totalEl = document.getElementById("cartTotal");
    const finalTotalEl = document.getElementById("finalTotal");
    const checkoutBtn = document.querySelector(".btn-checkout");
    const notesTextarea = document.getElementById("orderNote");

    if (!cartItems) {
      console.error('❌ Cart items container not found');
      return;
    }

    // Show loading state
    cartItems.innerHTML = '<p style="grid-column: 1 / -1; text-align: center; padding: 40px;">Loading cart...</p>';

    let cartData = {
      items: [],
      total: 0
    };

    // Load cart from API
    async function loadCart() {
      // Double-check authentication (in case token was removed)
      if (!window.authGuard || !window.authGuard.isAuthenticated()) {
        cartItems.innerHTML = '<p style="grid-column: 1 / -1; text-align: center; padding: 40px;">Silakan login untuk melihat keranjang Anda.</p>';
        if (totalEl) totalEl.textContent = "Rp. 0";
        if (window.authGuard) {
          window.authGuard.requireAuth('/cart.html', true);
        }
        return;
      }

      try {
        // Wait for cartService to be available (check both global and window)
        const service = cartService || window.cartService;
        
        if (service && typeof service.getCart === 'function') {
          console.log('🛒 Loading cart from API...');
          const response = await service.getCart();
          
          // Handle response format: { data: { items: [], total: 0 } } or { items: [], total: 0 }
          if (response && response.data) {
            cartData = response.data;
          } else if (response && Array.isArray(response.items)) {
            cartData = response;
          } else if (Array.isArray(response)) {
            cartData = { items: response, total: 0 };
          }

          console.log('✅ Cart loaded:', cartData);
          renderCart();
        } else {
          // Wait for cartService with retry logic
          let attempts = 0;
          const maxAttempts = 20; // 10 seconds max wait
          
          const waitForCartService = setInterval(() => {
            attempts++;
            const service = cartService || window.cartService;
            
            if (service && typeof service.getCart === 'function') {
              clearInterval(waitForCartService);
              loadCart();
            } else if (attempts >= maxAttempts) {
              clearInterval(waitForCartService);
              console.warn('⚠️ CartService not available after waiting');
              cartItems.innerHTML = '<p style="grid-column: 1 / -1; text-align: center; padding: 40px;">Error loading cart. Please refresh.</p>';
              if (window.toast) {
                window.toast.error('CartService tidak tersedia. Silakan refresh halaman.');
              }
            }
          }, 500);
        }
      } catch (error) {
        console.error('❌ Error loading cart:', error);
        
        // Handle auth errors (401, 403)
        if (window.authGuard && window.authGuard.handleAuthError(error, '/cart.html')) {
          // Auth error handled - show message
          cartItems.innerHTML = '<p style="grid-column: 1 / -1; text-align: center; padding: 40px;">Silakan login untuk melihat keranjang Anda.</p>';
          if (totalEl) totalEl.textContent = "Rp. 0";
          return;
        }
        
        // Other errors
        cartItems.innerHTML = '<p style="grid-column: 1 / -1; text-align: center; padding: 40px;">Error loading cart. Please try again.</p>';
        if (window.toast) {
          window.toast.error(error.message || 'Gagal memuat keranjang. Silakan coba lagi.');
        }
        if (totalEl) totalEl.textContent = "Rp. 0";
      }
    }

    function renderCart() {
      if (!cartItems) return;

      cartItems.innerHTML = "";
      let total = 0;

      if (!cartData.items || cartData.items.length === 0) {
        cartItems.innerHTML = `
          <div class="empty-cart">
            <i class="fa-solid fa-cart-shopping"></i>
            <p>Keranjang kamu masih kosong 🌸</p>
            <a href="/">Mulai Belanja</a>
          </div>
        `;
        if (totalEl) totalEl.textContent = "Rp. 0";
        if (finalTotalEl) finalTotalEl.textContent = "Rp. 35.000";
        return;
      }

      cartData.items.forEach(item => {
        // Handle both API format and fallback format
        // API format: { id, quantity, product_id, product_name, price, image_url, subtotal }
        // Or nested: { id, quantity, product: { id, name, price, image_url } }
        const productName = item.product_name || item.product?.name || item.product?.nama || item.name || 'Product';
        const productPrice = item.price || item.product?.price || item.product?.harga || 0;
        const productImage = item.image_url || item.product?.image_url || item.product?.gambar || item.img || '';
        const quantity = item.quantity || 1;
        const cartItemId = item.id || item.cart_item_id;
        const productId = item.product_id || item.product?.id || item.id;

        const subtotal = Number(productPrice) * quantity;
        total += subtotal;

        const div = document.createElement("div");
        div.className = "cart-item";
        div.dataset.cartItemId = cartItemId;
        div.dataset.productId = productId;
        div.innerHTML = `
          <div class="cart-left">
            <a href="product-detail.html?id=${productId}">
              <img src="${productImage}" alt="${productName}" onerror="this.onerror=null; this.src='data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'300\' height=\'300\'%3E%3Crect width=\'300\' height=\'300\' fill=\'%23f0f0f0\'/%3E%3Ctext x=\'50%25\' y=\'50%25\' text-anchor=\'middle\' dy=\'.3em\' fill=\'%23999\' font-family=\'sans-serif\' font-size=\'14\'%3ENo Image%3C/text%3E%3C/svg%3E'">
            </a>
            <div class="cart-info">
              <b>${productName}</b>
              <p>Price: Rp. ${Number(productPrice).toLocaleString("id-ID")}</p>
            </div>
          </div>
          <div class="cart-right">
            <div class="qty-control">
              <button class="minus" data-cart-item-id="${cartItemId}">-</button>
              <span>${quantity}</span>
              <button class="plus" data-cart-item-id="${cartItemId}">+</button>
            </div>
            <b>Rp. ${subtotal.toLocaleString("id-ID")}</b>
          </div>`;
        cartItems.appendChild(div);
      });

      // Update totals
      const deliveryFee = 25000;
      const handlingFee = 10000;
      const subtotal = cartData.total > 0 ? cartData.total : total;
      const finalTotal = subtotal + deliveryFee + handlingFee;
      
      if (totalEl) totalEl.textContent = `Rp. ${subtotal.toLocaleString("id-ID")}`;
      if (finalTotalEl) finalTotalEl.textContent = `Rp. ${finalTotal.toLocaleString("id-ID")}`;
    }

    // Handle quantity updates
    document.addEventListener("click", async (e) => {
      const cartItemId = e.target.dataset?.cartItemId;
      if (!cartItemId) return;

      if (e.target.classList.contains("plus")) {
        e.preventDefault();
        e.stopPropagation();
        
        const item = cartData.items.find(i => (i.id || i.cart_item_id) == cartItemId);
        if (!item) return;

        const newQuantity = (item.quantity || 1) + 1;

        try {
          const service = cartService || window.cartService;
          if (service && typeof service.updateCartItem === 'function') {
            await service.updateCartItem(cartItemId, newQuantity);
            // Reload cart
            await loadCart();
          } else {
            throw new Error('CartService tidak tersedia');
          }
        } catch (error) {
          console.error('❌ Error updating cart:', error);
          if (window.toast) {
            window.toast.error(error.message || 'Gagal mengupdate keranjang');
          }
        }
      } else if (e.target.classList.contains("minus")) {
        e.preventDefault();
        e.stopPropagation();
        
        const item = cartData.items.find(i => (i.id || i.cart_item_id) == cartItemId);
        if (!item) return;

        const currentQuantity = item.quantity || 1;
        if (currentQuantity <= 1) {
          // Remove item
          if (confirm(`Hapus ${item.product?.name || item.name} dari keranjang?`)) {
            try {
              const service = cartService || window.cartService;
              if (service && typeof service.removeFromCart === 'function') {
                await service.removeFromCart(cartItemId);
                await loadCart();
              } else {
                throw new Error('CartService tidak tersedia');
              }
            } catch (error) {
              console.error('❌ Error removing from cart:', error);
              if (window.toast) {
                window.toast.error(error.message || 'Gagal menghapus item');
              }
            }
          }
        } else {
          const newQuantity = currentQuantity - 1;
          try {
            const service = cartService || window.cartService;
            if (service && typeof service.updateCartItem === 'function') {
              await service.updateCartItem(cartItemId, newQuantity);
              await loadCart();
            } else {
              throw new Error('CartService tidak tersedia');
            }
          } catch (error) {
            console.error('❌ Error updating cart:', error);
            if (window.toast) {
              window.toast.error(error.message || 'Gagal mengupdate keranjang');
            }
          }
        }
      } else if (e.target.classList.contains("remove-item")) {
        e.preventDefault();
        e.stopPropagation();
        
        if (confirm('Hapus item ini dari keranjang?')) {
          try {
            const service = cartService || window.cartService;
            if (service && typeof service.removeFromCart === 'function') {
              await service.removeFromCart(cartItemId);
              await loadCart();
            } else {
              throw new Error('CartService tidak tersedia');
            }
          } catch (error) {
            console.error('❌ Error removing from cart:', error);
            if (window.toast) {
              window.toast.error(error.message || 'Gagal menghapus item');
            }
          }
        }
      }
    });

    // Handle checkout button
    if (checkoutBtn) {
      checkoutBtn.addEventListener("click", () => {
        if (!cartData.items || cartData.items.length === 0) {
          if (window.toast) {
            window.toast.warning("Keranjang kamu masih kosong 🌸");
          }
          return;
        }

        // Save order note
        if (notesTextarea) {
          localStorage.setItem("orderNote", notesTextarea.value || "");
        }

        // Navigate to checkout
        if (window.router) {
          window.router.navigate('/checkout.html', true);
        } else {
          window.location.href = "checkout.html";
        }
      });
    }

    // Initialize
    loadCart();
  }

  // Wait for DOM and services
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      setTimeout(initCartPage, 300);
    });
  } else {
    setTimeout(initCartPage, 300);
  }
})();

