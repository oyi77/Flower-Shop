// Checkout Page - Fully Integrated with Backend API
(function() {
  'use strict';

  function initCheckoutPage() {
  if (!window.location.pathname.includes("checkout.html")) return;

  const itemsContainer = document.getElementById("checkoutItems");
  const subtotalEl = document.getElementById("subtotal");
  const deliveryEl = document.getElementById("delivery");
  const serviceEl = document.getElementById("service");
  const totalEl = document.getElementById("total");
  const payBtn = document.getElementById("payNow");
  const qrisRadio = document.getElementById("qris");
  const qrisDetail = document.getElementById("qrisDetail");
  const hideQris = document.getElementById("hideQris");

    if (!itemsContainer) {
      console.error('❌ Checkout items container not found');
      return;
    }

    // Show loading state
    itemsContainer.innerHTML = '<p style="text-align: center; padding: 40px;">Loading checkout...</p>';

  const deliveryFee = 25000;
  const serviceFee = 10000;
    let cartData = { items: [], total: 0 };
    const orderDetails = JSON.parse(localStorage.getItem("orderDetails") || "{}");
    const orderNote = localStorage.getItem("orderNote") || "";

  function fmt(num) {
    return "Rp. " + (num || 0).toLocaleString("id-ID");
  }

    // Load cart from API
    async function loadCart() {
      // Check authentication FIRST - block page if not authenticated
      if (!window.authGuard || !window.authGuard.requireAuth('/checkout.html', true)) {
        // Page blocked - show message and wait for login modal
        itemsContainer.innerHTML = '<p style="text-align: center; padding: 40px;">Silakan login untuk checkout.</p>';
        
        // Wait a bit for modal to load, then try to open it
        setTimeout(() => {
          if (window.authGuard) {
            window.authGuard.openLoginModal();
          }
        }, 500);
        return; // Block page execution
      }

      try {
        if (typeof cartService !== 'undefined' && cartService) {
          console.log('🛒 Loading cart for checkout...');
          const response = await cartService.getCart();
          
          if (response && response.data) {
            cartData = response.data;
          } else if (response && Array.isArray(response.items)) {
            cartData = response;
          } else if (Array.isArray(response)) {
            cartData = { items: response, total: 0 };
          }

          console.log('✅ Cart loaded for checkout:', cartData);
          renderCheckout();
        } else {
          setTimeout(() => {
            if (typeof cartService !== 'undefined' && cartService) {
              loadCart();
            } else {
              itemsContainer.innerHTML = '<p style="text-align: center; padding: 40px;">Error loading cart. Please refresh.</p>';
}
          }, 500);
        }
      } catch (error) {
        console.error('❌ Error loading cart:', error);
        
        // Handle auth errors (401, 403)
        if (window.authGuard && window.authGuard.handleAuthError(error, '/checkout.html')) {
          // Auth error handled - show message
          itemsContainer.innerHTML = '<p style="text-align: center; padding: 40px;">Silakan login untuk checkout.</p>';
          return;
        }
        
        // Other errors
        itemsContainer.innerHTML = '<p style="text-align: center; padding: 40px;">Error loading cart. Please try again.</p>';
        if (window.toast) {
          window.toast.error(error.message || 'Gagal memuat keranjang. Silakan coba lagi.');
        }
      }
    }

 function renderCheckout() {
  itemsContainer.innerHTML = "";
  
  let subtotal = 0;

      if (!cartData.items || cartData.items.length === 0) {
        itemsContainer.innerHTML = '<p style="text-align: center; padding: 40px;">Keranjang kosong. Silakan tambahkan produk terlebih dahulu.</p>';
        if (subtotalEl) subtotalEl.textContent = fmt(0);
        if (deliveryEl) deliveryEl.textContent = fmt(deliveryFee);
        if (serviceEl) serviceEl.textContent = fmt(serviceFee);
        if (totalEl) totalEl.textContent = fmt(deliveryFee + serviceFee);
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
        const itemTotal = item.subtotal || (Number(productPrice) * quantity);
    subtotal += itemTotal;

    const div = document.createElement("div");
    div.className = "checkout-item";

    div.innerHTML = `
      <div class="item-image">
            <img src="${productImage}" alt="${productName}" 
             width="80" height="80"
                 style="border-radius:8px;object-fit:cover;"
                 onerror="this.onerror=null; this.src='data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'300\' height=\'300\'%3E%3Crect width=\'300\' height=\'300\' fill=\'%23f0f0f0\'/%3E%3Ctext x=\'50%25\' y=\'50%25\' text-anchor=\'middle\' dy=\'.3em\' fill=\'%23999\' font-family=\'sans-serif\' font-size=\'14\'%3ENo Image%3C/text%3E%3C/svg%3E'">
      </div>

      <div class="item-details">
            <div class="item-name">${productName}</div>

        <div class="item-info">
          <p>Delivery Option: ${orderDetails.deliveryOption || "-"}</p>
          <p>Delivery Date: ${orderDetails.deliveryDate || "-"}</p>
          <p>Delivery Time: ${orderDetails.deliveryTime || "-"}</p>
          <p>Sender Name: ${orderDetails.senderName || "-"}</p>
          <p>Sender Phone: ${orderDetails.senderPhone || "-"}</p>
          <p>From: ${orderDetails.msgFrom || "-"}</p>
          <p>To: ${orderDetails.msgTo || "-"}</p>
          <p>Message: ${orderDetails.msgText || "-"}</p>
              ${orderNote ? `<p><b>Order Note:</b> ${orderNote}</p>` : ''}
        </div>
      </div>

      <div class="item-price">${fmt(itemTotal)}</div>
    `;

    itemsContainer.appendChild(div);
  });

      // Use API total if available, otherwise calculate
      const finalSubtotal = cartData.total > 0 ? cartData.total : subtotal;
      const finalTotal = finalSubtotal + deliveryFee + serviceFee;

      if (subtotalEl) subtotalEl.textContent = fmt(finalSubtotal);
      if (deliveryEl) deliveryEl.textContent = fmt(deliveryFee);
      if (serviceEl) serviceEl.textContent = fmt(serviceFee);
      if (totalEl) totalEl.textContent = fmt(finalTotal);
}

    // Handle QRIS radio
  if (qrisRadio) {
    qrisRadio.addEventListener("change", () => {
        if (qrisRadio.checked && qrisDetail) {
        qrisDetail.style.display = "block";
        qrisDetail.scrollIntoView({ behavior: "smooth" });
        } else if (qrisDetail) {
        qrisDetail.style.display = "none";
      }
    });
  }

    // Handle PAY NOW button
  if (payBtn) {
      payBtn.addEventListener("click", async () => {
        if (!qrisRadio || !qrisRadio.checked) {
          if (window.toast) {
            window.toast.warning("Pilih metode pembayaran terlebih dahulu 🌸");
          }
          return;
        }

        // Validate required fields
        const address = document.getElementById("address")?.value?.trim();
        const province = document.getElementById("province")?.value?.trim();
        const postalCode = document.getElementById("postal")?.value?.trim();
        const phone = document.getElementById("phone")?.value?.trim();
        const additionalInfo = document.getElementById("checkoutAdditional")?.value?.trim() || "";

        if (!address || !province || !postalCode || !phone) {
          if (window.toast) {
            window.toast.warning("Silakan lengkapi semua field pengiriman 🌸");
          }
          return;
        }

        if (!cartData.items || cartData.items.length === 0) {
          if (window.toast) {
            window.toast.warning("Keranjang kosong. Silakan tambahkan produk terlebih dahulu.");
          }
          return;
        }

        // Check if user is logged in
        const token = Storage?.get ? Storage.get('token') : localStorage.getItem('token');
        if (!token) {
          if (window.toast) {
            window.toast.warning("Silakan login terlebih dahulu.");
          }
          if (window.router) {
            window.router.redirectToLogin('/checkout.html');
          } else {
            window.location.href = '/login.html';
          }
          return;
        }

        // Disable button during processing
        payBtn.disabled = true;
        payBtn.textContent = "Processing...";

        try {
          // Prepare order data
          const orderData = {
            shippingAddress: {
              address: address,
              city: province, // Using province as city for now
              postalCode: postalCode,
              province: province
            },
            deliveryMethod: orderDetails.deliveryOption === "Pick Up" ? "pickup" : "delivery",
            deliveryDate: orderDetails.deliveryDate || new Date().toISOString().split('T')[0],
            deliveryTime: orderDetails.deliveryTime || "14:00:00",
            recipientName: orderDetails.senderName || "",
            recipientPhone: phone,
            senderName: orderDetails.senderName || "",
            senderPhone: orderDetails.senderPhone || phone,
            cardMessage: orderDetails.msgText || "",
            cardFrom: orderDetails.msgFrom || "",
            cardTo: orderDetails.msgTo || ""
          };

          console.log('📦 Creating order:', orderData);

          // Create order via API
          if (typeof orderService !== 'undefined' && orderService) {
            const orderResponse = await orderService.createOrder(orderData);
            console.log('✅ Order created:', orderResponse);

            const orderId = orderResponse.orderId || orderResponse.data?.orderId || orderResponse.id;
            const totalAmount = orderResponse.totalAmount || orderResponse.data?.totalAmount;

            if (!orderId) {
              throw new Error('Order ID not received from server');
            }

            // Initiate payment
            if (typeof paymentService !== 'undefined' && paymentService) {
              console.log('💳 Initiating payment for order:', orderId);
              const paymentResponse = await paymentService.initiatePayment(orderId);
              console.log('✅ Payment initiated:', paymentResponse);

              const paymentToken = paymentResponse.token || paymentResponse.data?.token;
              const paymentUrl = paymentResponse.payment_url || paymentResponse.data?.payment_url || paymentResponse.redirectUrl || paymentResponse.data?.redirectUrl;

              if (paymentUrl) {
                // Redirect to payment URL
                window.location.href = paymentUrl;
              } else if (paymentToken) {
                // Payment token available - for Midtrans Snap, we would render the payment form
                // For now, show success and redirect to profile
                if (window.toast) {
                  window.toast.success("Pesanan berhasil dibuat! Silakan selesaikan pembayaran di halaman profil.");
                }
                
                // Clear cart
                if (typeof cartService !== 'undefined' && cartService) {
                  try {
                    await cartService.clearCart();
                  } catch (err) {
                    console.warn('⚠️ Error clearing cart:', err);
                  }
                }

                // Clear local storage
                localStorage.removeItem("orderDetails");
                localStorage.removeItem("orderNote");

                // Navigate to profile
                if (window.router) {
                  window.router.navigate('/profile.html', true);
                } else {
                  window.location.href = "profile.html";
                }
              } else {
                // No payment URL or token, show success message
                if (window.toast) {
                  window.toast.success("Pesanan berhasil dibuat! Silakan selesaikan pembayaran di halaman profil.");
                }
                
                // Clear cart
                if (typeof cartService !== 'undefined' && cartService) {
                  try {
                    await cartService.clearCart();
                  } catch (err) {
                    console.warn('⚠️ Error clearing cart:', err);
                  }
                }

                // Clear local storage
      localStorage.removeItem("orderDetails");
                localStorage.removeItem("orderNote");

                // Navigate to profile
                if (window.router) {
                  window.router.navigate('/profile.html', true);
                } else {
                  window.location.href = "profile.html";
                }
              }
            } else {
              // Payment service not available, just show success
              if (window.toast) {
                window.toast.success("Pesanan berhasil dibuat! 💐");
              }
              
              // Clear cart
              if (typeof cartService !== 'undefined' && cartService) {
                try {
                  await cartService.clearCart();
                } catch (err) {
                  console.warn('⚠️ Error clearing cart:', err);
                }
              }

              localStorage.removeItem("orderDetails");
              localStorage.removeItem("orderNote");

              if (window.router) {
                window.router.navigate('/profile.html', true);
              } else {
      window.location.href = "profile.html";
              }
            }
          } else {
            throw new Error('OrderService not available');
  }
        } catch (error) {
          console.error('❌ Error creating order:', error);
          const errorMsg = error.message || "Gagal membuat pesanan. Silakan coba lagi.";
          if (window.toast) {
            window.toast.error(errorMsg);
          }
          payBtn.disabled = false;
          payBtn.textContent = "PAY NOW";
        }
    });
  }

    // Handle hide QRIS button
  if (hideQris) {
    hideQris.addEventListener("click", () => {
        if (qrisDetail) {
      qrisDetail.style.display = "none";
        }
    });
  }

    // Initialize
    loadCart();
  }

  // Wait for DOM and services
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      setTimeout(initCheckoutPage, 300);
    });
  } else {
    setTimeout(initCheckoutPage, 300);
  }
})();
