/**
 * SearchPage Controller - Search page logic for SPA
 * SOLID: Single Responsibility - search page only
 */

(function() {
  'use strict';

  class SearchPage {
    constructor() {
      this.container = null;
      this.products = [];
      this.query = '';
      this.initialized = false;
    }

    /**
     * Mount page
     * @param {HTMLElement} container - Page container
     * @param {Object} params - Route parameters
     * @param {string} query - Query string
     */
    async mount(container, params = {}, query = '') {
      this.container = container;
      console.log('🔍 SearchPage: Mounting...', { params, query });

      try {
        // Extract query from URL
        this.query = this.getQueryFromURL(query);
        
        await this.loadProducts();
        this.render();
        this.attachEventListeners();
        this.initialized = true;
        console.log('✅ SearchPage: Mounted successfully');
      } catch (error) {
        console.error('❌ SearchPage: Mount error:', error);
        this.renderError();
      }
    }

    /**
     * Unmount page
     */
    unmount() {
      this.detachEventListeners();
      this.container = null;
      this.initialized = false;
      console.log('🔍 SearchPage: Unmounted');
    }

    /**
     * Get query from URL
     */
    getQueryFromURL(queryString) {
      if (!queryString) {
        queryString = window.location.search;
      }
      
      const urlParams = new URLSearchParams(queryString);
      let query = urlParams.get('q');
      
      if (!query && queryString) {
        const match = queryString.match(/[?&]q=([^&]*)/);
        if (match && match[1]) {
          try {
            query = decodeURIComponent(match[1]);
          } catch (e) {
            query = match[1];
          }
        }
      }
      
      return (query || '').trim();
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
        if (window.productService) {
          const apiProducts = await window.productService.getAll();
          if (apiProducts && Array.isArray(apiProducts) && apiProducts.length > 0) {
            this.products = apiProducts;
            console.log('✅ SearchPage: Loaded products from API');
            return;
          }
        }

        const stored = JSON.parse(localStorage.getItem('products') || '[]');
        this.products = (stored && stored.length > 0) ? stored : defaultProducts;
        console.log('✅ SearchPage: Loaded products from localStorage/default');
      } catch (error) {
        console.warn('⚠️ SearchPage: Error loading products, using defaults:', error);
        this.products = defaultProducts;
      }
    }

    /**
     * Perform search
     */
    performSearch() {
      const originalQuery = this.query;
      const hasQuery = originalQuery && originalQuery.trim().length > 0;

      const searchTitle = this.container?.querySelector('#searchTitle');
      const searchGrid = this.container?.querySelector('#searchGrid');
      const searchInput = this.container?.querySelector('#searchInput');

      if (!searchTitle || !searchGrid) {
        console.warn('⚠️ SearchPage: Search elements not found');
        return;
      }

      // Populate search input
      if (searchInput && hasQuery) {
        searchInput.value = originalQuery;
      }

      // Filter products
      let results = [];
      if (hasQuery) {
        const query = originalQuery.toLowerCase().trim();
        results = this.products.filter(p => {
          const name = (p.name || p.nama || '').toLowerCase();
          const id = (p.id || p.slug || '').toLowerCase();
          const category = (p.category || p.category_name || p.category_slug || '').toLowerCase();
          const description = (p.description || p.deskripsi || '').toLowerCase();
          return name.includes(query) || id.includes(query) || category.includes(query) || description.includes(query);
        });
      }

      // Update title
      if (hasQuery) {
        searchTitle.textContent = `${results.length} Results for "${originalQuery}"`;
        
        // Render results
        if (results.length > 0) {
          if (window.ProductCard) {
            searchGrid.innerHTML = window.ProductCard.renderGrid(results);
          } else {
            searchGrid.innerHTML = results.map(p => `
              <a href="/product-detail.html?id=${p.id || p.slug}" class="product-card">
                <div class="product-box">
                  <img src="${p.img || p.image_url || p.gambar}" alt="${p.name || p.nama}">
                </div>
                <b>${p.name || p.nama}</b>
                <div>Rp. ${(p.price || p.harga || 0).toLocaleString('id-ID')}</div>
              </a>
            `).join('');
          }
        } else {
          searchGrid.innerHTML = `<p style="grid-column: 1 / -1; text-align: center; padding: 40px; font-size: 18px; color: #666;">No results found for "${originalQuery}".</p>`;
        }
      } else {
        searchTitle.textContent = 'No keyword entered.';
        searchGrid.innerHTML = '';
      }
    }

    /**
     * Render page
     */
    render() {
      if (!this.container) return;

      // Ensure search form exists
      let form = this.container.querySelector('#searchForm');
      let searchInput = this.container.querySelector('#searchInput');
      let searchBtn = this.container.querySelector('#searchBtn');
      let searchTitle = this.container.querySelector('#searchTitle');
      let searchGrid = this.container.querySelector('#searchGrid');

      if (!form) {
        // Create search form if it doesn't exist
        const section = document.createElement('section');
        section.className = 'search-section';
        section.innerHTML = `
          <form class="search-bar-container" id="searchForm">
            <input type="text" id="searchInput" name="q" placeholder="Search..." autocomplete="off">
            <button type="button" id="searchBtn"><i class="fa-solid fa-magnifying-glass"></i></button>
          </form>
          <h2 id="searchTitle">XX RESULTS FOR...</h2>
          <div id="searchGrid" class="products-grid"></div>
        `;
        this.container.appendChild(section);
        
        form = section.querySelector('#searchForm');
        searchInput = section.querySelector('#searchInput');
        searchBtn = section.querySelector('#searchBtn');
        searchTitle = section.querySelector('#searchTitle');
        searchGrid = section.querySelector('#searchGrid');
      }

      // Perform search
      this.performSearch();
    }

    /**
     * Handle search
     */
    handleSearch() {
      const searchInput = this.container?.querySelector('#searchInput');
      if (!searchInput) return;

      const keyword = searchInput.value.trim();
      if (!keyword || keyword.length === 0) {
        if (window.toast) {
          window.toast.warning('Please enter a search term');
        } else if (window.transitionManager) {
          window.transitionManager.showError('Please enter a search term');
        }
        searchInput.focus();
        return;
      }

      // Navigate to search with query
      const encodedKeyword = encodeURIComponent(keyword);
      if (window.router) {
        window.router.go(`/search.html?q=${encodedKeyword}`);
      } else {
        window.location.href = `/search.html?q=${encodedKeyword}`;
      }
    }

    /**
     * Attach event listeners
     */
    attachEventListeners() {
      const searchBtn = this.container?.querySelector('#searchBtn');
      const searchInput = this.container?.querySelector('#searchInput');
      const searchForm = this.container?.querySelector('#searchForm');

      if (searchBtn) {
        searchBtn.addEventListener('click', (e) => {
          e.preventDefault();
          this.handleSearch();
        });
      }

      if (searchInput) {
        searchInput.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            this.handleSearch();
          }
        });
      }

      if (searchForm) {
        searchForm.addEventListener('submit', (e) => {
          e.preventDefault();
          this.handleSearch();
        });
      }
    }

    /**
     * Detach event listeners
     */
    detachEventListeners() {
      // Cleanup handled by removing container
    }

    /**
     * Render error state
     */
    renderError() {
      if (this.container) {
        const searchGrid = this.container.querySelector('#searchGrid');
        if (searchGrid) {
          searchGrid.innerHTML = '<p style="grid-column: 1 / -1; text-align: center; padding: 40px;">Failed to load search. Please refresh the page.</p>';
        }
      }
    }
  }

  // Export page controller
  if (typeof window.SearchPage === 'undefined') {
    window.SearchPage = SearchPage;
  }
})();

