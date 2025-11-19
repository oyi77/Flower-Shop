// Product Detail Page - Fully Integrated with Backend API
document.addEventListener("DOMContentLoaded", () => {
  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");

  if (!id) {
    document.querySelector(".product-info").innerHTML = "<h2>Product ID tidak ditemukan</h2>";
    return;
  }

  // Show loading state
  const productInfo = document.querySelector(".product-info");
  const productImage = document.querySelector(".product-image img");
  if (productInfo) {
    productInfo.innerHTML = "<h2>Loading...</h2>";
  }

  // Default products fallback (only if API fails)
 const defaultProducts = [
    { id: "rose-harmony", name: "Rose Harmony", price: 250000, category: "mothersday", img: "https://i.pinimg.com/1200x/68/a1/48/68a14894f37c6659176c61a20a57bb0d.jpg", desc: "Mawar merah muda segar yang dirangkai dengan sentuhan elegan, menghadirkan nuansa lembut dan penuh kasih. Sempurna untuk mengungkapkan perasaan tulus.", sold: 90, stock: 15 },
    { id: "lily-blossom", name: "Lily Blossom", price: 275000, category: "mothersday", img: "https://i.pinimg.com/736x/99/e2/ab/99e2ab5199035c32e4a4b1f564e76d0c.jpg", desc: "Lily putih beraroma menenangkan, dengan kelopak mekar yang anggun. Rangkaian ini memberi kesan bersih, damai, dan penuh keanggunan.", sold: 100, stock: 20 }
  ];

  let product = null;
  let allProducts = [];

  // Load product from API
  async function loadProduct() {
    try {
      // Wait for productService to be available
      if (typeof productService !== 'undefined' && productService) {
        console.log('🔄 Loading product from API:', id);
        const apiProduct = await productService.getById(id);
        
        if (apiProduct && apiProduct.id) {
          product = apiProduct;
          console.log('✅ Product loaded from API:', product);
          renderProduct();
          loadRelatedProducts();
          return;
        }
      }

      // Fallback: Wait a bit for productService
      setTimeout(async () => {
        if (typeof productService !== 'undefined' && productService) {
          try {
            const apiProduct = await productService.getById(id);
            if (apiProduct && apiProduct.id) {
              product = apiProduct;
              console.log('✅ Product loaded from API (delayed):', product);
              renderProduct();
              loadRelatedProducts();
              return;
            }
          } catch (err) {
            console.error('❌ API error:', err);
          }
        }
        
        // Final fallback: localStorage/default
        console.log('⚠️ Using localStorage/default fallback');
        loadFromStorage();
      }, 500);
    } catch (error) {
      console.error('❌ Error loading product:', error);
      loadFromStorage();
    }
  }

  function loadFromStorage() {
    try {
  const adminProducts = JSON.parse(localStorage.getItem("products")) || [];
      allProducts = [...defaultProducts, ...adminProducts];
      product = allProducts.find(p => p.id === id || p.slug === id);

  if (!product) {
    document.querySelector(".product-info").innerHTML = "<h2>Produk tidak ditemukan</h2>";
    return;
  }

      renderProduct();
      loadRelatedProducts();
    } catch (error) {
      console.error('❌ Error loading from storage:', error);
      document.querySelector(".product-info").innerHTML = "<h2>Error loading product</h2>";
    }
  }

  function renderProduct() {
    if (!product) return;

    // Handle both API format and fallback format
    const productName = product.name || product.nama || 'Product';
    const productPrice = product.price || product.harga || 0;
    const productImageUrl = product.image_url || product.gambar || product.img || '';
    const productDesc = product.description || product.deskripsi || product.desc || 'No description available';
    const productId = product.id || product.slug || id;

    // Update product image
    if (productImage) {
      productImage.src = productImageUrl;
      productImage.alt = productName;
    }

    // Update product info
    const nameEl = document.querySelector(".product-info h2");
    const priceEl = document.querySelector(".product-info .price");
    const descEl = document.querySelector(".product-info .desc");

    if (nameEl) nameEl.textContent = productName;
    if (priceEl) priceEl.textContent = "Rp. " + Number(productPrice).toLocaleString("id-ID");
    if (descEl) descEl.textContent = productDesc;

    // Store product ID for add to cart
    if (document.querySelector(".add-cart")) {
      document.querySelector(".add-cart").dataset.productId = productId;
    }
  }

  async function loadRelatedProducts() {
    const relatedContainer = document.getElementById("related-products");
    if (!relatedContainer) return;

    try {
      // Try to get related products from API product
      if (product && product.relatedProducts && Array.isArray(product.relatedProducts) && product.relatedProducts.length > 0) {
        renderRelatedProducts(product.relatedProducts);
        return;
      }

      // Fallback: Get all products and show random ones
      if (typeof productService !== 'undefined' && productService) {
        const apiProducts = await productService.getAll();
        if (apiProducts && Array.isArray(apiProducts) && apiProducts.length > 0) {
          const related = apiProducts
            .filter(p => (p.id || p.slug) !== (product.id || product.slug))
            .slice(0, 4);
          renderRelatedProducts(related);
          return;
        }
      }

      // Final fallback: Use allProducts from localStorage/default
      if (allProducts.length === 0) {
        const adminProducts = JSON.parse(localStorage.getItem("products")) || [];
        allProducts = [...defaultProducts, ...adminProducts];
      }

      const related = allProducts
        .filter(p => (p.id || p.slug) !== (product.id || product.slug))
        .slice(0, 4);
      renderRelatedProducts(related);
    } catch (error) {
      console.error('❌ Error loading related products:', error);
    }
  }

  function renderRelatedProducts(products) {
    const relatedContainer = document.getElementById("related-products");
    if (!relatedContainer) return;

    relatedContainer.innerHTML = "";

    products.forEach(p => {
      const productName = p.name || p.nama || 'Product';
      const productPrice = p.price || p.harga || 0;
      const productImageUrl = p.image_url || p.gambar || p.img || '';
      const productId = p.id || p.slug || '';

      const card = document.createElement("div");
      card.classList.add("product-card");
      card.innerHTML = `
        <a href="product-detail.html?id=${productId}">
          <img src="${productImageUrl}" alt="${productName}" onerror="this.onerror=null; this.src='data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'300\' height=\'300\'%3E%3Crect width=\'300\' height=\'300\' fill=\'%23f0f0f0\'/%3E%3Ctext x=\'50%25\' y=\'50%25\' text-anchor=\'middle\' dy=\'.3em\' fill=\'%23999\' font-family=\'sans-serif\' font-size=\'14\'%3ENo Image%3C/text%3E%3C/svg%3E'">
          <b>${productName}</b>
          <div>Rp. ${Number(productPrice).toLocaleString("id-ID")}</div>
        </a>`;
      relatedContainer.appendChild(card);
    });
  }

  // === SAVE BUYER DETAILS ===
  function saveDetails() {
    const form = document.querySelector(".delivery-form");
    const msgForm = document.querySelector(".message-form");

    if (!form || !msgForm) return;

    const data = {
      deliveryOption: form.deliveryOption?.value || '',
      deliveryDate: form.deliveryDate?.value || '',
      deliveryTime: form.deliveryTime?.value || '',
      senderName: form.senderName?.value || '',
      senderPhone: form.senderPhone?.value || '',
      msgFrom: msgForm.msgFrom?.value || '',
      msgTo: msgForm.msgTo?.value || '',
      msgText: msgForm.msgText?.value || ''
    };

    localStorage.setItem("orderDetails", JSON.stringify(data));
  }

  // === ADD TO CART ===
  const addCartBtn = document.querySelector(".add-cart");
  if (addCartBtn) {
    addCartBtn.addEventListener("click", async () => {
      if (!product) {
        if (window.toast) {
          window.toast.error("Product belum dimuat. Silakan refresh halaman.");
        } else {
          console.error("Product belum dimuat. Silakan refresh halaman.");
        }
        return;
      }

      // Check if user is logged in
      const token = Storage?.get ? Storage.get('token') : localStorage.getItem('token');
      if (!token) {
        if (window.toast) {
          window.toast.warning("Silakan login terlebih dahulu untuk menambahkan produk ke keranjang.");
        }
        // Open login modal if available
        if (window.modalComponent && window.modalComponent.initialized) {
          window.modalComponent.open('login');
        } else if (window.router) {
          window.router.redirectToLogin('/product-detail.html?id=' + id);
        } else {
          window.location.href = '/login.html';
        }
        return;
      }

    saveDetails();

      const productId = product.id || product.slug || id;
      const quantity = 1;

      try {
        // Use CartService API
        if (typeof cartService !== 'undefined' && cartService) {
          console.log('🛒 Adding to cart via API:', productId);
          await cartService.addToCart(productId, quantity);
          
          // Show success toast
          if (window.toast) {
            window.toast.success(`${product.name || product.nama} berhasil ditambahkan ke keranjang!`);
          }
          
          // Update cart count in header if available
          if (window.headerComponent && typeof window.headerComponent.updateCartCount === 'function') {
            window.headerComponent.updateCartCount();
          }
          
          // Navigate to cart
          if (window.router) {
            window.router.navigate('/cart.html', true);
          } else {
            window.location.href = "cart.html";
          }
        } else {
          // Fallback: Wait for cartService
          setTimeout(async () => {
            if (typeof cartService !== 'undefined' && cartService) {
              await cartService.addToCart(productId, quantity);
              if (window.toast) {
                window.toast.success(`${product.name || product.nama} berhasil ditambahkan ke keranjang!`);
              }
              if (window.router) {
                window.router.navigate('/cart.html', true);
              } else {
                window.location.href = "cart.html";
              }
            } else {
              // Final fallback: localStorage (should not happen in production)
              console.warn('⚠️ CartService not available, using localStorage fallback');
    let cart = JSON.parse(localStorage.getItem("cart")) || [];
              const existing = cart.find(c => c.id === productId || c.id === id);

    if (existing) {
      existing.quantity++;
    } else {
      cart.push({
                  id: productId,
                  name: product.name || product.nama,
                  price: product.price || product.harga,
                  img: product.image_url || product.gambar || product.img,
        quantity: 1
      });
    }

    localStorage.setItem("cart", JSON.stringify(cart));
              if (window.toast) {
                window.toast.success(`${product.name || product.nama} berhasil ditambahkan ke keranjang!`);
              }
    window.location.href = "cart.html";
            }
          }, 500);
        }
      } catch (error) {
        console.error('❌ Error adding to cart:', error);
        const errorMsg = error.message || "Gagal menambahkan produk ke keranjang. Silakan coba lagi.";
        if (window.toast) {
          window.toast.error(errorMsg);
        }
      }
    });
  }

  // Start loading product
  loadProduct();
    });
