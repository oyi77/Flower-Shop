/**
 * HomePage Controller - Home page logic for SPA
 * SOLID: Single Responsibility - home page only
 */

(function() {
  'use strict';

  class HomePage {
    constructor() {
      this.container = null;
      this.products = [];
      this.initialized = false;
    }

    /**
     * Mount page (called when page loads)
     * @param {HTMLElement} container - Page container
     */
    async mount(container) {
      this.container = container;
      console.log('🏠 HomePage: Mounting...');

      try {
        await this.loadProducts();
        this.render();
        this.attachEventListeners();
        this.initialized = true;
        console.log('✅ HomePage: Mounted successfully');
      } catch (error) {
        console.error('❌ HomePage: Mount error:', error);
        this.renderError();
      }
    }

    /**
     * Unmount page (called when navigating away)
     */
    unmount() {
      this.detachEventListeners();
      this.container = null;
      this.initialized = false;
      console.log('🏠 HomePage: Unmounted');
    }

    /**
     * Load products
     */
    async loadProducts() {
      const defaultProducts = [
        { id: "rose-harmony", name: "Rose Harmony", category: "Birthday", stock: 15, price: 250000, img: "https://i.pinimg.com/1200x/68/a1/48/68a14894f37c6659176c61a20a57bb0d.jpg", sold: 90 },
        { id: "lily-blossom", name: "Lily Blossom", category: "Mother's Day", stock: 20, price: 275000, img: "https://i.pinimg.com/736x/99/e2/ab/99e2ab5199035c32e4a4b1f564e76d0c.jpg", sold: 100 },
        { id: "tulip-delight", name: "Tulip Delight", category: "Graduation", stock: 12, price: 300000, img: "https://i.pinimg.com/736x/bd/6a/ec/bd6aec14520f3b5763ac221063db719e.jpg", sold: 60},
        { id: "peony-grace", name: "Peony Grace", category: "Anniversary", stock: 18, price: 285000, img: "https://i.pinimg.com/736x/84/86/2b/84862b87ef673479e8487f2dd549c75e.jpg", sold: 110 },
        { id: "sunflower-joy", name: "Sunflower Joy", category: "Birthday", stock: 25, price: 260000, img: "https://i.pinimg.com/1200x/93/ab/8c/93ab8c4747d23016d3b6cbc1194c0a63.jpg", sold: 80 },
        { id: "daisy-charm", name: "Daisy Charm", category: "Birthday", stock: 30, price: 230000, img: "https://i.pinimg.com/736x/1e/df/fb/1edffbba617cbfe9c3576aead8e823ee.jpg", sold: 95 },
        { id: "orchid-dream", name: "Orchid Dream", category: "Just Because", stock: 10, price: 350000, img: "https://i.pinimg.com/1200x/14/2f/b2/142fb23313806b79364dd24c19447b8a.jpg", sold: 30},
        { id: "carnation-bliss", name: "Carnation Bliss", category: "Mother's Day", stock: 22, price: 240000, img: "https://i.pinimg.com/1200x/9e/71/1e/9e711e33e43ad8a805459c941bd8ff01.jpg", sold: 75 }
      ];

      try {
        // Try API first
        if (window.productService) {
          const apiProducts = await window.productService.getFeatured();
          if (apiProducts && Array.isArray(apiProducts) && apiProducts.length > 0) {
            this.products = apiProducts.slice(0, 8);
            console.log('✅ HomePage: Loaded products from API');
            return;
          }
        }

        // Fallback to localStorage
        const stored = JSON.parse(localStorage.getItem('products') || '[]');
        this.products = (stored && stored.length > 0) ? stored.slice(0, 8) : defaultProducts;
        console.log('✅ HomePage: Loaded products from localStorage/default');
      } catch (error) {
        console.warn('⚠️ HomePage: Error loading products, using defaults:', error);
        this.products = defaultProducts;
      }
    }

    /**
     * Render page
     */
    render() {
      if (!this.container) return;

      // Ensure all required sections exist (hero, promises, popular, testimonials, footer)
      this.ensureSections();

      // Find or create products grid (avoid duplicates)
      let grid = this.container.querySelector('.products-grid');
      if (!grid) {
        // Check if popular section exists
        let section = this.container.querySelector('.popular');
        if (!section) {
          section = document.createElement('section');
          section.className = 'popular';
          // Add title if not exists
          if (!section.querySelector('.section-title')) {
            const title = document.createElement('h2');
            title.className = 'section-title';
            title.textContent = 'Our Most Popular Bouquets';
            section.appendChild(title);
          }
          // Insert after promises section if it exists, otherwise append
          const promisesSection = this.container.querySelector('.promises');
          if (promisesSection && promisesSection.nextSibling) {
            this.container.insertBefore(section, promisesSection.nextSibling);
          } else {
            this.container.appendChild(section);
          }
        }
        
        // Check if grid exists in section
        grid = section.querySelector('.products-grid');
        if (!grid) {
          grid = document.createElement('div');
          grid.className = 'products-grid';
          grid.id = 'popular-products-grid';
          section.appendChild(grid);
        }
      }
      
      // Remove any duplicate grids (keep only the first one)
      const allGrids = this.container.querySelectorAll('.products-grid');
      if (allGrids.length > 1) {
        // Keep the first one, remove others
        for (let i = 1; i < allGrids.length; i++) {
          allGrids[i].remove();
        }
        grid = this.container.querySelector('.products-grid');
      }

      // Render products (only update the grid content, don't remove other sections)
      if (window.ProductCard && grid) {
        grid.innerHTML = window.ProductCard.renderGrid(this.products, {
          showSold: false
        });
      } else if (grid) {
        // Fallback rendering
        grid.innerHTML = this.products.map(p => `
          <div class="product-card">
            <a href="/product-detail.html?id=${p.id}">
              <img src="${p.img || p.image_url || p.gambar}" alt="${p.name || p.nama}">
              <b>${p.name || p.nama}</b>
              <div>Rp. ${(p.price || p.harga || 0).toLocaleString('id-ID')}</div>
            </a>
          </div>
        `).join('');
      }
      
      console.log('✅ HomePage: Rendered products, ensured all sections exist');
    }

    /**
     * Ensure all required sections exist
     */
    ensureSections() {
      // Hero section
      if (!this.container.querySelector('.hero')) {
        const heroSection = document.createElement('section');
        heroSection.className = 'hero';
        heroSection.innerHTML = `
          <div class="hero-content">
            <div class="search-container">
              <input type="text" id="homeSearchInput" name="query" placeholder="Search..." class="search-input" autocomplete="new-password" autocorrects="off" autocapitalize="off" spellcheck="false">
              <button type="button" id="homeSearchBtn" class="search-icon" aria-label="Search">
                <i class="fa-solid fa-magnifying-glass"></i>
              </button>
            </div>
          </div>
        `;
        this.container.insertBefore(heroSection, this.container.firstChild);
      }

      // Promises section
      if (!this.container.querySelector('.promises')) {
        const promisesSection = document.createElement('section');
        promisesSection.className = 'promises';
        promisesSection.innerHTML = `
          <h2 class="section-title">Our Promises</h2>
          <div class="promises-grid">
            <div class="promise">
              <div class="circle">💐</div>
              <p>Freshness Guaranteed</p>
            </div>
            <div class="promise">
              <div class="circle">⏰</div>
              <p>On-Time Delivery</p>
            </div>
            <div class="promise">
              <div class="circle">🤍</div>
              <p>Personal Touch in Every Bouquet</p>
            </div>
            <div class="promise">
              <div class="circle">🌸</div>
              <p>Satisfaction & Care</p>
            </div>
          </div>
        `;
        const hero = this.container.querySelector('.hero');
        if (hero && hero.nextSibling) {
          this.container.insertBefore(promisesSection, hero.nextSibling);
        } else {
          this.container.appendChild(promisesSection);
        }
      }

      // Testimonials section
      if (!this.container.querySelector('.testimonials')) {
        const testimonialsSection = document.createElement('section');
        testimonialsSection.className = 'testimonials';
        testimonialsSection.innerHTML = `
          <h2 class="section-title">What Our Customers Say</h2>
          <div class="testimonial-carousel">
            <div class="testimonial-card">
              <p>"Bunga-bunga dari Fairy Garden selalu segar dan indah. Pelayanan cepat dan ramah!"</p>
              <b>- Sarah W.</b>
            </div>
            <div class="testimonial-card">
              <p>"Sangat puas dengan pesanan saya! Pengiriman tepat waktu dan bunganya persis seperti di gambar."</p>
              <b>- David L.</b>
            </div>
            <div class="testimonial-card">
              <p>"Pilihan bunga yang beragam dan kualitasnya tidak pernah mengecewakan. Sangat direkomendasikan!"</p>
              <b>- Emily R.</b>
            </div>
          </div>
        `;
        const popular = this.container.querySelector('.popular');
        if (popular && popular.nextSibling) {
          this.container.insertBefore(testimonialsSection, popular.nextSibling);
        } else {
          this.container.appendChild(testimonialsSection);
        }
      }

      // Footer
      if (!this.container.querySelector('footer')) {
        const footer = document.createElement('footer');
        footer.innerHTML = `
          <p><b>YOU CAN FIND US ON</b></p>
          <p>
            <i class="fa-brands fa-instagram"></i> @fairygarden &nbsp;&nbsp;
            <i class="fa-regular fa-envelope"></i> fairygarden@gmail.com
          </p>
        `;
        this.container.appendChild(footer);
      }

      // Attach search event listeners
      this.attachSearchListeners();
    }

    /**
     * Attach search event listeners
     */
    attachSearchListeners() {
      const searchInput = this.container.querySelector('#homeSearchInput');
      const searchBtn = this.container.querySelector('#homeSearchBtn');
      
      if (searchInput && searchBtn) {
        // Remove existing listeners
        const newInput = searchInput.cloneNode(true);
        const newBtn = searchBtn.cloneNode(true);
        searchInput.parentNode.replaceChild(newInput, searchInput);
        searchBtn.parentNode.replaceChild(newBtn, searchBtn);

        // Add search handler
        const handleSearch = () => {
          const query = newInput.value.trim();
          if (query) {
            if (window.router) {
              window.router.navigate(`/search.html?q=${encodeURIComponent(query)}`, true);
            } else {
              window.location.href = `/search.html?q=${encodeURIComponent(query)}`;
            }
          }
        };

        newBtn.addEventListener('click', handleSearch);
        newInput.addEventListener('keypress', (e) => {
          if (e.key === 'Enter') {
            handleSearch();
          }
        });
      }
    }

    /**
     * Attach event listeners
     */
    attachEventListeners() {
      // Product card clicks are handled by router (link interception)
      // Add any page-specific event listeners here
    }

    /**
     * Detach event listeners
     */
    detachEventListeners() {
      // Cleanup if needed
    }

    /**
     * Render error state
     */
    renderError() {
      if (this.container) {
        const grid = this.container.querySelector('.products-grid');
        if (grid) {
          grid.innerHTML = '<p style="grid-column: 1 / -1; text-align: center; padding: 40px;">Failed to load products. Please refresh the page.</p>';
        }
      }
    }
  }

  // Export page controller
  if (typeof window.HomePage === 'undefined') {
    window.HomePage = HomePage;
  }
})();

