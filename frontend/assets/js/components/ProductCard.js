/**
 * ProductCard Component - Reusable product card rendering
 * SOLID: Single Responsibility - product card rendering only
 */

(function() {
  'use strict';

  class ProductCard {
    /**
     * Render a single product card
     * @param {Object} product - Product data
     * @param {Object} options - Rendering options
     * @returns {string} HTML string
     */
    static render(product, options = {}) {
      const {
        showSold = false,
        showStock = false,
        link = true,
        className = 'product-card'
      } = options;

      // Extract product data (support both Indonesian and English field names)
      const id = product.id || product.slug || '';
      const name = product.name || product.nama || 'Unknown Product';
      const price = product.price || product.harga || 0;
      const image = product.img || product.image_url || product.gambar || '';
      const sold = product.sold || 0;
      const stock = product.stock || product.stok || 0;
      const category = product.category || product.category_name || '';

      // Build product detail URL
      const detailUrl = `/product-detail.html?id=${id}`;

      // Build card HTML
      let cardHTML = `<div class="${className}">`;
      
      if (link) {
        cardHTML += `<a href="${detailUrl}">`;
      }

      // Product image
      if (image) {
        cardHTML += `
          <div class="product-box">
            <img src="${image}" alt="${name}" loading="lazy">
          </div>
        `;
      }

      // Product name
      cardHTML += `<b>${this.escapeHtml(name)}</b>`;

      // Price
      cardHTML += `<div class="price">Rp. ${price.toLocaleString('id-ID')}</div>`;

      // Additional info
      if (showSold && sold > 0) {
        cardHTML += `<div class="sold-info">Terjual: ${sold}</div>`;
      }

      if (showStock) {
        const stockClass = stock > 0 ? 'in-stock' : 'out-of-stock';
        cardHTML += `<div class="stock-info ${stockClass}">Stok: ${stock}</div>`;
      }

      if (link) {
        cardHTML += `</a>`;
      }

      cardHTML += `</div>`;

      return cardHTML;
    }

    /**
     * Render multiple product cards
     * @param {Array} products - Array of product data
     * @param {Object} options - Rendering options
     * @returns {string} HTML string
     */
    static renderGrid(products, options = {}) {
      if (!Array.isArray(products) || products.length === 0) {
        return '<p style="grid-column: 1 / -1; text-align: center; padding: 40px;">No products found.</p>';
      }

      return products.map(product => this.render(product, options)).join('');
    }

    /**
     * Escape HTML to prevent XSS
     * @private
     */
    static escapeHtml(text) {
      const div = document.createElement('div');
      div.textContent = text;
      return div.innerHTML;
    }

    /**
     * Create product card element (returns DOM element)
     * @param {Object} product - Product data
     * @param {Object} options - Rendering options
     * @returns {HTMLElement} Product card element
     */
    static createElement(product, options = {}) {
      const temp = document.createElement('div');
      temp.innerHTML = this.render(product, options);
      return temp.firstElementChild;
    }

    /**
     * Update product card (for dynamic updates)
     * @param {HTMLElement} element - Existing card element
     * @param {Object} product - Updated product data
     */
    static update(element, product) {
      if (!element) return;

      const newElement = this.createElement(product);
      element.replaceWith(newElement);
      return newElement;
    }
  }

  // Export component
  if (typeof window.ProductCard === 'undefined') {
    window.ProductCard = ProductCard;
  }
})();

