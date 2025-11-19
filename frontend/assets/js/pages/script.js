// ========== MODAL LOGIN / SIGNUP / FORGOT PASSWORD ==========
// Prevent multiple executions
if (window.__SCRIPT_JS_EXECUTED__) {
  console.warn('⚠️ script.js already executed, skipping...');
} else {
  window.__SCRIPT_JS_EXECUTED__ = true;
  
  // Wait for DOM to be ready
  document.addEventListener("DOMContentLoaded", function() {
    console.log("✅ script.js: DOM Content Loaded");
  
const loginModal = document.getElementById("loginModal");
const signupModal = document.getElementById("signupModal");
const forgotModal = document.getElementById("forgotModal");

  const userIcon = document.querySelector("header .fa-user") || document.querySelector(".fa-user")?.parentElement || document.querySelector("#userButton");
const closeBtns = document.querySelectorAll(".close-btn");
const signupLinks = document.querySelectorAll(".signup-link");
const loginLinks = document.querySelectorAll(".login-link");
const forgotLinks = document.querySelectorAll(".forgot");
const cancelBtns = document.querySelectorAll(".cancel-btn");

  console.log("Elements found:", {
    loginModal: !!loginModal,
    signupModal: !!signupModal,
    userIcon: !!userIcon
  });

// === OPEN MODALS ===
if (userIcon) {
  userIcon.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      console.log("✅ User icon clicked");
      
      // Check if API services are available, otherwise fallback to localStorage
      const isLoggedIn = (typeof authService !== 'undefined' && authService.isAuthenticated()) 
        || localStorage.getItem("isLoggedIn") === "true";

    if (isLoggedIn) {
      // Sudah login → ke profile
        console.log("✅ User logged in, redirecting to profile");
      window.location.href = "profile.html";
    } else {
      // Belum login → buka modal login
        console.log("✅ Opening login modal");
        if (loginModal) {
          loginModal.style.display = "flex";
          loginModal.classList.add("show");
        } else {
          console.error("❌ Login modal not found!");
        }
    }
  });
  } else {
    console.warn("⚠️ User icon not found!");
}

// ========== LOGIN HANDLER ==========
if (loginModal) {
  const loginBtn = document.getElementById("mainLoginBtn") || loginModal.querySelector(".login-btn");
  const loginInputs = loginModal.querySelectorAll("input");

  if (loginBtn) {
      loginBtn.addEventListener("click", async (e) => {
      e.preventDefault();

      const email = loginInputs[0].value.trim().toLowerCase();
      const password = loginInputs[1].value.trim();

        if (!email || !password) {
          if (window.toast) {
            window.toast.warning("Mohon isi email dan password 🌸");
          }
          return;
        }

        // Try API login if authService is available
        if (typeof authService !== 'undefined') {
          try {
            loginBtn.disabled = true;
            loginBtn.textContent = "Loading...";
            
            const response = await authService.login(email, password);
            
            if (response.status === 'success' && response.data && response.data.token) {
              const user = response.data.user;
              
              // Show success toast
              if (window.toast) {
                window.toast.success(`Selamat datang kembali, ${user.name || user.first_name || email}! 🌸`);
              }
              
              // Redirect based on role
              if (user.role === 'admin') {
                window.location.href = "admin.html";
              } else {
                window.location.href = "profile.html";
              }
            } else {
              if (window.toast) {
                window.toast.error("Email atau password salah.");
              }
            }
          } catch (error) {
            console.error('Login error:', error);
            const errorMsg = typeof ErrorHandler !== 'undefined' 
              ? ErrorHandler.handle(error, "Email atau password salah.")
              : error.message || "Email atau password salah.";
            
            // Use ErrorHandler which now uses toast
            if (typeof ErrorHandler !== 'undefined' && ErrorHandler.showError) {
              ErrorHandler.showError(error, "Email atau password salah.");
            } else if (window.toast) {
              window.toast.error(errorMsg);
            }
          } finally {
            loginBtn.disabled = false;
            loginBtn.textContent = "LOG IN";
          }
          return;
        }

        // Fallback to localStorage (for backward compatibility)
      // === ADMIN LOGIN ===
      if (email === "admin@fairygarden.com" && password === "admin123") {
        localStorage.setItem("isLoggedIn", "true");
        localStorage.setItem("userRole", "admin");
        if (window.toast) {
          window.toast.success("Login berhasil sebagai ADMIN 🌸");
        }
        window.location.href = "admin.html";
        return;
      }

      // === USER LOGIN ===
      const users = JSON.parse(localStorage.getItem("users")) || [];
      const found = users.find(u => u.email.toLowerCase() === email && u.password === password);

      if (found) {
        localStorage.setItem("isLoggedIn", "true");
        localStorage.setItem("userRole", "user");
          localStorage.setItem("userData", JSON.stringify(found));
        if (window.toast) {
          window.toast.success(`Selamat datang kembali, ${found.firstName}! 🌸`);
        }
        window.location.href = "profile.html";
      } else {
        if (window.toast) {
          window.toast.error("Email atau password salah.");
        }
      }
    });
  }
}

/* === SIGN UP === */
if (signupModal) {
  const signupForm = document.getElementById("signupForm");

  // Pastikan tidak double listener
    if (signupForm) {
  signupForm.replaceWith(signupForm.cloneNode(true));
  const newSignupForm = document.getElementById("signupForm");

      newSignupForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const newUser = {
      firstName: document.getElementById("firstName").value.trim(),
      lastName: document.getElementById("lastName").value.trim(),
      phone: document.getElementById("phone").value.trim(),
      email: document.getElementById("email").value.trim().toLowerCase(),
      password: document.getElementById("password").value.trim(),
    };

    // Validasi input wajib
    if (!newUser.firstName || !newUser.email || !newUser.password) {
      if (window.toast) {
        window.toast.warning("Mohon isi semua data wajib 🌸");
      }
      return;
    }

        // Try API registration if authService is available
        if (typeof authService !== 'undefined') {
          try {
            const submitBtn = newSignupForm.querySelector('button[type="submit"]');
            if (submitBtn) {
              submitBtn.disabled = true;
              submitBtn.textContent = "Creating...";
            }
            
            const response = await authService.register(newUser);
            
            if (response.status === 'success' && response.data && response.data.token) {
              // Auto login after registration
              Storage.set('token', response.data.token);
              Storage.set('user', response.data.user);
              Storage.set('isLoggedIn', true);
              Storage.set('userRole', response.data.user.role || 'customer');
              
              if (window.toast) {
                window.toast.success(`Akun berhasil dibuat! Selamat datang, ${newUser.firstName} 🌷`);
              }
              signupModal.classList.remove("show");
              window.location.href = "profile.html";
            } else {
              if (window.toast) {
                window.toast.error(response.message || "Registrasi gagal. Silakan coba lagi.");
              }
            }
          } catch (error) {
            console.error('Registration error:', error);
            const errorMsg = typeof ErrorHandler !== 'undefined'
              ? ErrorHandler.handle(error, "Registrasi gagal. Silakan coba lagi.")
              : error.message || "Registrasi gagal. Silakan coba lagi.";
            if (typeof ErrorHandler !== 'undefined' && ErrorHandler.showError) {
              ErrorHandler.showError(error, "Registrasi gagal. Silakan coba lagi.");
            } else if (window.toast) {
              window.toast.error(errorMsg);
            }
          } finally {
            const submitBtn = newSignupForm.querySelector('button[type="submit"]');
            if (submitBtn) {
              submitBtn.disabled = false;
              submitBtn.textContent = "CREATE ACCOUNT";
            }
          }
          return;
        }

        // Fallback to localStorage (for backward compatibility)
    let users = JSON.parse(localStorage.getItem("users")) || [];

    // Cek duplikat email
    const exists = users.some(u => u.email && u.email.toLowerCase() === newUser.email);
    if (exists) {
      if (window.toast) {
        window.toast.warning("Email sudah terdaftar 🌸 Silakan gunakan email lain atau login.");
      }
      return;
    }

    // Simpan akun baru
    users.push(newUser);
    localStorage.setItem("users", JSON.stringify(users));

    // Langsung login otomatis
    localStorage.setItem("isLoggedIn", "true");
    localStorage.setItem("userRole", "user");
    localStorage.setItem("userData", JSON.stringify(newUser));

    if (window.toast) {
      window.toast.success(`Akun berhasil dibuat! Selamat datang, ${newUser.firstName} 🌷`);
    }

    // Tutup modal dan langsung ke profile
    signupModal.classList.remove("show");
    window.location.href = "profile.html";
  });
    }
}

// ========== CLOSE MODAL ==========
  closeBtns.forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      [loginModal, signupModal, forgotModal].forEach(m => {
        if (m) {
          m.style.display = "none";
          m.classList.remove("show");
        }
      });
    });
  });

  signupLinks.forEach(link => {
    link.addEventListener("click", e => {
  e.preventDefault();
      e.stopPropagation();
      if (loginModal) {
        loginModal.style.display = "none";
        loginModal.classList.remove("show");
      }
      if (signupModal) {
        signupModal.style.display = "flex";
        signupModal.classList.add("show");
      }
    });
  });

  loginLinks.forEach(link => {
    link.addEventListener("click", e => {
  e.preventDefault();
      e.stopPropagation();
      [signupModal, forgotModal].forEach(m => {
        if (m) {
          m.style.display = "none";
          m.classList.remove("show");
        }
      });
      if (loginModal) {
        loginModal.style.display = "flex";
        loginModal.classList.add("show");
      }
    });
  });

  forgotLinks.forEach(link => {
    link.addEventListener("click", e => {
  e.preventDefault();
      e.stopPropagation();
      if (loginModal) {
        loginModal.style.display = "none";
        loginModal.classList.remove("show");
      }
      if (forgotModal) {
        forgotModal.style.display = "flex";
        forgotModal.classList.add("show");
      }
    });
  });

  cancelBtns.forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (forgotModal) {
        forgotModal.style.display = "none";
        forgotModal.classList.remove("show");
      }
      if (loginModal) {
        loginModal.style.display = "flex";
        loginModal.classList.add("show");
      }
    });
  });

  // Close modal when clicking outside
  if (loginModal || signupModal || forgotModal) {
window.addEventListener("click", (e) => {
      const modals = [loginModal, signupModal, forgotModal].filter(m => m);
      modals.forEach(modal => {
        if (e.target === modal) {
          modal.style.display = "none";
          modal.classList.remove("show");
  }
});
    });
  }

// ========== PRODUK DATABASE ==========
const products = {
  "rose-harmony": { name: "Rose Harmony", price: 250000, desc: "Kombinasi mawar merah muda dan putih.", img: "https://i.pinimg.com/564x/7e/f4/26/7ef426d43798f93b8e3dc0f2ad8bbcd5.jpg" },
  "daisy-charm": { name: "Daisy Charm", price: 230000, desc: "Rangkaian bunga daisy putih.", img: "https://i.pinimg.com/736x/1e/df/fb/1edffbba617cbfe9c3576aead8e823ee.jpg" },
  "sunflower-joy": { name: "Sunflower Joy", price: 260000, desc: "Bunga matahari ceria.", img: "https://i.pinimg.com/1200x/93/ab/8c/93ab8c4747d23016d3b6cbc1194c0a63.jpg" },
  "orchid-dream": { name: "Orchid Dream", price: 350000, desc: "Anggrek ungu elegan.", img: "https://i.pinimg.com/1200x/14/2f/b2/142fb23313806b79364dd24c19447b8a.jpg" },
};

// ========== PRODUK DETAIL ==========
if (window.location.pathname.includes("product-detail.html")) {
  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");
  const product = products[id];

  if (product) {
      const imgEl = document.querySelector(".product-image img");
      const nameEl = document.querySelector(".product-info h2");
      const priceEl = document.querySelector(".price");
      const descEl = document.querySelector(".desc");
      
      if (imgEl) imgEl.src = product.img;
      if (nameEl) nameEl.textContent = product.name;
      if (priceEl) priceEl.textContent = `Rp. ${product.price.toLocaleString("id-ID")}`;
      if (descEl) descEl.textContent = product.desc;
  }

  const addCartBtn = document.querySelector(".add-cart");
  if (addCartBtn) {
    addCartBtn.addEventListener("click", (e) => {
      e.preventDefault();
        e.stopPropagation();

      let cart = JSON.parse(localStorage.getItem("cart")) || [];
      const existing = cart.find(i => i.id === id);

      if (existing) {
        existing.quantity++;
      } else {
        cart.push({
          id,
          name: product.name,
          price: product.price,
          img: product.img,
          quantity: 1
        });
      }

      localStorage.setItem("cart", JSON.stringify(cart));
      if (window.toast) {
        window.toast.success(`${product.name} berhasil ditambahkan ke keranjang! 🌸`);
      }
      window.location.href = "cart.html";
    });
  }
}

// ========== CART PAGE ==========
if (window.location.pathname.includes("cart.html")) {
  const cartItems = document.querySelector(".cart-items");
  const totalEl = document.getElementById("cartTotal");
  let cart = JSON.parse(localStorage.getItem("cart")) || [];

  // Ambil data delivery dari product-detail
  const orderDetails = JSON.parse(localStorage.getItem("orderDetails") || "{}");
  orderDetails.orderNote = localStorage.getItem("orderNote") || "-";
  const deliveryOption = orderDetails.deliveryOption || "-";
  const deliveryTime = orderDetails.deliveryTime || "-";

  function renderCart() {
      if (!cartItems) return;
      
    cartItems.innerHTML = "";
    let total = 0;

    if (cart.length === 0) {
      cartItems.innerHTML = "<p>Keranjang kosong 🌸</p>";
        if (totalEl) totalEl.textContent = "Rp. 0";
      return;
    }

    cart.forEach(item => {
      const subtotal = item.price * item.quantity;
      total += subtotal;

      const div = document.createElement("div");
      div.className = "cart-item";
      div.innerHTML = `
        <div class="cart-left">
          <a href="product-detail.html?id=${item.id}">
            <img src="${item.img}" alt="${item.name}">
          </a>
          <div class="cart-info">
            <b>${item.name}</b>
            <p>Delivery Option: ${deliveryOption}</p>
            <p>Delivery Time: ${deliveryTime}</p>
          </div>
        </div>
        <div class="cart-right">
          <div class="qty-control">
            <button class="minus" data-id="${item.id}">-</button>
            <span>${item.quantity}</span>
            <button class="plus" data-id="${item.id}">+</button>
          </div>
          <b>Rp. ${subtotal.toLocaleString("id-ID")}</b>
        </div>`;
      cartItems.appendChild(div);
    });

      if (totalEl) totalEl.textContent = `Rp. ${total.toLocaleString("id-ID")}`;
  }

  renderCart();

  // === HANDLE +/- quantity ===
  document.addEventListener("click", (e) => {
    if (e.target.classList.contains("plus") || e.target.classList.contains("minus")) {
        e.preventDefault();
        e.stopPropagation();
      const id = e.target.dataset.id;
      let updatedCart = [];

      cart.forEach(item => {
        if (item.id === id) {
          if (e.target.classList.contains("plus")) {
            item.quantity++;
            updatedCart.push(item);
          } else if (e.target.classList.contains("minus")) {
            if (item.quantity > 1) {
              item.quantity--;
              updatedCart.push(item);
            } else if (!confirm(`Hapus ${item.name} dari keranjang?`)) {
              updatedCart.push(item);
            }
          }
        } else updatedCart.push(item);
      });

      cart = updatedCart;
      localStorage.setItem("cart", JSON.stringify(cart));
      renderCart();
    }
  });
}

function checkoutCart() {
  const cart = JSON.parse(localStorage.getItem("cart")) || [];
  if (cart.length === 0) {
    if (window.toast) {
      window.toast.warning("Keranjang kamu masih kosong 🌸");
    }
    return;
  }

  // Simpan catatan pesanan
    const orderNote = document.querySelector(".notes textarea");
    if (orderNote) {
      localStorage.setItem("orderNote", orderNote.value.trim());
    }

  // Simpan total dan data cart untuk ditampilkan di checkout
  localStorage.setItem("checkoutCart", JSON.stringify(cart));

  window.location.href = "checkout.html";
}

  // Make checkoutCart globally available
  window.checkoutCart = checkoutCart;
  
  console.log("✅ script.js: All handlers initialized");
  }, { once: true }); // End DOMContentLoaded - use once to prevent multiple executions
}
