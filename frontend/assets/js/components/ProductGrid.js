/**
 * ProductGrid Component - Grid layout for products
 * SOLID: Single Responsibility - product grid management only
 */

(function() {
  'use strict';

  class ProductGrid {
    constructor(container, options = {}) {
      this.container = container;
      this.options = {
        columns: options.columns || 'auto',
        gap: options.gap || '30px',
        showSold: options.showSold || false,
        showStock: options.showStock || false,
        emptyMessage: options.emptyMessage || 'No products found.',
        ...options
      };
      this.products = [];
    }

    /**
     * Render products grid
     * @param {Array} products - Array of products
     */
    render(products) {
      if (!this.container) {
        console.error('ProductGrid: Container not found');
        return;
      }

      this.products = products || [];

      if (!Array.isArray(this.products) || this.products.length === 0) {
        this.renderEmpty();
        return;
      }

      // Ensure grid class
      if (!this.container.classList.contains('products-grid')) {
        this.container.classList.add('products-grid');
      }

      // Apply grid styles
      this.applyGridStyles();

      // Render products
      if (window.ProductCard) {
        this.container.innerHTML = window.ProductCard.renderGrid(this.products, {
          showSold: this.options.showSold,
          showStock: this.options.showStock
        });
      } else {
        // Fallback rendering
        this.renderFallback();
      }

      // Attach event listeners
      this.attachEventListeners();
    }

    /**
     * Apply grid styles
     */
    applyGridStyles() {
      const style = {
        display: 'grid',
        gridTemplateColumns: this.options.columns === 'auto' 
          ? 'repeat(auto-fill, minmax(200px, 1fr))' 
          : this.options.columns,
        gap: this.options.gap,
        justifyContent: 'center',
        alignItems: 'start'
      };

      Object.assign(this.container.style, style);
    }

    /**
     * Render empty state
     */
    renderEmpty() {
      this.container.innerHTML = `
        <p style="grid-column: 1 / -1; text-align: center; padding: 40px; font-size: 18px; color: #666;">
          ${this.options.emptyMessage}
        </p>
      `;
    }

    /**
     * Fallback rendering (if ProductCard not available)
     */
    renderFallback() {
      this.container.innerHTML = this.products.map(product => {
        const id = product.id || product.slug || '';
        const name = product.name || product.nama || 'Unknown Product';
        const price = product.price || product.harga || 0;
        const image = product.img || product.image_url || product.gambar || '';
        
        return `
          <div class="product-card">
            <a href="/product-detail.html?id=${id}">
              <div class="product-box">
                <img src="${image}" alt="${name}" loading="lazy">
              </div>
              <b>${name}</b>
              <div class="price">Rp. ${price.toLocaleString('id-ID')}</div>
            </a>
          </div>
        `;
      }).join('');
    }

    /**
     * Attach event listeners
     */
    attachEventListeners() {
      // Handle product card clicks (for analytics or custom behavior)
      const cards = this.container.querySelectorAll('.product-card a');
      cards.forEach(card => {
        card.addEventListener('click', (e) => {
          // Allow default navigation, but can add custom logic here
          // e.g., analytics tracking
        });
      });
    }

    /**
     * Update products
     * @param {Array} products - New products array
     */
    update(products) {
      this.render(products);
    }

    /**
     * Clear grid
     */
    clear() {
      if (this.container) {
        this.container.innerHTML = '';
      }
      this.products = [];
    }

    /**
     * Filter products
     * @param {Function} filterFn - Filter function
     */
    filter(filterFn) {
      const filtered = this.products.filter(filterFn);
      this.render(filtered);
      return filtered;
    }

    /**
     * Sort products
     * @param {Function} sortFn - Sort function
     */
    sort(sortFn) {
      const sorted = [...this.products].sort(sortFn);
      this.render(sorted);
      return sorted;
    }
  }

  // Export component
  if (typeof window.ProductGrid === 'undefined') {
    window.ProductGrid = ProductGrid;
  }
})();

