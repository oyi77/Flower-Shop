/**
 * Navigation Utility - Best Practice JavaScript
 * Ensures all navigation links work properly
 * SOLID: Single Responsibility - handles only navigation
 */

(function() {
  'use strict';

  class NavigationHelper {
    constructor() {
      this.init();
    }

    init() {
      // Initialize when DOM is ready
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
          this.setupNavigation();
        });
      } else {
        this.setupNavigation();
      }

      // Reinitialize on page navigation
      window.addEventListener('pageLoad', () => {
        setTimeout(() => this.setupNavigation(), 100);
      });
    }

    setupNavigation() {
      // Setup all navigation links
      this.setupLinks();
      
      // Setup dropdown menus
      this.setupDropdowns();
      
      // Setup user icon
      this.setupUserIcon();
      
      // Setup cart icon
      this.setupCartIcon();
    }

    setupLinks() {
      // Get all navigation links
      const links = document.querySelectorAll('a[href]');
      
      links.forEach(link => {
        const href = link.getAttribute('href');
        
        // Skip external links, anchors, and special links
        if (href.startsWith('http') || 
            href.startsWith('mailto:') || 
            href.startsWith('tel:') ||
            href.startsWith('#') ||
            link.hasAttribute('data-external') ||
            link.hasAttribute('download')) {
          return;
        }

        // Skip dropdown toggles (handled separately)
        if (href === '#' || href === 'javascript:void(0)') {
          return;
        }

        // Ensure proper path format
        const normalizedHref = this.normalizePath(href);
        if (normalizedHref !== href) {
          link.setAttribute('href', normalizedHref);
        }

        // Add click handler for logging (optional)
        link.addEventListener('click', (e) => {
          console.log('🔗 Navigation:', normalizedHref);
        });
      });
    }

    setupDropdowns() {
      const dropdowns = document.querySelectorAll('.dropdown');
      
      dropdowns.forEach(dropdown => {
        const dropbtn = dropdown.querySelector('.dropbtn');
        const menu = dropdown.querySelector('.dropdown-menu');
        
        if (!dropbtn || !menu) return;

        // Remove existing handlers by cloning
        const newDropbtn = dropbtn.cloneNode(true);
        dropbtn.parentNode.replaceChild(newDropbtn, dropbtn);

        // Toggle dropdown on click
        newDropbtn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          
          // Close other dropdowns
          dropdowns.forEach(dd => {
            if (dd !== dropdown) {
              dd.classList.remove('active');
            }
          });
          
          // Toggle current dropdown
          dropdown.classList.toggle('active');
        });

        // Close on outside click
        document.addEventListener('click', (e) => {
          if (!dropdown.contains(e.target)) {
            dropdown.classList.remove('active');
          }
        });

        // Close on menu item click
        const menuItems = menu.querySelectorAll('a');
        menuItems.forEach(item => {
          item.addEventListener('click', () => {
            dropdown.classList.remove('active');
          });
        });
      });
    }

    setupUserIcon() {
      const userIcon = document.querySelector('#userButton') ||
                       document.querySelector('.fa-user')?.parentElement;
      
      if (!userIcon) return;

      // Remove existing handlers
      const newUserIcon = userIcon.cloneNode(true);
      userIcon.parentNode.replaceChild(newUserIcon, userIcon);

      newUserIcon.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        
        const isLoggedIn = (typeof authService !== 'undefined' && authService.isAuthenticated()) ||
                          Storage.get('isLoggedIn') === true ||
                          localStorage.getItem('isLoggedIn') === 'true';

        if (isLoggedIn) {
          this.navigate('/profile.html');
        } else {
          this.openLoginModal();
        }
      });
    }

    setupCartIcon() {
      const cartIcon = document.querySelector('a[href*="cart"]');
      if (!cartIcon) return;

      cartIcon.addEventListener('click', (e) => {
        // Allow normal navigation, just ensure path is correct
        const href = cartIcon.getAttribute('href');
        if (!href.startsWith('/')) {
          e.preventDefault();
          this.navigate('/cart.html');
        }
      });
    }

    normalizePath(path) {
      // Remove leading/trailing slashes except for root
      if (path === '/' || path === '/index.html') {
        return '/index.html';
      }
      
      // Ensure .html extension for internal pages
      const htmlPages = [
        'index', 'occasions', 'about', 'cart', 'product-detail',
        'profile', 'checkout', 'search', 'viewall', 'admin',
        'admin-order', 'login', 'signup', 'ubahsandi'
      ];
      
      const pathWithoutExt = path.replace(/\.html$/, '').replace(/^\//, '');
      
      if (htmlPages.includes(pathWithoutExt)) {
        return '/' + pathWithoutExt + '.html';
      }
      
      // Keep query strings
      if (path.includes('?')) {
        const [base, query] = path.split('?');
        const normalizedBase = this.normalizePath(base);
        return normalizedBase + '?' + query;
      }
      
      return path.startsWith('/') ? path : '/' + path;
    }

    navigate(path) {
      const normalizedPath = this.normalizePath(path);
      window.location.href = normalizedPath;
    }

    openLoginModal() {
      const loginModal = document.getElementById('loginModal');
      if (loginModal) {
        loginModal.classList.add('show');
        loginModal.style.display = 'flex';
      } else {
        // Modal not loaded yet, try loading it
        console.warn('Login modal not found, redirecting to login page');
        this.navigate('/login.html');
      }
    }
  }

  // Initialize navigation helper
  if (typeof window.NavigationHelper === 'undefined') {
    window.NavigationHelper = NavigationHelper;
    
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => {
        window.navigationHelper = new NavigationHelper();
      });
    } else {
      window.navigationHelper = new NavigationHelper();
    }
  }
})();

