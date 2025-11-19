/**
 * Header Component - Reusable header with navigation
 * SOLID: Single Responsibility - header rendering and management only
 */

(function() {
  'use strict';

  class Header {
    constructor() {
      this.container = null;
      this.initialized = false;
    }

    /**
     * Render header
     * @param {HTMLElement} container - Container element
     * @returns {Promise<void>}
     */
    async render(container) {
      this.container = container;
      
      try {
        // Load header HTML
        const response = await fetch('/header.html');
        if (!response.ok) {
          throw new Error(`Failed to load header: ${response.status}`);
        }

        const html = await response.text();
        const parser = new DOMParser();
        const doc = parser.parseFromString(html, 'text/html');
        
        // Extract header content
        const topBar = doc.querySelector('.top-bar');
        const headerEl = doc.querySelector('header');
        
        if (!headerEl) {
          throw new Error('Header element not found');
        }

        // Clear container
        container.innerHTML = '';
        
        // Append top bar and header
        if (topBar) {
          container.appendChild(topBar.cloneNode(true));
        }
        container.appendChild(headerEl.cloneNode(true));

        // Initialize functionality
        this.init();

        container.dataset.loaded = 'true';
        this.initialized = true;
        console.log('✅ Header rendered');
      } catch (error) {
        console.error('❌ Error rendering header:', error);
        this.renderFallback(container);
      }
    }

    /**
     * Initialize header functionality
     */
    init() {
      if (!this.container) return;

      // User icon handler
      const userIcon = this.container.querySelector('#userButton') ||
                       this.container.querySelector('.fa-user')?.parentElement;
      
      if (userIcon) {
        // Remove existing listeners by cloning
        const newUserIcon = userIcon.cloneNode(true);
        userIcon.parentNode.replaceChild(newUserIcon, userIcon);

        newUserIcon.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          this.handleUserClick();
        });
      }

      // Cart icon handler
      const cartIcon = this.container.querySelector('a[href*="cart"]');
      if (cartIcon) {
        cartIcon.addEventListener('click', (e) => {
          e.preventDefault();
          this.navigate('/cart.html');
        });
      }

      // Dropdown menu handler
      const dropdowns = this.container.querySelectorAll('.dropdown');
      dropdowns.forEach(dropdown => {
        const dropbtn = dropdown.querySelector('.dropbtn');
        if (dropbtn) {
          dropbtn.addEventListener('click', (e) => {
            e.preventDefault();
            dropdown.classList.toggle('active');
          });
        }
      });

      // Close dropdown when clicking outside
      document.addEventListener('click', (e) => {
        if (!e.target.closest('.dropdown')) {
          dropdowns.forEach(dropdown => {
            dropdown.classList.remove('active');
          });
        }
      });

      // Update cart count if available
      this.updateCartCount();
    }

    /**
     * Handle user icon click
     */
    async handleUserClick() {
      const isAuthenticated = this.checkAuth();

      if (isAuthenticated) {
        this.navigate('/profile.html');
        return;
      }

      // User not authenticated - open login modal
      console.log('🔓 User not authenticated, opening login modal');
      
      // Ensure modal is loaded first
      await this.ensureModalLoaded();
      
      // Try multiple ways to open login modal
      const openModal = () => {
        // Try window.modalComponent first (preferred)
        if (window.modalComponent && window.modalComponent.initialized && typeof window.modalComponent.open === 'function') {
          console.log('🔓 Opening login modal via modalComponent');
          window.modalComponent.open('login');
          return true;
        }
        
        // Try direct DOM manipulation
        const loginModal = document.getElementById('loginModal');
        if (loginModal) {
          console.log('🔓 Opening login modal via DOM');
          loginModal.classList.add('show');
          loginModal.style.display = 'flex';
          // Focus first input
          const firstInput = loginModal.querySelector('input');
          if (firstInput) {
            setTimeout(() => firstInput.focus(), 100);
          }
          return true;
        }
        
        return false;
      };

      // Try immediately
      if (openModal()) {
        return; // Success, modal opened
      }

      // Wait a bit and try again (modal might still be loading)
      setTimeout(() => {
        if (openModal()) {
          return; // Success
        }
        
        // Last resort: ensure modal container exists and create modal if needed
        console.warn('⚠️ Modal not available, ensuring modal is created');
        this.ensureModalExists();
        
        // Try one more time after ensuring modal exists
        setTimeout(() => {
          if (!openModal()) {
            console.error('❌ Failed to open login modal after multiple attempts');
          }
        }, 200);
      }, 500);
    }

    /**
     * Ensure modal is loaded
     */
    async ensureModalLoaded() {
      const authContainer = document.getElementById('auth-container');
      if (!authContainer) {
        console.warn('⚠️ auth-container not found');
        return;
      }

      // If modal already loaded, return
      if (authContainer.dataset.loaded === 'true') {
        return;
      }

      // Try to load modal via PageLoader
      if (window.pageLoader && typeof window.pageLoader.loadModal === 'function') {
        try {
          await window.pageLoader.loadModal();
        } catch (error) {
          console.error('❌ Error loading modal:', error);
        }
      }

      // Try to load modal via ComponentLoader
      if (window.componentLoader && typeof window.componentLoader.loadComponents === 'function') {
        try {
          await window.componentLoader.loadComponents();
          // Wait a bit for components to initialize
          await new Promise(resolve => setTimeout(resolve, 200));
        } catch (error) {
          console.error('❌ Error loading components:', error);
        }
      }

      // Wait for modal component to be available
      let attempts = 0;
      while (attempts < 20 && !window.modalComponent && !document.getElementById('loginModal')) {
        await new Promise(resolve => setTimeout(resolve, 100));
        attempts++;
      }
    }

    /**
     * Ensure modal exists in DOM
     */
    ensureModalExists() {
      let authContainer = document.getElementById('auth-container');
      if (!authContainer) {
        authContainer = document.createElement('div');
        authContainer.id = 'auth-container';
        document.body.appendChild(authContainer);
      }

      // Check if login modal exists
      if (!authContainer.querySelector('#loginModal')) {
        // Try to create modal component
        if (window.Modal && !window.modalComponent) {
          try {
            const modalComponent = new window.Modal();
            modalComponent.render(authContainer).then(() => {
              window.modalComponent = modalComponent;
              console.log('✅ Modal component created and rendered');
            });
          } catch (error) {
            console.error('❌ Error creating modal component:', error);
            // Fallback: create simple modal HTML
            this.createModalFallback();
          }
        } else {
          // Fallback: create simple modal HTML
          this.createModalFallback();
        }
      }
    }

    /**
     * Create modal fallback if component not available
     */
    createModalFallback() {
      let modalContainer = document.getElementById('auth-container');
      if (!modalContainer) {
        modalContainer = document.createElement('div');
        modalContainer.id = 'auth-container';
        document.body.appendChild(modalContainer);
      }

      if (!modalContainer.querySelector('#loginModal')) {
        // Use the same HTML structure as Modal component
        const modalHTML = `
          <div id="loginModal" class="modal">
            <div class="modal-content">
              <span class="close-btn close-login">&times;</span>
              <h2 class="login-title">Log In</h2>
              <label>Email</label>
              <input type="email" id="loginEmail" placeholder="email@gmail.com">
              <label>Password</label>
              <input type="password" id="loginPassword" placeholder="Masukkan Password">
              <button class="login-btn" id="loginBtn">LOG IN</button>
              <div class="login-footer">
                <a href="#" class="forgot">Lupa Sandi?</a>
                <p>Belum Memiliki Akun? <a href="#" class="signup-link">Sign Up Di Sini</a></p>
              </div>
            </div>
          </div>
        `;
        modalContainer.innerHTML = modalHTML;
        
        // Initialize basic modal functionality
        const loginModal = modalContainer.querySelector('#loginModal');
        const closeBtn = modalContainer.querySelector('.close-login');
        
        if (closeBtn) {
          closeBtn.addEventListener('click', () => {
            if (loginModal) {
              loginModal.classList.remove('show');
              loginModal.style.display = 'none';
            }
          });
        }
        
        // Close on outside click
        if (loginModal) {
          loginModal.addEventListener('click', (e) => {
            if (e.target === loginModal) {
              loginModal.classList.remove('show');
              loginModal.style.display = 'none';
            }
          });
        }
        
        console.log('✅ Fallback modal created');
      }
      
      // Show the modal
      const loginModal = modalContainer.querySelector('#loginModal');
      if (loginModal) {
        loginModal.classList.add('show');
        loginModal.style.display = 'flex';
        // Focus first input
        const firstInput = loginModal.querySelector('input');
        if (firstInput) {
          setTimeout(() => firstInput.focus(), 100);
        }
      }
    }

    /**
     * Check authentication status
     */
    checkAuth() {
      if (window.stateManager) {
        const user = window.stateManager.getState('user');
        return user !== null && user !== undefined;
      }
      
      if (typeof Storage !== 'undefined' && Storage.get) {
        return Storage.get('isLoggedIn') === true;
      }
      
      return false;
    }

    /**
     * Update cart count badge
     */
    async updateCartCount() {
      const cartIcon = this.container?.querySelector('a[href*="cart"]');
      if (!cartIcon) return;

      try {
        const token = Storage?.get ? Storage.get('token') : localStorage.getItem('token');
        if (!token) {
          // User not logged in, hide badge
          const badge = cartIcon.querySelector('.cart-badge');
          if (badge) badge.remove();
          return;
        }

        // Get cart count from API
        if (typeof cartService !== 'undefined' && cartService) {
          const response = await cartService.getCart();
          const items = response?.data?.items || response?.items || [];
          const cartCount = items.reduce((sum, item) => sum + (item.quantity || 1), 0);

          // Update badge
          let badge = cartIcon.querySelector('.cart-badge');
          if (cartCount > 0) {
            if (!badge) {
              badge = document.createElement('span');
              badge.className = 'cart-badge';
              badge.style.cssText = `
                position: absolute;
                top: -5px;
                right: -5px;
                background: #e74c3c;
                color: white;
                border-radius: 50%;
                width: 20px;
                height: 20px;
                font-size: 12px;
                display: flex;
                align-items: center;
                justify-content: center;
              `;
              cartIcon.style.position = 'relative';
              cartIcon.appendChild(badge);
            }
            badge.textContent = cartCount > 99 ? '99+' : cartCount.toString();
            badge.style.display = 'flex';
          } else {
            if (badge) badge.remove();
          }
        } else {
          // Fallback: try again after a delay
          setTimeout(() => {
            if (typeof cartService !== 'undefined' && cartService) {
              this.updateCartCount();
            }
          }, 500);
        }
      } catch (error) {
        console.warn('⚠️ Error updating cart count:', error);
        // Hide badge on error
        const badge = cartIcon?.querySelector('.cart-badge');
        if (badge) badge.remove();
      }
    }

    /**
     * Navigate to path
     */
    navigate(path) {
      if (window.router) {
        window.router.go(path);
      } else {
        window.location.href = path;
      }
    }

    /**
     * Render fallback header
     */
    renderFallback(container) {
      container.innerHTML = `
        <div class="top-bar">
          Place an order online for Delivery or Pick Up, or contact us at +62 812 3456 7890
        </div>
        <header>
          <h1 class="logo"><a href="/index.html" style="text-decoration: none; color: inherit;">Fairy Garden</a></h1>
          <nav>
            <ul>
              <li><a href="/index.html">Home</a></li>
              <li class="dropdown">
                <a href="#" class="dropbtn">Occasions</a>
                <ul class="dropdown-menu">
                  <li><a href="/occasions.html?category=birthday">Birthday</a></li>
                  <li><a href="/occasions.html?category=mothersday">Mother's Day</a></li>
                  <li><a href="/occasions.html?category=justbecause">Just Because</a></li>
                  <li><a href="/occasions.html?category=anniversary">Anniversary</a></li>
                  <li><a href="/occasions.html?category=graduation">Graduation</a></li>
                  <li><a href="/occasions.html">Explore All Occasions</a></li>
                </ul>
              </li>
              <li><a href="/about.html">About Us</a></li>
            </ul>
          </nav>
          <div class="header-icons">
            <a id="userButton" href="#">
              <i class="fa-regular fa-user"></i>
            </a>
            <a href="/cart.html">
              <i class="fa-solid fa-cart-shopping"></i>
            </a>
          </div>
        </header>
      `;
      this.init();
    }

    /**
     * Update header state (e.g., after login/logout)
     */
    update() {
      if (this.initialized && this.container) {
        this.updateCartCount();
        // Re-initialize to update user icon behavior
        this.init();
      }
    }
  }

  // Export component
  if (typeof window.Header === 'undefined') {
    window.Header = Header;
  }
})();

