/**
 * OccasionsPage Controller - Occasions page logic for SPA
 * SOLID: Single Responsibility - occasions page only
 */

(function() {
  'use strict';

  class OccasionsPage {
    constructor() {
      this.container = null;
      this.products = [];
      this.filteredProducts = [];
      this.category = 'all';
      this.initialized = false;
      this.sortSelect = null;
    }

    /**
     * Mount page
     * @param {HTMLElement} container - Page container
     * @param {Object} params - Route parameters
     * @param {string} query - Query string
     */
    async mount(container, params = {}, query = '') {
      this.container = container;
      console.log('🎉 OccasionsPage: Mounting...', { params, query });

      try {
        // Extract category from query string
        this.category = this.getCategoryFromQuery(query);
        console.log('🎉 Category:', this.category);

        await this.loadProducts();
        this.render();
        this.attachEventListeners();
        this.initialized = true;
        console.log('✅ OccasionsPage: Mounted successfully');
      } catch (error) {
        console.error('❌ OccasionsPage: Mount error:', error);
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
      console.log('🎉 OccasionsPage: Unmounted');
    }

    /**
     * Get category from query string
     */
    getCategoryFromQuery(queryString) {
      if (!queryString) {
        queryString = window.location.search;
      }

      const urlParams = new URLSearchParams(queryString);
      let category = urlParams.get('category');

      if (!category && queryString) {
        const match = queryString.match(/[?&]category=([^&]*)/);
        if (match && match[1]) {
          try {
            category = decodeURIComponent(match[1]);
          } catch (e) {
            category = match[1];
          }
        }
      }

      const result = (category || '').toLowerCase().trim();
      return result || 'all';
    }

    /**
     * Load products
     */
    async loadProducts() {
      const defaultProducts = [
        { id: "rose-harmony", name: "Rose Harmony", price: 250000, category: "Birthday", img: "https://i.pinimg.com/1200x/68/a1/48/68a14894f37c6659176c61a20a57bb0d.jpg", sold: 90, stock: 15 },
        { id: "lily-blossom", name: "Lily Blossom", price: 275000, category: "Mother's Day", img: "https://i.pinimg.com/736x/99/e2/ab/99e2ab5199035c32e4a4b1f564e76d0c.jpg", sold: 100, stock: 20 },
        { id: "tulip-delight", name: "Tulip Delight", price: 300000, category: "Graduation", img: "https://i.pinimg.com/736x/bd/6a/ec/bd6aec14520f3b5763ac221063db719e.jpg", sold: 60, stock: 12 },
        { id: "peony-grace", name: "Peony Grace", price: 285000, category: "Anniversary", img: "https://i.pinimg.com/736x/84/86/2b/84862b87ef673479e8487f2dd549c75e.jpg", sold: 110, stock: 18 },
        { id: "sunflower-joy", name: "Sunflower Joy", price: 260000, category: "Birthday", img: "https://i.pinimg.com/1200x/93/ab/8c/93ab8c4747d23016d3b6cbc1194c0a63.jpg", sold: 80, stock: 25 },
        { id: "daisy-charm", name: "Daisy Charm", price: 230000, category: "Birthday", img: "https://i.pinimg.com/736x/1e/df/fb/1edffbba617cbfe9c3576aead8e823ee.jpg", sold: 95, stock: 30 },
        { id: "orchid-dream", name: "Orchid Dream", price: 350000, category: "Just Because", img: "https://i.pinimg.com/1200x/14/2f/b2/142fb23313806b79364dd24c19447b8a.jpg", sold: 30, stock: 10 },
        { id: "carnation-bliss", name: "Carnation Bliss", price: 240000, category: "Mother's Day", img: "https://i.pinimg.com/1200x/9e/71/1e/9e711e33e43ad8a805459c941bd8ff01.jpg", sold: 75, stock: 22 },
        { id: "lavender-love", name: "Lavender Love", price: 290000, category: "Just Because", img: "https://i.pinimg.com/736x/7c/ab/1c/7cab1c081e2211b0af3f765c540b3e78.jpg", sold: 50, stock: 15 },
        { id: "blossom-mist", name: "Blossom Mist", price: 320000, category: "Anniversary", img: "https://i.pinimg.com/1200x/78/a3/c6/78a3c641f7d072737f7863a717dceffb.jpg", sold: 45, stock: 10 },
        { id: "amber-bloom", name: "Amber Bloom", price: 310000, category: "Graduation", img: "https://i.pinimg.com/736x/49/9d/fb/499dfb1283be3f4302e4abcba2caa7f5.jpg", sold: 40, stock: 12 },
        { id: "jasmine-glow", name: "Jasmine Glow", price: 270000, category: "Just Because", img: "https://i.pinimg.com/1200x/46/46/71/4646713996cc34ab86615629f1b60289.jpg", sold: 60, stock: 20 },
        { id: "morning-dew", name: "Morning Dew", price: 260000, category: "Birthday", img: "https://i.pinimg.com/736x/d5/6d/23/d56d2305d1527fa33896572a2b18427c.jpg", sold: 70, stock: 18 },
        { id: "cherry-petal", name: "Cherry Petal", price: 255000, category: "Just Because", img: "https://i.pinimg.com/736x/e1/0b/ba/e10bbada0ece4c4c753717fe8b164f92.jpg", sold: 40, stock: 25 },
        { id: "garden-kiss", name: "Garden Kiss", price: 330000, category: "Birthday", img: "https://i.pinimg.com/736x/1f/56/0c/1f560c0c5d32f995047c2385301f2cb9.jpg", sold: 40, stock: 10 },
        { id: "magnolia-dream", name: "Magnolia Dream", price: 340000, category: "Just Because", img: "https://i.pinimg.com/1200x/c3/03/a4/c303a4f2e6ece3bbc1261debdff048ed.jpg", sold: 50, stock: 10 },
        { id: "sweet-pea", name: "Sweet Pea", price: 265000, category: "Anniversary", img: "https://i.pinimg.com/1200x/72/db/e4/72dbe498c634f83740944007f3a342eb.jpg", sold: 50, stock: 15 },
        { id: "spring-waltz", name: "Spring Waltz", price: 295000, category: "Anniversary", img: "https://i.pinimg.com/736x/7f/ac/b2/7facb2844c9179a9cd21f651e662233f.jpg", sold: 80, stock: 12 },
        { id: "evening-charm", name: "Evening Charm", price: 310000, category: "Graduation", img: "https://i.pinimg.com/1200x/7c/e7/77/7ce777fc884d61cb2bdb9b70c7e2b407.jpg", sold: 90, stock: 10 },
        { id: "peach-blossom", name: "Peach Blossom", price: 280000, category: "Mother's Day", img: "https://i.pinimg.com/1200x/3f/2e/13/3f2e131e40a21ee150c3dc15b1aeb0c3.jpg", sold: 45, stock: 15 }
      ];

      try {
        // Try API first
        if (window.productService) {
          const apiProducts = await window.productService.getAll();
          if (apiProducts && Array.isArray(apiProducts) && apiProducts.length > 0) {
            this.products = apiProducts;
            console.log('✅ OccasionsPage: Loaded products from API:', this.products.length);
            return;
          }
        }

        // Fallback to localStorage
        const stored = JSON.parse(localStorage.getItem('products') || '[]');
        this.products = (stored && stored.length > 0) ? stored : defaultProducts;
        console.log('✅ OccasionsPage: Loaded products from localStorage/default:', this.products.length);
      } catch (error) {
        console.warn('⚠️ OccasionsPage: Error loading products, using defaults:', error);
        this.products = defaultProducts;
      }
    }

    /**
     * Filter products by category
     */
    filterProducts() {
      if (this.category === 'all') {
        this.filteredProducts = [...this.products];
        console.log(`🎉 Showing all ${this.filteredProducts.length} products`);
        return;
      }

      // Normalize category for matching
      const normalizeCategory = (cat) => {
        if (!cat) return '';
        return String(cat).toLowerCase()
          .replace(/\s+/g, '')
          .replace(/'/g, '')
          .replace(/"/g, '')
          .trim();
      };

      const normalizedRequestCategory = normalizeCategory(this.category);
      console.log('🎉 Normalized request category:', normalizedRequestCategory);
      console.log('🎉 Total products to filter:', this.products.length);

      // Category mapping - map URL categories to product categories
      const categoryMap = {
        'mothersday': ['mothersday', "mother's day", 'mothers day', "Mother's Day"],
        'justbecause': ['justbecause', 'just because', 'Just Because'],
        'birthday': ['birthday', 'Birthday'],
        'anniversary': ['anniversary', 'Anniversary'],
        'graduation': ['graduation', 'Graduation']
      };

      const variations = categoryMap[normalizedRequestCategory] || [normalizedRequestCategory];
      console.log('🎉 Category variations to match:', variations);

      this.filteredProducts = this.products.filter(p => {
        // Get product category from various possible fields
        const productCategory = String(p.category || p.category_name || p.category_slug || '').toLowerCase();
        const normalizedProductCategory = normalizeCategory(productCategory);

        // Check exact match after normalization
        if (normalizedProductCategory === normalizedRequestCategory) {
          return true;
        }

        // Check if product category matches any variation
        const matches = variations.some(v => {
          const normalizedV = normalizeCategory(v);
          const exactMatch = normalizedProductCategory === normalizedV;
          const includesMatch = productCategory.includes(normalizedV) || normalizedProductCategory.includes(normalizedV);
          return exactMatch || includesMatch;
        });

        return matches;
      });

      console.log(`🎉 Filtered ${this.filteredProducts.length} products for category "${this.category}"`);
      if (this.filteredProducts.length > 0) {
        console.log('🎉 Sample filtered products:', this.filteredProducts.slice(0, 3).map(p => ({
          name: p.name || p.nama,
          category: p.category || p.category_name
        })));
      }
    }

    /**
     * Render page
     */
    render() {
      if (!this.container) return;

      // Remove any duplicate occasion-page sections first
      const allOccasionSections = this.container.querySelectorAll('.occasion-page');
      if (allOccasionSections.length > 1) {
        // Keep the first one, remove others
        for (let i = 1; i < allOccasionSections.length; i++) {
          allOccasionSections[i].remove();
        }
      }

      // Find or create elements
      let grid = this.container.querySelector('#product-grid');
      let title = this.container.querySelector('#category-title');
      let desc = this.container.querySelector('#category-desc');
      this.sortSelect = this.container.querySelector('#sort');

      // Create elements if they don't exist
      if (!grid) {
        let section = this.container.querySelector('.occasion-page');
        if (!section) {
          section = document.createElement('section');
          section.className = 'occasion-page';
          section.innerHTML = `
            <div class="occasion-header">
              <div>
                <h2 id="category-title">Occasion Flowers</h2>
                <p id="category-desc">Temukan bunga terbaik untuk momen spesial Anda 🌸</p>
              </div>
              <div class="sort-box">
                <label for="sort">Sort By</label>
                <select id="sort">
                  <option value="lowest">Lowest Price</option>
                  <option value="highest">Highest Price</option>
                  <option value="bestselling">Best Selling</option>
                </select>
              </div>
            </div>
            <div id="product-grid" class="product-grid"></div>
          `;
          this.container.appendChild(section);
        }
        
        grid = section.querySelector('#product-grid');
        title = section.querySelector('#category-title');
        desc = section.querySelector('#category-desc');
        this.sortSelect = section.querySelector('#sort');
      }

      // Update title and description
      const categoryTexts = {
        birthday: { title: "BIRTHDAY FLOWERS", desc: "Rayakan ulang tahunmu dengan bunga cantik 🎂" },
        justbecause: { title: "JUST BECAUSE", desc: "Bunga yang dikirim tanpa alasan, tapi tetap penuh cinta 💐" },
        mothersday: { title: "MOTHER'S DAY", desc: "Bunga lembut penuh kasih untuk ibu tercinta 🌷" },
        anniversary: { title: "ANNIVERSARY", desc: "Rayakan momen cinta abadi dengan bunga spesial 💞" },
        graduation: { title: "GRADUATION", desc: "Bunga untuk merayakan pencapaian dan semangat baru 🎓" },
        all: { title: "ALL OCCASIONS", desc: "Temukan bunga terbaik untuk berbagai momen spesial 🌸" }
      };

      const categoryInfo = categoryTexts[this.category] || categoryTexts.all;
      if (title) title.textContent = categoryInfo.title;
      if (desc) desc.textContent = categoryInfo.desc;

      // Filter products
      this.filterProducts();

      // Render products
      if (this.filteredProducts.length === 0) {
        if (grid) {
          grid.innerHTML = '<p style="grid-column: 1 / -1; text-align: center; padding: 40px; font-size: 18px; color: #666;">No products found for this category.</p>';
        }
        return;
      }

      // Render using ProductCard component if available
      if (window.ProductCard && grid) {
        grid.innerHTML = window.ProductCard.renderGrid(this.filteredProducts);
      } else if (grid) {
        // Fallback rendering
        grid.innerHTML = this.filteredProducts.map(p => {
          const productId = p.id || p.slug || '';
          const imgUrl = p.img || p.image_url || p.gambar || '';
          const productName = p.name || p.nama || 'Unknown Product';
          const productPrice = p.price || p.harga || 0;
          return `
            <a href="/product-detail.html?id=${productId}" class="product-card">
              <div class="product-box">
                <img src="${imgUrl}" alt="${productName}" loading="lazy">
              </div>
              <b>${productName}</b>
              <div class="price">Rp. ${productPrice.toLocaleString('id-ID')}</div>
            </a>
          `;
        }).join('');
      }
    }

    /**
     * Sort products
     */
    sortProducts(sortBy) {
      const sorted = [...this.filteredProducts];

      switch (sortBy) {
        case 'lowest':
          sorted.sort((a, b) => (a.price || a.harga || 0) - (b.price || b.harga || 0));
          break;
        case 'highest':
          sorted.sort((a, b) => (b.price || b.harga || 0) - (a.price || a.harga || 0));
          break;
        case 'bestselling':
          sorted.sort((a, b) => (b.sold || 0) - (a.sold || 0));
          break;
      }

      // Re-render with sorted products
      const grid = this.container?.querySelector('#product-grid');
      if (grid) {
        if (window.ProductCard) {
          grid.innerHTML = window.ProductCard.renderGrid(sorted);
        } else {
          grid.innerHTML = sorted.map(p => {
            const productId = p.id || p.slug || '';
            const imgUrl = p.img || p.image_url || p.gambar || '';
            const productName = p.name || p.nama || 'Unknown Product';
            const productPrice = p.price || p.harga || 0;
            return `
              <a href="/product-detail.html?id=${productId}" class="product-card">
                <div class="product-box">
                  <img src="${imgUrl}" alt="${productName}" loading="lazy">
                </div>
                <b>${productName}</b>
                <div class="price">Rp. ${productPrice.toLocaleString('id-ID')}</div>
              </a>
            `;
          }).join('');
        }
      }
    }

    /**
     * Attach event listeners
     */
    attachEventListeners() {
      // Sort select handler
      if (this.sortSelect) {
        // Remove old listener by cloning
        const newSelect = this.sortSelect.cloneNode(true);
        this.sortSelect.parentNode.replaceChild(newSelect, this.sortSelect);
        this.sortSelect = newSelect;

        newSelect.addEventListener('change', (e) => {
          const sortBy = e.target.value;
          this.sortProducts(sortBy);
          console.log('✅ Products sorted by:', sortBy);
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
      const grid = this.container?.querySelector('#product-grid');
      if (grid) {
        grid.innerHTML = '<p style="grid-column: 1 / -1; text-align: center; padding: 40px;">Failed to load products. Please refresh the page.</p>';
      }
    }

    /**
     * Update category (for navigation between categories)
     */
    async updateCategory(category, query = '') {
      this.category = category || this.getCategoryFromQuery(query);
      this.filterProducts();
      this.render();
      this.attachEventListeners();
    }
  }

  // Export page controller
  if (typeof window.OccasionsPage === 'undefined') {
    window.OccasionsPage = OccasionsPage;
  }
})();

