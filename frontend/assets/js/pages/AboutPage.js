/**
 * AboutPage Controller - About page logic for SPA
 * SOLID: Single Responsibility - about page only
 */

(function() {
  'use strict';

  class AboutPage {
    constructor() {
      this.container = null;
      this.initialized = false;
    }

    /**
     * Mount page (called when page loads)
     * @param {HTMLElement} container - Page container
     * @param {Object} params - Route parameters
     * @param {string} query - Query string
     */
    async mount(container, params = {}, query = '') {
      this.container = container;
      console.log('📖 AboutPage: Mounting...', { params, query });

      try {
        // About page is mostly static, just ensure content is rendered
        this.ensureContent();
        this.attachEventListeners();
        this.initialized = true;
        console.log('✅ AboutPage: Mounted successfully');
      } catch (error) {
        console.error('❌ AboutPage: Mount error:', error);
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
      console.log('📖 AboutPage: Unmounted');
    }

    /**
     * Ensure content is properly rendered
     */
    ensureContent() {
      if (!this.container) return;

      // Check if about section exists (might already be loaded from HTML file)
      let aboutSection = this.container.querySelector('.about-page');
      
      if (!aboutSection) {
        // Create about section if it doesn't exist
        aboutSection = document.createElement('section');
        aboutSection.className = 'about-page';
        aboutSection.innerHTML = this.getAboutContent();
        this.container.appendChild(aboutSection);
      } else {
        // Content already exists, just verify it's complete
        const mapSection = aboutSection.querySelector('.map-section');
        if (!mapSection) {
          // Add map section if missing
          const mapHTML = `
            <div class="map-section">
              <h3>FIND US</h3>
              <div class="map-container">
                <iframe 
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3966.5249!2d106.8456!3d-6.2088!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e69f5d2e5b5b5b5%3A0x5b5b5b5b5b5b5b5b!2sJl%20Pegangsaan%20Timur%2C%20Jakarta%20Selatan%2C%20DKI%20Jakarta!5e0!3m2!1sen!2sid!4v1700000000000!5m2!1sen!2sid"
                  width="100%" 
                  height="400" 
                  style="border:0;" 
                  allowfullscreen="" 
                  loading="lazy" 
                  referrerpolicy="no-referrer-when-downgrade"
                  title="Fairy Garden Location - Jl. Pegangsaan Timur, Jakarta Selatan">
                </iframe>
              </div>
            </div>
          `;
          aboutSection.insertAdjacentHTML('beforeend', mapHTML);
        }
      }

      // Ensure footer exists (only one footer)
      let footer = this.container.querySelector('footer');
      if (!footer) {
        // Check if footer exists outside container (in body)
        footer = document.querySelector('body > footer');
        if (!footer) {
          footer = document.createElement('footer');
          footer.innerHTML = `
            <p><b>YOU CAN FIND US ON</b></p>
            <p>
              <i class="fa-brands fa-instagram"></i> @fairygarden &nbsp;&nbsp;
              <i class="fa-regular fa-envelope"></i> fairygarden@gmail.com
            </p>
          `;
          // Append to body, not container (footer should be outside page content)
          document.body.appendChild(footer);
        }
      } else {
        // Footer exists in container, check if there's also one in body
        const bodyFooter = document.querySelector('body > footer');
        if (bodyFooter && bodyFooter !== footer) {
          // Remove duplicate footer from container
          footer.remove();
          footer = bodyFooter;
        }
      }
    }

    /**
     * Get about page content HTML
     */
    getAboutContent() {
      return `
        <div class="about-wrapper">
          <div class="about-left">
            <h2>ABOUT US</h2>
            <p>
              Fairy Garden adalah rumah bunga yang berlokasi di Jakarta Selatan. Kami menghadirkan rangkaian bunga cantik untuk setiap momen spesial Anda.
            </p>

            <h3>AREAS SERVED</h3>
            <p>
              Kami melayani: <b>Jakarta, Bogor, Depok, Tangerang, Bekasi.</b>
            </p>

            <h3>SPECIALTY SERVICE</h3>
            <p>
              Kami ahli membuat rangkaian bunga untuk ulang tahun, kelulusan, hari ibu, hari jadi, dan berbagai momen lainnya.
            </p>
          </div>

          <div class="about-right">
            <div class="contact-box">
              <h3>CONTACT US</h3>
              <p><i class="fa-solid fa-phone"></i> +62 812 3456 7890</p>
              <p><i class="fa-regular fa-envelope"></i> fairygarden@gmail.com</p>
              <p><i class="fa-solid fa-location-dot"></i> Jl. Pegangsaan Timur</p>
            </div>

            <div class="store-box">
              <h3>STORE HOURS</h3>
              <ul>
                <li><b>Mon–Thu</b> 9:00 AM–3:00 PM</li>
                <li><b>Friday</b> 9:00 AM–5:00 PM</li>
                <li><b>Saturday</b> 9:00 AM–1:00 PM</li>
                <li><b>Sunday</b> Closed</li>
              </ul>
            </div>
          </div>
        </div>
        
        <!-- Map Section -->
        <div class="map-section">
          <h3>FIND US</h3>
          <div class="map-container">
            <iframe 
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3966.5249!2d106.8456!3d-6.2088!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e69f5d2e5b5b5b5%3A0x5b5b5b5b5b5b5b5b!2sJl%20Pegangsaan%20Timur%2C%20Jakarta%20Selatan%2C%20DKI%20Jakarta!5e0!3m2!1sen!2sid!4v1700000000000!5m2!1sen!2sid"
              width="100%" 
              height="400" 
              style="border:0;" 
              allowfullscreen="" 
              loading="lazy" 
              referrerpolicy="no-referrer-when-downgrade"
              title="Fairy Garden Location - Jl. Pegangsaan Timur, Jakarta Selatan">
            </iframe>
          </div>
        </div>
      `;
    }

    /**
     * Attach event listeners
     */
    attachEventListeners() {
      // About page is static, no special event listeners needed
      // But we can add any interactive features here if needed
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
        this.container.innerHTML = `
          <section class="about-page">
            <div class="about-wrapper">
              <div class="about-left">
                <h2>ABOUT US</h2>
                <p>Failed to load about page content. Please refresh the page.</p>
              </div>
            </div>
          </section>
        `;
      }
    }
  }

  // Export page controller
  if (typeof window.AboutPage === 'undefined') {
    window.AboutPage = AboutPage;
  }
})();

