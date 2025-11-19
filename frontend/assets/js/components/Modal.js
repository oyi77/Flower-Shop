/**
 * Modal Component - Authentication modals (Login, Signup, Forgot Password)
 * SOLID: Single Responsibility - modal rendering and management only
 */

(function() {
  'use strict';

  class Modal {
    constructor() {
      this.container = null;
      this.modals = {
        login: null,
        signup: null,
        forgot: null
      };
      this.initialized = false;
    }

    /**
     * Render modals
     * @param {HTMLElement} container - Container element
     * @returns {Promise<void>}
     */
    async render(container) {
      this.container = container;
      
      try {
        // Use embedded HTML instead of fetching (prevents redirect loops)
        const html = this.getModalHTML();
        container.innerHTML = html;

        // Get modal elements
        this.modals.login = document.getElementById('loginModal');
        this.modals.signup = document.getElementById('signupModal');
        this.modals.forgot = document.getElementById('forgotModal');

        // Initialize functionality
        this.init();

        container.dataset.loaded = 'true';
        this.initialized = true;
        console.log('✅ Modal rendered');
      } catch (error) {
        console.error('❌ Error rendering modal:', error);
      }
    }

    /**
     * Get modal HTML (embedded to avoid fetch redirect loops)
     */
    getModalHTML() {
      return `
<!-- LOGIN -->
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

<!-- FORGOT -->
<div id="forgotModal" class="modal">
  <div class="modal-content">
    <span class="close-btn close-forgot">&times;</span>
    <h2 class="login-title">Ubah Sandi</h2>

    <p class="forgot-desc">Kami akan mengirim email untuk ubah sandi.</p>

    <label>Email</label>
    <input type="email" id="forgotEmail" placeholder="email@gmail.com">

    <button class="login-btn">KIRIM</button>
    <button class="cancel-btn">BATAL</button>

    <div class="login-footer">
      <p>Belum Memiliki Akun?
         <a href="#" class="signup-link">Sign Up Di Sini</a>
      </p>
    </div>
  </div>
</div>

<!-- SIGN UP -->
<div id="signupModal" class="modal">
  <div class="modal-content">
    <span class="close-btn close-signup">&times;</span>
    <h2 class="login-title">Sign Up</h2>

    <form class="signup-form" id="signupForm">
      <div class="name-row">
        <div class="input-group">
          <label>Nama Depan</label>
          <input type="text" id="firstName" required>
        </div>

        <div class="input-group">
          <label>Nama Belakang</label>
          <input type="text" id="lastName" required>
        </div>
      </div>

      <label>Phone Number</label>
      <input type="text" id="phone" required>

      <label>Email</label>
      <input type="email" id="email" required>

      <label>Password</label>
      <input type="password" id="password" required>

      <button class="login-btn" type="submit">CREATE ACCOUNT</button>
    </form>

    <div class="login-footer">
      <p>Sudah Punya Akun?
         <a href="#" class="login-link">Log In Di Sini</a>
      </p>
    </div>
  </div>
</div>
      `;
    }

    /**
     * Initialize modal functionality
     */
    init() {
      // Close buttons
      const closeBtns = document.querySelectorAll('.close-btn');
      closeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          this.closeAll();
        });
      });

      // Modal links
      const signupLinks = document.querySelectorAll('.signup-link');
      signupLinks.forEach(link => {
        link.addEventListener('click', (e) => {
          e.preventDefault();
          this.closeAll();
          this.open('signup');
        });
      });

      const loginLinks = document.querySelectorAll('.login-link');
      loginLinks.forEach(link => {
        link.addEventListener('click', (e) => {
          e.preventDefault();
          this.closeAll();
          this.open('login');
        });
      });

      const forgotLinks = document.querySelectorAll('.forgot');
      forgotLinks.forEach(link => {
        link.addEventListener('click', (e) => {
          e.preventDefault();
          this.closeAll();
          this.open('forgot');
        });
      });

      // Close on outside click
      Object.values(this.modals).forEach(modal => {
        if (modal) {
          modal.addEventListener('click', (e) => {
            if (e.target === modal) {
              this.closeAll();
            }
          });
        }
      });

      // Form handlers
      this.initLoginForm();
      this.initSignupForm();
      this.initForgotForm();
    }

    /**
     * Initialize login form
     */
    initLoginForm() {
      const loginBtn = document.getElementById('loginBtn');
      const loginEmail = document.getElementById('loginEmail');
      const loginPassword = document.getElementById('loginPassword');

      if (!loginBtn || !loginEmail || !loginPassword) return;

      loginBtn.addEventListener('click', async (e) => {
        e.preventDefault();
        await this.handleLogin();
      });

      // Enter key support
      [loginEmail, loginPassword].forEach(input => {
        input.addEventListener('keypress', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            this.handleLogin();
          }
        });
      });
    }

    /**
     * Initialize signup form
     */
    initSignupForm() {
      const signupForm = document.getElementById('signupForm');
      if (!signupForm) return;

      signupForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        await this.handleSignup();
      });
    }

    /**
     * Initialize forgot password form
     */
    initForgotForm() {
      const cancelBtns = document.querySelectorAll('.cancel-btn');
      cancelBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          this.closeAll();
          this.open('login');
        });
      });
    }

    /**
     * Handle login
     */
    async handleLogin() {
      const email = document.getElementById('loginEmail')?.value.trim().toLowerCase();
      const password = document.getElementById('loginPassword')?.value.trim();

      if (!email || !password) {
        this.showError('Please fill in all fields');
        return;
      }

      try {
        // Try API login first
        if (window.authService) {
          const response = await window.authService.login(email, password);
          
          if (response.data && response.data.token) {
            // Update state
            if (window.stateManager) {
              window.stateManager.setState('user', response.data.user);
            }

            this.closeAll();
            this.showSuccess('Login successful!');
            
            // Update header
            if (window.headerComponent) {
              window.headerComponent.update();
            }

            // Check for return path
            const returnPath = sessionStorage.getItem('returnPath');
            if (returnPath) {
              sessionStorage.removeItem('returnPath');
              if (window.router) {
                window.router.navigate(returnPath, true);
              } else {
                window.location.href = returnPath;
              }
              return;
            }

            // Navigate based on role
            const role = response.data.user?.role || 'customer';
            if (role === 'admin') {
              this.navigate('/admin.html');
            } else {
              this.navigate('/profile.html');
            }
            return;
          }
        }

        // Fallback to localStorage (for demo)
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        const user = users.find(u => u.email === email && u.password === password);

        if (!user) {
          this.showError('Invalid email or password');
          return;
        }

        // Set auth state
        if (window.stateManager) {
          window.stateManager.setState('user', user);
        }
        
        Storage.set('isLoggedIn', true);
        Storage.set('userRole', 'customer');
        Storage.set('user', user);

        this.closeAll();
        this.showSuccess('Login successful!');
        
        if (window.headerComponent) {
          window.headerComponent.update();
        }

        // Check for return path
        const returnPath = sessionStorage.getItem('returnPath');
        if (returnPath) {
          sessionStorage.removeItem('returnPath');
          if (window.router) {
            window.router.navigate(returnPath, true);
          } else {
            window.location.href = returnPath;
          }
          return;
        }

        this.navigate('/profile.html');
      } catch (error) {
        console.error('Login error:', error);
        this.showError(error.message || 'Login failed. Please try again.');
      }
    }

    /**
     * Handle signup
     */
    async handleSignup() {
      const firstName = document.getElementById('firstName')?.value.trim();
      const lastName = document.getElementById('lastName')?.value.trim();
      const phone = document.getElementById('phone')?.value.trim();
      const email = document.getElementById('email')?.value.trim().toLowerCase();
      const password = document.getElementById('password')?.value.trim();

      if (!firstName || !lastName || !phone || !email || !password) {
        this.showError('Please fill in all fields');
        return;
      }

      try {
        // Try API signup first
        if (window.authService) {
          const response = await window.authService.register({
            firstName,
            lastName,
            phone,
            email,
            password
          });

          if (response.data && response.data.token) {
            // Update state
            if (window.stateManager) {
              window.stateManager.setState('user', response.data.user);
            }

            this.closeAll();
            this.showSuccess('Account created successfully!');
            
            if (window.headerComponent) {
              window.headerComponent.update();
            }

            this.navigate('/profile.html');
            return;
          }
        }

        // Fallback to localStorage (for demo)
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        
        if (users.some(u => u.email === email)) {
          this.showError('Email already registered');
          return;
        }

        const user = {
          firstName,
          lastName,
          phone,
          email,
          password
        };

        users.push(user);
        localStorage.setItem('users', JSON.stringify(users));

        // Set auth state
        if (window.stateManager) {
          window.stateManager.setState('user', user);
        }
        
        Storage.set('isLoggedIn', true);
        Storage.set('userRole', 'customer');
        Storage.set('user', user);

        this.closeAll();
        this.showSuccess('Account created successfully!');
        
        if (window.headerComponent) {
          window.headerComponent.update();
        }

        this.navigate('/profile.html');
      } catch (error) {
        console.error('Signup error:', error);
        this.showError(error.message || 'Signup failed. Please try again.');
      }
    }

    /**
     * Open modal
     * @param {string} type - Modal type ('login', 'signup', 'forgot')
     */
    open(type) {
      const modal = this.modals[type];
      if (!modal) {
        console.warn(`Modal type "${type}" not found`);
        return;
      }

      this.closeAll();
      modal.classList.add('show');
      modal.style.display = 'flex';

      // Focus first input
      const firstInput = modal.querySelector('input');
      if (firstInput) {
        setTimeout(() => firstInput.focus(), 100);
      }
    }

    /**
     * Close all modals
     */
    closeAll() {
      Object.values(this.modals).forEach(modal => {
        if (modal) {
          modal.classList.remove('show');
          modal.style.display = 'none';
        }
      });
    }

    /**
     * Show error message
     */
    showError(message) {
      console.error('❌ Modal Error:', message);
      // Use toast notification if available
      if (window.toast && typeof window.toast.error === 'function') {
        window.toast.error(message);
      } else if (window.transitionManager && typeof window.transitionManager.showError === 'function') {
        window.transitionManager.showError(message);
      } else {
        console.warn('⚠️', message);
      }
    }

    /**
     * Show success message
     */
    showSuccess(message) {
      // Use toast notification if available
      if (window.toast && typeof window.toast.success === 'function') {
        window.toast.success(message);
      } else if (window.transitionManager) {
        // Fallback to transition manager
        const notification = document.createElement('div');
        notification.style.cssText = `
          position: fixed;
          top: 20px;
          right: 20px;
          background: #27ae60;
          color: white;
          padding: 15px 20px;
          border-radius: 8px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
          z-index: 100001;
          max-width: 400px;
        `;
        notification.textContent = message;
        document.body.appendChild(notification);
        
        setTimeout(() => {
          notification.remove();
        }, 3000);
      } else {
        console.log('✅', message);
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
  }

  // Export component
  if (typeof window.Modal === 'undefined') {
    window.Modal = Modal;
  }
})();

