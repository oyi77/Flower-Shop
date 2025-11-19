/**
 * Page Loader Utility - Best Practice JavaScript
 * Handles consistent loading of header, modal, and shared components
 * SOLID: Single Responsibility - handles only page component loading
 * DRY: Centralized component loading logic
 */

(function() {
  'use strict';

  class PageLoader {
    constructor() {
      this.headerLoaded = false;
      this.modalLoaded = false;
      this.init();
    }

    init() {
      // Load components when DOM is ready
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
          this.loadComponents();
        });
      } else {
        this.loadComponents();
      }

      // Reload components on page navigation
      window.addEventListener('pageLoad', () => {
        this.loadComponents();
      });
    }

    async loadComponents() {
      // Ensure toast.js is loaded first (components may use it)
      if (!window.toast && !document.querySelector('script[src="/assets/js/utils/toast.js"]')) {
        await new Promise((resolve, reject) => {
          const script = document.createElement('script');
          script.src = '/assets/js/utils/toast.js';
          script.async = false;
          script.onload = resolve;
          script.onerror = () => {
            console.warn('⚠️ Failed to load toast.js, continuing anyway');
            resolve(); // Don't reject, just continue
          };
          document.head.appendChild(script);
        });
      }

      // In SPA mode, wait for components to be available first
      const isSPAMode = localStorage.getItem('use_spa') !== 'false';
      
      if (isSPAMode) {
        // Try to load componentLoader if not already loaded
        if (!window.componentLoader && !document.querySelector('script[src="/assets/js/core/componentLoader.js"]')) {
          const script = document.createElement('script');
          script.src = '/assets/js/core/componentLoader.js';
          script.async = false;
          document.head.appendChild(script);
          
          // Wait for componentLoader to initialize
          let attempts = 0;
          while (attempts < 50 && !window.componentLoader) {
            await new Promise(resolve => setTimeout(resolve, 100));
            attempts++;
          }
          
          // Load components via componentLoader
          if (window.componentLoader) {
            await window.componentLoader.loadComponents();
          }
        }
        
        // Wait for Header and Modal components to be available
        let attempts = 0;
        const maxAttempts = 100; // 10 seconds max wait
        while (attempts < maxAttempts) {
          if (window.Header && window.Modal) {
            console.log('✅ Components available, using component-based loading');
            break;
          }
          await new Promise(resolve => setTimeout(resolve, 100));
          attempts++;
        }

        // If components still not available after waiting, log warning but continue
        if (!window.Header || !window.Modal) {
          console.warn('⚠️ Components not available after waiting, will use fallback');
        }
      }

      await Promise.all([
        this.loadHeader(),
        this.loadModal()
      ]);
    }

    async loadHeader() {
      const container = document.getElementById('header-container');
      if (!container) {
        console.warn('⚠️ header-container not found');
        return;
      }

      if (container.dataset.loaded === 'true' && this.headerLoaded) {
        return;
      }

      try {
        // Try using Header component first (preferred in SPA mode)
        if (window.Header) {
          const headerComponent = new window.Header();
          await headerComponent.render(container);
          window.headerComponent = headerComponent;
          this.headerLoaded = true;
          container.dataset.loaded = 'true';
          console.log('✅ Header loaded via component');
          return;
        }

        // Check if we're in SPA mode - if so, don't fetch HTML (causes redirect loops)
        const isSPAMode = localStorage.getItem('use_spa') !== 'false';
        if (isSPAMode) {
          console.warn('⚠️ Header component not available in SPA mode, creating fallback');
          this.createHeaderFallback(container);
          return;
        }

        // Fallback to direct HTML fetch (only in non-SPA mode)
        const response = await fetch('/header.html');
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const html = await response.text();
        if (!html || html.trim() === '') {
          throw new Error('Header HTML is empty');
        }

        // Parse HTML
        const parser = new DOMParser();
        const doc = parser.parseFromString(html, 'text/html');
        
        // Extract header content
        const headerEl = doc.querySelector('header');
        const topBar = doc.querySelector('.top-bar');
        
        if (headerEl || topBar) {
          container.innerHTML = '';
          if (topBar) container.appendChild(topBar.cloneNode(true));
          if (headerEl) container.appendChild(headerEl.cloneNode(true));
        } else {
          // Fallback: use raw HTML
          container.innerHTML = html;
        }

        container.dataset.loaded = 'true';
        this.headerLoaded = true;

        // Initialize header functionality
        this.initHeader();

        console.log('✅ Header loaded');
      } catch (error) {
        console.error('❌ Error loading header:', error);
        this.createHeaderFallback(container);
      }
    }

    initHeader() {
      const headerContainer = document.getElementById('header-container');
      if (!headerContainer) return;

      // User icon handler
      const userIcon = headerContainer.querySelector('#userButton') ||
                       headerContainer.querySelector('.fa-user')?.parentElement;
      
      if (userIcon) {
        // Remove existing listeners by cloning
        const newUserIcon = userIcon.cloneNode(true);
        userIcon.parentNode.replaceChild(newUserIcon, userIcon);

        newUserIcon.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          
          const isLoggedIn = (typeof authService !== 'undefined' && authService.isAuthenticated()) ||
                            Storage.get('isLoggedIn') === true;

          if (isLoggedIn) {
            this.navigate('/profile.html');
          } else {
            this.openLoginModal();
          }
        });
      }

      // Dropdown menu handler
      const dropdowns = headerContainer.querySelectorAll('.dropdown');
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

      // Cart icon handler
      const cartIcon = headerContainer.querySelector('a[href*="cart"]');
      if (cartIcon) {
        cartIcon.addEventListener('click', (e) => {
          e.preventDefault();
          this.navigate('/cart.html');
        });
      }
    }

    async loadModal() {
      const container = document.getElementById('auth-container');
      if (!container) {
        console.warn('⚠️ auth-container not found');
        return;
      }

      if (container.dataset.loaded === 'true' && this.modalLoaded) {
        return;
      }

      try {
        // Try using Modal component first (preferred in SPA mode)
        if (window.Modal) {
          const modalComponent = new window.Modal();
          await modalComponent.render(container);
          window.modalComponent = modalComponent;
          this.modalLoaded = true;
          container.dataset.loaded = 'true';
          console.log('✅ Modal loaded via component');
          return;
        }

        // Check if we're in SPA mode - if so, don't fetch HTML (causes redirect loops)
        const isSPAMode = localStorage.getItem('use_spa') !== 'false';
        if (isSPAMode) {
          console.warn('⚠️ Modal component not available in SPA mode, skipping modal load');
          // Modal is optional, so we can continue without it
          container.dataset.loaded = 'true';
          this.modalLoaded = true;
          return;
        }

        // Fallback to direct HTML fetch (only in non-SPA mode)
        const response = await fetch('/modal-auth.html');
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const html = await response.text();
        container.innerHTML = html;
        container.dataset.loaded = 'true';
        this.modalLoaded = true;

        // Execute inline scripts
        const scripts = container.querySelectorAll('script:not([src])');
        scripts.forEach(oldScript => {
          if (oldScript.textContent) {
            const newScript = document.createElement('script');
            newScript.textContent = oldScript.textContent;
            document.body.appendChild(newScript);
          }
        });

        // Initialize modal functionality
        this.initModal();

        console.log('✅ Modal loaded');
      } catch (error) {
        console.error('❌ Error loading modal:', error);
      }
    }

    initModal() {
      const loginModal = document.getElementById('loginModal');
      const signupModal = document.getElementById('signupModal');
      const forgotModal = document.getElementById('forgotModal');

      if (!loginModal || !signupModal) return;

      // Close buttons
      const closeBtns = document.querySelectorAll('.close-btn');
      closeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          this.closeAllModals();
        });
      });

      // Modal links
      const signupLinks = document.querySelectorAll('.signup-link');
      signupLinks.forEach(link => {
        link.addEventListener('click', (e) => {
          e.preventDefault();
          this.closeAllModals();
          signupModal.classList.add('show');
        });
      });

      const loginLinks = document.querySelectorAll('.login-link');
      loginLinks.forEach(link => {
        link.addEventListener('click', (e) => {
          e.preventDefault();
          this.closeAllModals();
          loginModal.classList.add('show');
        });
      });

      const forgotLinks = document.querySelectorAll('.forgot');
      forgotLinks.forEach(link => {
        link.addEventListener('click', (e) => {
          e.preventDefault();
          this.closeAllModals();
          forgotModal.classList.add('show');
        });
      });

      // Close on outside click
      [loginModal, signupModal, forgotModal].forEach(modal => {
        if (modal) {
          modal.addEventListener('click', (e) => {
            if (e.target === modal) {
              this.closeAllModals();
            }
          });
        }
      });
    }

    openLoginModal() {
      const loginModal = document.getElementById('loginModal');
      if (loginModal) {
        this.closeAllModals();
        loginModal.classList.add('show');
        loginModal.style.display = 'flex';
      }
    }

    closeAllModals() {
      const modals = ['loginModal', 'signupModal', 'forgotModal'];
      modals.forEach(id => {
        const modal = document.getElementById(id);
        if (modal) {
          modal.classList.remove('show');
          modal.style.display = 'none';
        }
      });
    }

    createHeaderFallback(container) {
      console.warn('⚠️ Creating header fallback');
      container.innerHTML = `
        <div class="top-bar">
          Place an order online for Delivery or Pick Up, or contact us at +62 812 3456 7890
        </div>
        <header>
          <h1 class="logo">Fairy Garden</h1>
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
      container.dataset.loaded = 'true';
      this.initHeader();
    }

    navigate(path) {
      if (typeof window.navigation !== 'undefined') {
        window.navigation.go(path);
      } else {
        window.location.href = path;
      }
    }
  }

  // Initialize page loader
  if (typeof window.PageLoader === 'undefined') {
    window.PageLoader = PageLoader;
    
    // Create singleton instance
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => {
        window.pageLoader = new PageLoader();
      });
    } else {
      window.pageLoader = new PageLoader();
    }
  }
})();

